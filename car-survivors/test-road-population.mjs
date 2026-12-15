import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {vehicleClearance,driveOnRoad} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const results=[],kinds=Object.keys(enemyTypes);
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,player={x:nodes[0].x,z:nodes[0].z,velocity:0,yaw:0,size:.72,chassisId:'outlaw'};
 const enemies=Array.from({length:362},(_,i)=>{const kind=kinds[i%kinds.length],d=enemyTypes[kind],n=nodes[(i*7+Math.floor(nodes.length/3))%nodes.length];return {x:n.x,z:n.z,kind,size:d.size*VEHICLE_SCALE,hp:100,speed:d.speed,velocity:0,mass:1,trafficId:i}});
 const nav=createNavigationScheduler(road,{trafficEnabled:true,profile:true}),times=[];let overlapFrames=0,peakOverlaps=0,peakQueue=0,interceptionFrames=0,travel=0;
 for(let i=0;i<360;i++){
  const a=Math.floor(i/90)*Math.PI/2+.25,prev={x:player.x,z:player.z};
  driveOnRoad(player,{x:Math.cos(a),y:Math.sin(a)},1/60,12,road);travel+=Math.hypot(player.x-prev.x,player.z-prev.z);
  const t=performance.now(),q=nav.update(enemies,player,i/60,1/60);times.push(performance.now()-t);
  assert.ok(q.planned<=8,id);peakQueue=Math.max(peakQueue,q.queued);peakOverlaps=Math.max(peakOverlaps,q.traffic.overlaps);overlapFrames+=Number(q.traffic.overlaps>0);
  for(const e of enemies){assert.ok(road.contains(e,vehicleClearance(e)),id+'/'+e.kind+'/'+i);assert.ok(Number.isFinite(e.velocity));interceptionFrames+=Number(nav.recordFor(e)?.objective?.kind==='interception')}
 }
 assert.ok(enemies.every(e=>nav.recordFor(e)?.follower),id);
 assert.ok(travel>1,id);const profile=nav.profile();assert.equal(profile.samples,360);assert.ok(Object.values(profile.meanMs).every(v=>Number.isFinite(v)&&v>=0));times.sort((a,b)=>a-b);
 results.push({id,enemies:enemies.length,steps:times.length,meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3),peakQueue,peakOverlaps,overlapFrames,interceptionFrames,travel:+travel.toFixed(2),...nav.stats(),subsystems:Object.fromEntries(Object.entries(profile.meanMs).map(([k,v])=>[k,+v.toFixed(4)]))});
}
console.log('Mixed moving-target navigation stress '+JSON.stringify(results));

import {createRoadSpawnCandidates} from './road-spawn.mjs';
// Paired fixture: isolate initialization without changing the navigation policy.
const comparisons=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,count=200;
 const candidates=createRoadSpawnCandidates(road);
 let seed=9137;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 // Seeded Fisher-Yates shuffle avoids privileging a single road segment.
 for(let i=candidates.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}
 const specs=Array.from({length:count},(_,i)=>{const kind=kinds[i%kinds.length],d=enemyTypes[kind];return {kind,size:d.size*VEHICLE_SCALE,hp:100,speed:d.speed,velocity:0,mass:1,trafficId:i}});
 const origin=nodes[0],placed=[];
 for(const spec of specs){
  const margin=vehicleClearance(spec),p=candidates.find(q=>road.contains(q,margin)&&Math.hypot(q.x-origin.x,q.z-origin.z)>18&&placed.every(e=>Math.hypot(q.x-e.x,q.z-e.z)>margin+vehicleClearance(e)));
  assert.ok(p,id+' distributed fixture capacity '+placed.length);placed.push({...spec,x:p.x,z:p.z});
 }
 const stacked=specs.map((spec,i)=>{const n=nodes[(i*7+Math.floor(nodes.length/3))%nodes.length];return {...spec,x:n.x,z:n.z}});
 const overlaps=group=>{let n=0;const margins=group.map(vehicleClearance);for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++)if(Math.hypot(group[i].x-group[j].x,group[i].z-group[j].z)<margins[i]+margins[j])n++;return n};
 assert.equal(overlaps(placed),0,id+' initial clearance');
 for(const [layout,fixture] of [['stacked',stacked],['distributed',placed]]){
  const player={x:origin.x,z:origin.z,velocity:0,yaw:0,size:.72,chassisId:'outlaw'},enemies=fixture.map(e=>({...e}));
  const nav=createNavigationScheduler(road,{trafficEnabled:true,profile:false}),times=[];
  const initialPairs=overlaps(enemies);let peakPairs=initialPairs,sumPairs=0,settledPairs=0,finalPairs=0,contacts=0;
  for(let i=0;i<360;i++){
   const a=Math.floor(i/90)*Math.PI/2+.25;driveOnRoad(player,{x:Math.cos(a),y:Math.sin(a)},1/60,12,road);
   const t=performance.now(),q=nav.update(enemies,player,i/60,1/60);if(i>=60)times.push(performance.now()-t);
   assert.ok(q.planned<=8,id+' plan budget');
   for(const e of enemies){assert.ok(road.contains(e,vehicleClearance(e)),id+' containment');if(Math.hypot(e.x-player.x,e.z-player.z)<3)contacts++}
   const pairs=overlaps(enemies);peakPairs=Math.max(peakPairs,pairs);sumPairs+=pairs;if(i>=120)settledPairs+=pairs;finalPairs=pairs;
  }
  times.sort((a,b)=>a-b);
  comparisons.push({id,layout,count,initialPairs,peakPairs,meanPairs:+(sumPairs/360).toFixed(2),settledMeanPairs:+(settledPairs/240).toFixed(2),finalPairs,contacts,meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3)});
 }
}
console.log('FF15.7h paired population congestion '+JSON.stringify(comparisons));
