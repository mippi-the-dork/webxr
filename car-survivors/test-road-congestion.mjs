import assert from 'node:assert/strict';
import {buildRoadGraph} from './road-graph.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const graph=buildRoadGraph([{id:'straight',points:[{x:0,z:0},{x:220,z:0}]}],{width:36});
const road={map:{graph},contains:(p,r=0)=>p.x>=-18+r&&p.x<=238-r&&Math.abs(p.z)<=18-r,boundary:{segments:[]}};
const player={x:18,z:0,velocity:3,yaw:Math.PI/2};
const enemies=Array.from({length:36},(_,i)=>({x:(i%6)*1.6,z:(Math.floor(i/6)-2.5)*1.6,kind:'car',size:.72,speed:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
const starts=enemies.map(e=>e.x),nav=createNavigationScheduler(road,{trafficEnabled:true});
let peakOverlaps=0,slowSamples=0,samples=0;
for(let step=0;step<720;step++){
 player.x+=3/60;
 const q=nav.update(enemies,player,step/60,1/60);
 peakOverlaps=Math.max(peakOverlaps,q.traffic.overlaps);
 for(const e of enemies){assert.ok(road.contains(e,vehicleClearance(e)));if(step>=120){samples++;slowSamples+=Number(e.velocity<1&&Math.hypot(e.x-player.x,e.z-player.z)>5)}}
}
const progress=enemies.map((e,i)=>e.x-starts[i]).sort((a,b)=>a-b);
assert.ok(peakOverlaps>0,'Fixture must create congestion');
assert.ok(progress[18]>24,'Median pursuit progress too low: '+progress[18]);
assert.ok(progress.filter(x=>x>18).length>=30,'Too many enemies remained in the initial jam');
console.log('Dense pursuit progress '+JSON.stringify({population:enemies.length,peakOverlaps,medianProgress:progress[18],advanced:progress.filter(x=>x>18).length,slowFraction:slowSamples/samples}));

// Player passes through the middle of a dense group, then retreats in the opposite direction.
// Measure recovery after the turn rather than counting intentional arrival as a stall.
const returning={x:90,z:0,velocity:8,yaw:-Math.PI/2};
const pack=Array.from({length:64},(_,i)=>({x:55+(i%8)*1.7,z:(Math.floor(i/8)-3.5)*1.8,kind:i%4===0?'bike':'car',size:.72,speed:i%4===0?9:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
const pursuit=createNavigationScheduler(road,{trafficEnabled:true});
let turnPositions=null,peak=0,slow=0,eligible=0;
for(let step=0;step<1200;step++){
 if(step===300){returning.yaw=Math.PI/2;returning.velocity=3;turnPositions=pack.map(e=>e.x)}
 returning.x+=Math.sin(returning.yaw)*returning.velocity/60;
 const q=pursuit.update(pack,returning,step/60,1/60);
 peak=Math.max(peak,q.traffic.overlaps);assert.ok(q.planned<=8);
 for(const e of pack){
  assert.ok(road.contains(e,vehicleClearance(e))&&Number.isFinite(e.velocity));
  if(step>=600&&Math.hypot(e.x-returning.x,e.z-returning.z)>8){eligible++;slow+=Number(e.velocity<1)}
 }
}
const advanced=pack.filter((e,i)=>e.x-turnPositions[i]>12).length;
assert.ok(peak>0,'Pass-through fixture must create congestion');
assert.ok(advanced>=48,'Pack failed to recover after player reversal: '+advanced);
assert.ok(eligible>0,'Fixture must sample pursuit away from target');
assert.ok(slow/eligible<.2,'Excessive low-speed pursuit after reversal: '+slow/eligible);
console.log('Pass-through congestion recovery '+JSON.stringify({population:pack.length,peakOverlaps:peak,advanced,slowFraction:slow/eligible,eligible,plans:pursuit.stats().plans}));
