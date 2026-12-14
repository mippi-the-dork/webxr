import assert from 'node:assert/strict';
import {buildRoadGraph} from './road-graph.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {createDestinationField} from './road-routing.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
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
