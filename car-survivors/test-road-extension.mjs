import assert from 'node:assert/strict';
import {buildRoadGraph} from './road-graph.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const graph=buildRoadGraph([{id:'straight',points:[{x:0,z:0},{x:160,z:0}]}],{width:36});
const road={map:{graph},contains:(p,r=0)=>p.x>=-18+r&&p.x<=178-r&&Math.abs(p.z)<=18-r,boundary:{segments:[]}};
const e={x:0,z:0,kind:'car',size:.72,speed:5,hp:10,velocity:0,trafficId:2};
const player={x:160,z:0,velocity:0,yaw:0};
const nav=createNavigationScheduler(road,{lateralHorizon:48});
let extensions=0,previous=null,minSpeed=Infinity,priorX=0,furthest=0;
for(let i=0;i<3000;i++){
 const q=nav.update([e],player,i/60,1/60),f=nav.recordFor(e).follower;
 assert.ok(q.planned<=8);assert.ok(road.contains(e,vehicleClearance(e)));
 if(previous&&f!==previous&&previous.truncated){
  extensions++;assert.ok(e.velocity>1,'Unexpected stop during extension');
  assert.ok(Math.abs(f.points[0].z-e.z)<.2,'Extension lost current lateral position');
 }
 if(e.x>15&&e.x<135)minSpeed=Math.min(minSpeed,e.velocity);
 assert.ok(e.x>=priorX-.1,'Unexpected reverse progress');priorX=e.x;furthest=Math.max(furthest,e.x);
 previous=f;if(f.arrived&&!f.truncated)break;
}
assert.ok(extensions>=2,'Expected multiple corridor extensions');
assert.ok(furthest>158,'Did not reach full destination');
assert.ok(previous.arrived&&!previous.truncated,'Did not finish actual destination');
assert.ok(minSpeed>1,'Stopped mid-corridor');
console.log('Lateral corridor extension passed '+JSON.stringify({extensions,furthest:+furthest.toFixed(2),minSpeed:+minSpeed.toFixed(2)}));
