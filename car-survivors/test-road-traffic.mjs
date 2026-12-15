import assert from 'node:assert/strict';
import {SpatialGrid,NumericSpatialGrid} from './spatial.mjs';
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

// Exact candidate-order equivalence, including negative coordinates, cell
// boundaries, empty rebuilds and changing populations.
const originalGrid=new SpatialGrid(5),optimizedGrid=new NumericSpatialGrid(5);
let queryCount=0;
for(let trial=0;trial<120;trial++){
 const items=Array.from({length:trial%9===0?0:Math.floor(rand()*363)},(_,i)=>({id:i,x:i%4===0?Math.floor(rand()*40-20)*5:rand()*200-100,z:i%5===0?Math.floor(rand()*40-20)*5:rand()*200-100}));
 originalGrid.rebuild(items);optimizedGrid.rebuild(items);
 for(let i=0;i<60;i++){
  const x=i%2?rand()*220-110:Math.floor(rand()*44-22)*5,z=rand()*220-110,r=i%6===0?0:rand()*20;
  assert.deepEqual([...optimizedGrid.near(x,z,r)],[...originalGrid.near(x,z,r)]);
  queryCount++;
 }
}
console.log('Numeric spatial grid exact query equivalence passed '+queryCount+' queries');

// Compare both grids with the same optimized pairwise separation solver.
// Reuse instances across changing populations to exercise pooled storage.
const originalTraffic=createRoadTraffic(flat,{numericGrid:false}),optimizedTraffic=createRoadTraffic(flat);
let trafficComparisons=0;
for(let trial=0;trial<100;trial++){
 const count=[0,32,200,362,16][trial%5];
 const a=Array.from({length:count},(_,i)=>make((rand()-.5)*60,(rand()-.5)*24,{yaw:rand()*Math.PI*2,velocity:rand()*9,speed:3+rand()*6,mass:.5+rand()*3,frozen:i%11===0?2:0,hp:i%17===0?0:10,entry:i%19===0?{}:null}));
 const b=a.map(e=>({...e}));
 originalTraffic.prepare(a);optimizedTraffic.prepare(b);
 for(let i=0;i<count;i++){
  assert.equal(optimizedTraffic.speedScale(b[i]),originalTraffic.speedScale(a[i]));
  assert.equal(optimizedTraffic.passingSide(b[i],i%2?1:-1),originalTraffic.passingSide(a[i],i%2?1:-1));
 }
 assert.deepEqual(optimizedTraffic.separate(b,1/60),originalTraffic.separate(a,1/60));
 for(let i=0;i<count;i++){assert.equal(b[i].x,a[i].x);assert.equal(b[i].z,a[i].z)}
 trafficComparisons++;
}
console.log('Numeric grid traffic behavior equivalence passed '+trafficComparisons+' snapshots');

// Paired timing experiment. Identical queries, alternating order, warmup
// excluded. No hard timing assertion because shared CI runners vary.
const gridTimings=[];
for(const count of [200,362]){
 const items=Array.from({length:count},(_,i)=>({id:i,x:rand()*80-40,z:rand()*80-40}));
 const queries=items.map(e=>({x:e.x,z:e.z,r:9}));
 const timings={original:[],numeric:[]};
 let expected=null;
 for(let round=0;round<24;round++){
  for(const mode of round%2?['numeric','original']:['original','numeric']){
   const grid=mode==='original'?originalGrid:optimizedGrid;
   const t=performance.now();let checksum=0;
   for(let frame=0;frame<20;frame++){
    grid.rebuild(items);
    for(const q of queries)for(const e of grid.near(q.x,q.z,q.r))checksum+=e.id+1;
   }
   const elapsed=performance.now()-t;
   if(expected===null)expected=checksum;else assert.equal(checksum,expected);
   if(round>=4)timings[mode].push(elapsed/20);
  }
 }
 const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];
 gridTimings.push({count,originalMs:median(timings.original),numericMs:median(timings.numeric),checksum:expected});
}
console.log('Paired numeric spatial grid benchmark '+JSON.stringify(gridTimings));

// Isolate projection pruning from the spatial-grid optimization. Compare exact
// decisions in sparse and dense populations, including stopped/frozen vehicles.
const unpruned=createRoadTraffic(flat,{pruneTrafficMath:false}),pruned=createRoadTraffic(flat,{pruneTrafficMath:true});
let mathDecisions=0;
for(let trial=0;trial<120;trial++){
 const count=[2,32,200,362][trial%4],width=[6,20,80][trial%3];
 const items=Array.from({length:count},(_,i)=>make((rand()-.5)*width,(rand()-.5)*Math.min(width,24),{yaw:i%4===0?Math.PI/2:rand()*Math.PI*2,velocity:i%5===0?0:rand()*12,speed:3+rand()*6,frozen:i%11===0?2:0,hp:i%17===0?0:10,entry:i%19===0?{}:null}));
 unpruned.prepare(items);pruned.prepare(items);
 for(const e of items){
  assert.equal(pruned.speedScale(e),unpruned.speedScale(e));
  for(const preference of [-1,1])assert.equal(pruned.passingSide(e,preference),unpruned.passingSide(e,preference));
  mathDecisions+=3;
 }
}
console.log('Traffic projection pruning equivalence passed '+mathDecisions+' decisions');
// Same grid, same population and same evaluation order. Time only queries;
// report both dense and dispersed traffic rather than assume uniform benefits.
const mathTimings=[];
for(const count of [200,362])for(const width of [12,60]){
 const items=Array.from({length:count},(_,i)=>make((rand()-.5)*width,(rand()-.5)*Math.min(width,24),{yaw:rand()*Math.PI*2,velocity:rand()*9,speed:3+rand()*6,frozen:i%13===0?2:0}));
 unpruned.prepare(items);pruned.prepare(items);
 const timings={original:[],pruned:[]};let expected=null;
 for(let round=0;round<24;round++)for(const mode of round%2?['pruned','original']:['original','pruned']){
  const t=mode==='original'?unpruned:pruned,start=performance.now();let checksum=0;
  for(let frame=0;frame<10;frame++)for(const e of items){
   const scale=t.speedScale(e);checksum+=scale;
   if(scale<.9)checksum+=t.passingSide(e,1);
  }
  const elapsed=performance.now()-start;
  if(expected===null)expected=checksum;else assert.equal(checksum,expected);
  if(round>=4)timings[mode].push(elapsed/10);
 }
 const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];
 mathTimings.push({count,width,originalMs:median(timings.original),prunedMs:median(timings.pruned),checksum:expected});
}
console.log('Paired traffic projection benchmark '+JSON.stringify(mathTimings));
