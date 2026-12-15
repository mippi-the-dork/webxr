import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createSandboxFlowNavigation} from './road-flow-sandbox.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const road=roadRuntimeCache.get('training'),roster=Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE}));
const p0=road.map.graph.nodes[0],candidates=[];
for(let z=-30;z<=30;z+=2)for(let x=-30;x<=30;x+=2){
 const p={x:p0.x+x,z:p0.z+z},d=Math.hypot(x,z);
 if(d>=15&&d<=30&&road.contains(p,3.25))candidates.push(p);
}
assert.ok(candidates.length>=64);
const rows=[];
for(const separationHz of [60,30,20]){
 const player={x:p0.x,z:p0.z},cam=createRoadCamera(player);
 const nav=createSandboxFlowNavigation(road,roster,{viewFor:()=>roadSpawnView(cam,1280,720,'2d'),separationHz,densityStrength:0});
 const enemies=Array.from({length:64},(_,i)=>{const kind=['bike','car','truck','armored'][i%4],d=enemyTypes[kind];return {...candidates[Math.floor(i*candidates.length/64)],kind,size:d.size*VEHICLE_SCALE,hp:10,speed:d.speed,velocity:0,yaw:0,mass:1}});
 const radii=enemies.map(vehicleClearance),contacts=new Set();
 let severe=0,overlap=0,peakSevere=0,ms=0,navMs=0,waiting=0;
 for(let i=0;i<900;i++){
  const start=performance.now(),q=nav.update(enemies,player,i/60,1/60);navMs+=performance.now()-start;ms+=nav.stats().separationMs;waiting+=q.waiting;
  if(!q.traffic.sampled)assert.equal(q.traffic.corrected,0);
  let frameSevere=0;
  for(let j=0;j<enemies.length;j++){
   const e=enemies[j];assert.ok(road.contains(e,radii[j])&&Number.isFinite(e.velocity));
   if(Math.hypot(e.x-player.x,e.z-player.z)<=radii[j]+2)contacts.add(e);
   for(let k=j+1;k<enemies.length;k++){
    const d=Math.hypot(e.x-enemies[k].x,e.z-enemies[k].z),sum=radii[j]+radii[k];
    overlap+=Number(d<sum);frameSevere+=Number(d<sum*.5);
   }
  }
  severe+=frameSevere;peakSevere=Math.max(peakSevere,frameSevere);
 }
 const s=nav.stats();assert.equal(s.separationPasses,900*separationHz/60);assert.equal(s.separationPasses+s.separationSkipped,900);
 assert.ok(contacts.size>0);rows.push({separationHz,contacts:contacts.size,passes:s.separationPasses,skipped:s.separationSkipped,meanOverlap:overlap/900,meanSevere:severe/900,peakSevere,meanSeparationMs:ms/900,meanNavigationMs:navMs/900,meanWaiting:waiting/900});
 nav.reset();assert.equal(nav.stats().separationPasses,0);assert.equal(nav.stats().separationSkipped,0);assert.equal(nav.stats().separationMs,0);
}
console.log('FF11 flow separation cadence '+JSON.stringify(rows));
