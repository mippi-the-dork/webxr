import assert from 'node:assert/strict';
import {createAuthoredRoadSession} from './road-campaign-session.mjs';
import {createRoadSpawnCandidates,roadSpawnVisible,persistentRoadEnemy} from './road-spawn.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {createTitleRoute} from './road-title-route.mjs';
import {roadCameraIntent} from './road-camera.mjs';
// Exercise the actual campaign flow navigator, rather than the separate graph scheduler.
const rows=[],dt=1/60,steps=360;
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final'])for(const count of [200,362]){
 let seed=9137;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const player={size:.72,chassisId:'outlaw',hp:100},session=createAuthoredRoadSession(id,player,{random,viewFor:()=>({width:1280,height:720,mode:'3d'})});session.initialize();
 const road=session.road,route=createTitleRoute(road),points=createRoadSpawnCandidates(road),enemies=[],kinds=['car','bike','truck','interceptor'];
 for(let i=points.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[points[i],points[j]]=[points[j],points[i]]}
 for(let i=0;i<count;i++){
  const kind=i===0?'boss':i===1?'warden':i===2?'elite':i===3?'overlord':kinds[i%4],d=enemyTypes[kind],size=d.size*VEHICLE_SCALE,margin=vehicleClearance({kind,size});
  const q=points.find(p=>road.contains(p,margin)&&Math.hypot(p.x-player.x,p.z-player.z)>18&&enemies.every(e=>Math.hypot(p.x-e.x,p.z-e.z)>margin+vehicleClearance(e)));
  assert.ok(q,id+' distributed capacity '+i);enemies.push({...q,kind,size,trafficId:i+1,hp:d.hp,maxHP:d.hp,xp:d.xp,crate:!!d.crate,speed:d.speed,velocity:0,yaw:0,visualYaw:0});
 }
 const identity=enemies.map(e=>({e,hp:e.hp,xp:e.xp,crate:e.crate,id:e.trafficId})),boss=enemies[0],far=road.map.graph.nodes.filter(n=>road.contains(n,vehicleClearance(boss))&&session.isDistant({...boss,x:n.x,z:n.z})).sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z))[0];
 assert.ok(far,id+' distant boss');Object.assign(boss,{x:far.x,z:far.z});
 // Start the route at the closest sampled point, not an assumed map origin.
 let progress=0,best=Infinity;for(let i=0;i<route.length;i+=4){const p=route.pose(i),d=Math.hypot(p.x-player.x,p.z-player.z);if(d<best){best=d;progress=i}}
 let travel=0,relocated=0,persistentRelocated=0,peakWaiting=0,peakIntercept=0,peakFields=0,peakWork=0,peakOverlap=0,contacts=0,maxYaw=0;
 const times=[];
 for(let i=0;i<steps;i++){
  let target=route.pose(progress+8);if(Math.hypot(target.x-player.x,target.z-player.z)<5){progress+=8;target=route.pose(progress+8)}
  const x=player.x,z=player.z;
  session.drive(roadCameraIntent(session.camera,player,target),dt,12);travel+=Math.hypot(player.x-x,player.z-z);
  const old=enemies.map(e=>e.recycledAt),t=performance.now(),r=session.recycle(enemies);
  const before=enemies.map(e=>e.visualYaw);const q=session.update(enemies,dt);if(i>=60)times.push(performance.now()-t);
  assert.ok(r.moved<=4,id+' relocation budget');assert.equal(enemies.length,count);
  const stats=session.stats();assert.ok(stats.work<=1024,id+' field work budget');assert.ok(stats.records<=count,id+' pursuit records');
  peakWaiting=Math.max(peakWaiting,q.waiting);peakIntercept=Math.max(peakIntercept,q.intercept);peakFields=Math.max(peakFields,stats.fieldCount);peakWork=Math.max(peakWork,stats.work);peakOverlap=Math.max(peakOverlap,q.traffic.overlaps);
  assert.ok(road.contains(player,vehicleClearance(player)));
  for(let j=0;j<count;j++){
   const e=enemies[j],ref=identity[j];assert.equal(e,ref.e);assert.equal(e.trafficId,ref.id);assert.equal(e.hp,ref.hp);assert.equal(e.xp,ref.xp);assert.equal(e.crate,ref.crate);
   assert.ok(road.contains(e,vehicleClearance(e)),id+' enemy containment '+j);assert.ok([e.x,e.z,e.velocity,e.yaw,e.visualYaw].every(Number.isFinite));
   const delta=Math.abs(Math.atan2(Math.sin(e.visualYaw-before[j]),Math.cos(e.visualYaw-before[j])));maxYaw=Math.max(maxYaw,delta);assert.ok(delta<=7*dt+1e-8,id+' visible heading speed');
   if(e.recycledAt!==old[j]){relocated++;if(persistentRoadEnemy(e))persistentRelocated++}
   if(Math.hypot(e.x-player.x,e.z-player.z)<3)contacts++;
  }
 }
 assert.ok(travel>1,id+' moving player');assert.ok(peakFields>0,id+' published flow fields');assert.ok(persistentRelocated>0,id+' persistent relocation');assert.ok(enemies.filter(persistentRoadEnemy).every(e=>!session.canRetire(e)));
 times.sort((a,b)=>a-b);rows.push({id,count,steps,travel:+travel.toFixed(2),relocated,persistentRelocated,peakWaiting,peakIntercept,peakFields,peakWork,peakOverlap,contacts,maxYawDegrees:+(maxYaw*180/Math.PI).toFixed(3),meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3)});
}
console.log('FF15.8h.3 production campaign population '+JSON.stringify(rows));
