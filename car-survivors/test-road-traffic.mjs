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

 // Compare both traffic solvers on identical mixed-mass snapshots, including coincident and frozen vehicles.
 let seed=81273;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 let comparisons=0;
 for(const id of ['scrap-city','terminal','gridlock','training','final']){
  const r=roadRuntimeCache.get(id),p=r.map.graph.nodes[0],fast=createRoadTraffic(r),reference=createRoadTraffic(r,{pairwise:false});
  for(let trial=0;trial<40;trial++){
   const a=Array.from({length:32},(_,i)=>make(p.x+(i%5===0?0:(rand()-.5)*8),p.z+(i%5===0?0:(rand()-.5)*8),{mass:.5+rand()*3,frozen:i%7===0?2:0,hp:i%11===0?0:10}));
   for(const e of a)if(!r.contains(e,vehicleClearance(e))){e.x=p.x;e.z=p.z}
   const b=a.map(e=>({...e})),qa=fast.separate(a,1/60),qb=reference.separate(b,1/60);
   assert.deepEqual(qa,qb,id);
   for(let i=0;i<a.length;i++){assert.ok(Math.hypot(a[i].x-b[i].x,a[i].z-b[i].z)<1e-8,id);assert.ok(r.contains(a[i],vehicleClearance(a[i])),id)}
   comparisons++;
  }
 }
 console.log('Pairwise separation equivalence passed '+comparisons+' mixed snapshots');

 // Pursuit pressure should not collapse to civilian crawl speed.
 const flat={contains:(p,r=0)=>Math.abs(p.z)<=18-r,boundary:{segments:[]}};
 const pressure=createRoadTraffic(flat),lead=make(2,0,{speed:5,velocity:0}),rear=make(0,0,{speed:5,velocity:5});
 pressure.prepare([rear,lead]);assert.ok(pressure.speedScale(rear)>=.7&&pressure.speedScale(rear)<1);
 lead.x=4;lead.velocity=5;pressure.prepare([rear,lead]);assert.equal(pressure.speedScale(rear),1);

 // An occupied preferred corridor should yield to the less occupied side.
 const racer=make(0,0,{speed:9,velocity:7}),slowCar=make(4,0,{speed:3,velocity:3});
 const rightCar=make(3,3,{speed:3,velocity:3}),leftCar=make(3,-3,{speed:3,velocity:3});
 pressure.prepare([racer,slowCar,rightCar]);assert.equal(pressure.passingSide(racer,1),-1);
 pressure.prepare([racer,slowCar,leftCar]);assert.equal(pressure.passingSide(racer,-1),1);
 pressure.prepare([racer,slowCar]);assert.equal(pressure.passingSide(racer,-1),-1);
 pressure.prepare([racer]);assert.equal(pressure.passingSide(racer,1),0);
 console.log('Passing corridor selection fixtures passed');
