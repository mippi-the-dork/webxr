import assert from 'node:assert/strict';
import {buildRoadGraph,roadContains} from './road-graph.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {createDestinationField} from './road-routing.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {buildRoadSurface,surfaceContains} from './road-surface.mjs';
import {extractRoadBoundaries,nearestRoadBoundary} from './road-boundary.mjs';
import {createBoundaryIndex} from './road-boundary-index.mjs';
for(const mode of ['weighted','branch']){
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),g=road.map.graph;
 let changed=0,eligible=0,maxRatio=1;
 for(let k=0;k<8;k++){
  const goal=g.nodes[Math.floor(k*g.nodes.length/8)];
  const primary=createDestinationField(g,goal),nav=createNavigationScheduler(road,{trafficEnabled:true,lateralEnabled:false,alternateApproaches:mode==='weighted',branchApproaches:mode==='branch'});
  const baseline=createNavigationScheduler(road,{trafficEnabled:true,lateralEnabled:false,alternateApproaches:false});
  const enemies=Array.from({length:24},(_,i)=>({...g.nodes[Math.floor((i+.5)*g.nodes.length/24)],kind:'car',size:.72,speed:5,hp:10,velocity:0,trafficId:2}));
  const controls=enemies.map(e=>({...e}));
  for(let i=0;i<3;i++){nav.update(enemies,goal,i/60,0);baseline.update(controls,goal,i/60,0)}
  for(let i=0;i<enemies.length;i++){
   const e=enemies[i],f=nav.recordFor(e).follower,b=baseline.recordFor(controls[i]).follower;
   assert.ok(f&&b,id);assert.deepEqual(f.points.at(-1),b.points.at(-1),id);
   const length=f.lengths.at(-1),base=b.lengths.at(-1);
   if(base<=24)continue;eligible++;
   const ratio=length/base;maxRatio=Math.max(maxRatio,ratio);assert.ok(ratio<=1.2+1e-8,id);
   if(JSON.stringify(f.points)!==JSON.stringify(b.points))changed++;
   assert.ok(f.points.every(p=>road.contains(p,vehicleClearance(e))),id);
  }
  assert.ok(nav.stats().fields<=8);
  if(mode==='branch')assert.equal(nav.stats().fieldBuilds,baseline.stats().fieldBuilds,id);
 }
 results.push({id,eligible,changed,maxRatio});
}
assert.ok(results.some(r=>r.changed>0),'Alternate field never changed an authored route');
console.log('Authored '+mode+' approach diversity '+JSON.stringify(results));
}

// Physical traversal of a symmetric fork: same destination, distinct branches.
// The two vehicles run independently to isolate network choice from traffic avoidance.
const P=(x,z)=>({x,z}),start=P(0,0),goal=P(160,0);
const graph=buildRoadGraph([
 {id:'stem',points:[start,P(40,0)]},
 {id:'north',points:[P(40,0),P(65,30),P(105,30),P(130,0)]},
 {id:'south',points:[P(40,0),P(65,-30),P(105,-30),P(130,0)]},
 {id:'exit',points:[P(130,0),goal]}
],{width:36});
const surface=buildRoadSurface(graph),boundary=extractRoadBoundaries(surface),boundaryIndex=createBoundaryIndex(boundary);
assert.ok(boundary.valid);
const road={map:{graph},boundary,boundaryIndex,contains:(p,m=0)=>surfaceContains(surface,p)&&(m===0||nearestRoadBoundary(boundary,p).distance>=m)};
const runs=[];
for(const branchApproaches of [false,true]){
 const e={...start,kind:'car',size:.72,speed:5,hp:10,velocity:0,yaw:Math.PI/2,trafficId:2};
 const nav=createNavigationScheduler(road,{trafficEnabled:true,branchApproaches,lateralEnabled:false});
 let north=0,south=0,arrival=null;
 for(let step=0;step<3600;step++){
  const q=nav.update([e],goal,step/60,1/60);
  assert.ok(q.planned<=8&&road.contains(e,vehicleClearance(e)));
  north=Math.max(north,e.z);south=Math.min(south,e.z);
  if(Math.hypot(e.x-goal.x,e.z-goal.z)<1.25){arrival=step/60;break}
 }
 assert.ok(arrival!==null,'Vehicle failed to arrive through fork');
 runs.push({branchApproaches,north,south,arrival,fieldBuilds:nav.stats().fieldBuilds});
}
assert.ok((runs[0].north>20&&runs[1].south<-20)||(runs[0].south<-20&&runs[1].north>20),'Vehicles did not physically traverse opposite branches');
console.log('Physical opposite branch traversal '+JSON.stringify(runs));

// Moving-target interception on a real T junction. Compare with ordinary pursuit.
const junctionGraph=buildRoadGraph([{id:'main',points:[P(0,0),P(50,0),P(120,0)]},{id:'side',points:[P(50,0),P(50,50)]}],{width:36});
const js=buildRoadSurface(junctionGraph),jb=extractRoadBoundaries(js),ji=createBoundaryIndex(jb);
const junctionRoad={map:{graph:junctionGraph},boundary:jb,boundaryIndex:ji,contains:(p,m=0)=>surfaceContains(js,p)&&(m===0||nearestRoadBoundary(jb,p).distance>=m)};
const interceptRuns=[];
for(const escapePressure of [false,true]){
 const player={x:40,z:0,velocity:10,yaw:Math.PI/2};
 const enemy={x:64,z:10,kind:'car',size:.72,speed:9,hp:10,velocity:0,yaw:Math.PI,trafficId:4};
 const scheduler=createNavigationScheduler(junctionRoad,{trafficEnabled:true,escapePressure,lateralEnabled:false});
 let initialKind=null,minDistance=Infinity,contactAt=null,interceptFrames=0,returnedToPursuit=false;
 for(let step=0;step<360;step++){
  const q=scheduler.update([enemy],player,step/60,1/60);
  const kind=scheduler.recordFor(enemy).objective.kind;
  if(step===0)initialKind=kind;
  if(kind==='escape-pressure')interceptFrames++;
  if(interceptFrames&&kind==='pursuit')returnedToPursuit=true;
  assert.ok(q.planned<=8&&scheduler.stats().fields<=8);
  assert.ok(junctionRoad.contains(enemy,vehicleClearance(enemy)));
  const d=Math.hypot(enemy.x-player.x,enemy.z-player.z);
  minDistance=Math.min(minDistance,d);
  if(d<3&&contactAt===null)contactAt=step/60;
  player.x+=player.velocity/60;
 }
 interceptRuns.push({escapePressure,initialKind,minDistance,contactAt,interceptFrames,returnedToPursuit,fieldBuilds:scheduler.stats().fieldBuilds});
}
console.log('Physical escape pressure comparison '+JSON.stringify(interceptRuns));
assert.equal(interceptRuns[0].initialKind,'pursuit');
assert.equal(interceptRuns[1].initialKind,'escape-pressure');
assert.ok(interceptRuns[1].returnedToPursuit,'Escape pressure did not resume pursuit');
// Contact rate is experimental gameplay acceptance, not a structural invariant.
console.log('Escape pressure physical acceptance '+JSON.stringify({contactAchieved:interceptRuns[1].contactAt!==null,improvedClosestApproach:interceptRuns[1].minDistance<=interceptRuns[0].minDistance,earlierContact:interceptRuns[1].contactAt!==null&&(interceptRuns[0].contactAt===null||interceptRuns[1].contactAt<=interceptRuns[0].contactAt)}));
