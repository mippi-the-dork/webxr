import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {vehicleClearance,driveOnRoad} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const results=[],kinds=Object.keys(enemyTypes);
const counts=[64];
for(const id of ['scrap-city','terminal','gridlock','training','final'])for(const count of counts)for(const enhanced of [false,true]){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,player={x:nodes[0].x,z:nodes[0].z,velocity:0,yaw:0,size:.72,chassisId:'outlaw'};
 const enemies=Array.from({length:count},(_,i)=>{const kind=kinds[i%kinds.length],d=enemyTypes[kind],n=nodes[(i*7+Math.floor(nodes.length/3))%nodes.length];return {x:n.x,z:n.z,kind,size:d.size*VEHICLE_SCALE,hp:100,speed:d.speed,velocity:0,mass:1,trafficId:i}});
 const nav=createNavigationScheduler(road,{trafficEnabled:true,profile:false,branchApproaches:true,closeApproaches:enhanced,closeApproachPolicy:'opportunistic',escapePressure:enhanced}),times=[];const contacts=new Set();let escapeFrames=0,shoulderFrames=0,totalOverlaps=0,nearFrames=0,overlapFrames=0,peakOverlaps=0,peakQueue=0,interceptionFrames=0,travel=0;
 for(let i=0;i<360;i++){
  const a=Math.floor(i/90)*Math.PI/2+.25,prev={x:player.x,z:player.z};
  driveOnRoad(player,{x:Math.cos(a),y:Math.sin(a)},1/60,12,road);travel+=Math.hypot(player.x-prev.x,player.z-prev.z);
  const t=performance.now(),q=nav.update(enemies,player,i/60,1/60);const elapsed=performance.now()-t;if(i>=60)times.push(elapsed);
  assert.ok(q.planned<=8,id);peakQueue=Math.max(peakQueue,q.queued);peakOverlaps=Math.max(peakOverlaps,q.traffic.overlaps);overlapFrames+=Number(q.traffic.overlaps>0);totalOverlaps+=q.traffic.overlaps;assert.ok(nav.stats().fields<=8);
  for(const e of enemies){assert.ok(road.contains(e,vehicleClearance(e)),id+'/'+e.kind+'/'+i);assert.ok(Number.isFinite(e.velocity));interceptionFrames+=Number(nav.recordFor(e)?.objective?.kind==='interception');const record=nav.recordFor(e);escapeFrames+=Number(record?.objective?.kind==='escape-pressure');shoulderFrames+=Number(record?.objective?.direct&&record?.follower?.points.length===3);if(Math.hypot(e.x-player.x,e.z-player.z)<3){contacts.add(e);nearFrames++}}
 }
 assert.ok(enemies.every(e=>nav.recordFor(e)?.follower),id);
 assert.ok(travel>1,id);assert.equal(times.length,300);times.sort((a,b)=>a-b);
 results.push({id,enhanced,contacts:contacts.size,nearFrames,escapeFrames,shoulderFrames,meanOverlaps:totalOverlaps/360,enemies:enemies.length,steps:360,timedSteps:times.length,meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3),peakQueue,peakOverlaps,overlapFrames,interceptionFrames,travel:+travel.toFixed(2),...nav.stats()});
}
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const [base,enhanced]=results.filter(r=>r.id===id);
 console.log('Combined pursuit map comparison '+JSON.stringify({id,base,enhanced,contactPreserved:enhanced.contacts>=base.contacts,pressurePreserved:enhanced.nearFrames>=base.nearFrames,overlapImproved:enhanced.meanOverlaps<base.meanOverlaps}));
}
assert.ok(results.some(r=>r.enhanced&&r.escapeFrames>0),'No escape pressure exercised');
assert.ok(results.some(r=>r.enhanced&&r.shoulderFrames>0),'No close approaches exercised');
