import assert from 'node:assert/strict';
import {createRoadTraffic} from './road-traffic.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const road=roadRuntimeCache.get('gridlock'),n=road.map.graph.nodes[0],traffic=createRoadTraffic(road);
const make=(x,z,extra={})=>({x,z,kind:'car',size:.72,hp:10,yaw:Math.PI/2,mass:1,...extra});
const a=make(n.x,n.z),b=make(n.x+2,n.z);
traffic.prepare([a,b]);assert.ok(traffic.speedScale(a)<1);assert.equal(traffic.speedScale(b),1);
b.x=a.x;b.z=a.z;
const q=traffic.separate([a,b],1/60);assert.equal(q.overlaps,1);assert.equal(q.corrected,2);assert.ok(a.x<b.x);
const frozen=make(n.x,n.z,{frozen:2}),moving=make(n.x,n.z);
traffic.separate([frozen,moving],1/60);assert.equal(frozen.x,n.x);assert.equal(frozen.z,n.z);assert.ok(Math.hypot(moving.x-n.x,moving.z-n.z)>0);
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const r=roadRuntimeCache.get(id),t=createRoadTraffic(r),p=r.map.graph.nodes[0],group=Array.from({length:12},(_,i)=>make(p.x,p.z,{mass:1+i/12}));
 for(let i=0;i<120;i++){t.separate(group,1/60);assert.ok(group.every(e=>r.contains(e,vehicleClearance(e))),id)}
 assert.ok(Math.max(...group.map(e=>e.x))-Math.min(...group.map(e=>e.x))>1,id);
}
console.log('Local road traffic regression fixtures passed');
