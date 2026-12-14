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
