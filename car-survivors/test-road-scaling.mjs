import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {vehicleClearance,driveOnRoad} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const results=[],kinds=Object.keys(enemyTypes);
const counts=[25,50,100,150,200,250,300,350,362];
for(const id of ['scrap-city','terminal','gridlock','training','final'])for(const count of counts){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,player={x:nodes[0].x,z:nodes[0].z,velocity:0,yaw:0,size:.72,chassisId:'outlaw'};
 const enemies=Array.from({length:count},(_,i)=>{const kind=kinds[i%kinds.length],d=enemyTypes[kind],n=nodes[(i*7+Math.floor(nodes.length/3))%nodes.length];return {x:n.x,z:n.z,kind,size:d.size*VEHICLE_SCALE,hp:100,speed:d.speed,velocity:0,mass:1,trafficId:i}});
 const nav=createNavigationScheduler(road,{trafficEnabled:true,profile:false}),times=[];let overlapFrames=0,peakOverlaps=0,peakQueue=0,interceptionFrames=0,travel=0;
 for(let i=0;i<360;i++){
  const a=Math.floor(i/90)*Math.PI/2+.25,prev={x:player.x,z:player.z};
  driveOnRoad(player,{x:Math.cos(a),y:Math.sin(a)},1/60,12,road);travel+=Math.hypot(player.x-prev.x,player.z-prev.z);
  const t=performance.now(),q=nav.update(enemies,player,i/60,1/60);const elapsed=performance.now()-t;if(i>=60)times.push(elapsed);
  assert.ok(q.planned<=8,id);peakQueue=Math.max(peakQueue,q.queued);peakOverlaps=Math.max(peakOverlaps,q.traffic.overlaps);overlapFrames+=Number(q.traffic.overlaps>0);
  for(const e of enemies){assert.ok(road.contains(e,vehicleClearance(e)),id+'/'+e.kind+'/'+i);assert.ok(Number.isFinite(e.velocity));interceptionFrames+=Number(nav.recordFor(e)?.objective?.kind==='interception')}
 }
 assert.ok(enemies.every(e=>nav.recordFor(e)?.follower),id);
 assert.ok(travel>1,id);assert.equal(times.length,300);times.sort((a,b)=>a-b);
 results.push({id,enemies:enemies.length,steps:360,timedSteps:times.length,meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3),peakQueue,peakOverlaps,overlapFrames,interceptionFrames,travel:+travel.toFixed(2),...nav.stats()});
}
for(const id of ['scrap-city','terminal','gridlock','training','final'])console.log('Graduated population benchmark '+JSON.stringify(results.filter(r=>r.id===id)));
for(const count of counts){const rows=results.filter(r=>r.enemies===count);console.log('Population summary '+JSON.stringify({count,meanMs:+(rows.reduce((s,r)=>s+r.meanMs,0)/rows.length).toFixed(3),worstP95Ms:Math.max(...rows.map(r=>r.p95Ms)),worstMaxMs:Math.max(...rows.map(r=>r.maxMs))}))}
