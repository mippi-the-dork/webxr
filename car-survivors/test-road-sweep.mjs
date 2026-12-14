import assert from 'node:assert/strict';
import {sweepRoadBoundary,resolveSweptRoadDisplacement} from './road-sweep.mjs';
import {advanceRicochet} from './road-ricochet.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {extractRoadBoundaries,nearestRoadBoundary} from './road-boundary.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
const rect=(x,z,w,h)=>({points:[{x,z},{x:x+w,z},{x:x+w,z:z+h},{x,z:z+h}]});
const boundary=extractRoadBoundaries({polygons:[rect(0,0,100,20),rect(0,80,100,20),rect(0,20,20,60),rect(80,20,20,60)]});
const road={boundary,contains(p,m=0){return p.x>=m&&p.x<=100-m&&p.z>=m&&p.z<=100-m&&(p.x<=20-m||p.x>=80+m||p.z<=20-m||p.z>=80+m||((p.x<20||p.x>80)&&(p.z<20||p.z>80)&&nearestRoadBoundary(boundary,p).distance>=m))}};
const start={x:10,z:50},end={x:90,z:50};
const hit=sweepRoadBoundary(boundary,start,end,1);assert.ok(hit);assert.ok(Math.abs(hit.point.x-19)<1e-7);assert.equal(hit.normal.x,-1);
const motion=resolveSweptRoadDisplacement(road,start,end,{margin:1});assert.ok(motion.blocked);assert.ok(motion.point.x<=19&&motion.point.x>18.99);
const shot=advanceRicochet(road,{...start,vx:80,vz:0},1,{margin:1});assert.ok(shot.contacts.length>=4);assert.ok(!shot.truncated);assert.ok(road.contains(shot.point,1));assert.equal(Math.hypot(shot.vx,shot.vz),80);
const slide=resolveSweptRoadDisplacement(road,{x:10,z:30},{x:30,z:60},{margin:1});assert.ok(slide.point.z>59.99);assert.ok(slide.point.x<=19);
assert.ok(vehicleClearance({chassisId:'hell-rider'})<vehicleClearance({chassisId:'detention'}));
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const r=roadRuntimeCache.get(id),p=r.map.graph.nodes[0];
 for(let i=0;i<16;i++){const a=i*Math.PI/8,vx=Math.cos(a)*180,vz=Math.sin(a)*180;const q=advanceRicochet(r,{...p,vx,vz},1);assert.ok(!q.invalidStart,id);assert.ok(r.contains(q.point,.01),id);assert.ok(Math.abs(Math.hypot(q.vx,q.vz)-180)<1e-6,id);const move=resolveSweptRoadDisplacement(r,p,{x:p.x+vx,z:p.z+vz},{margin:1});assert.ok(r.contains(move.point,1),id)}
}
console.log('Swept vehicle and ricochet regression fixtures passed');
