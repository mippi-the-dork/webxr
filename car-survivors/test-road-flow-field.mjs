import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {getRoadClearanceMap} from './road-clearance-grid.mjs';
import {createRoadChunkWindow} from './road-chunk-window.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
import {createRoadFlowField,createRoadFlowFieldBuilder} from './road-flow-field.mjs';
import {createRoadFlowFieldBuilder as referenceBuilder} from './test-flow-field-reference.mjs';
const results=[];
const comparisons=[];
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),map=getRoadClearanceMap(road),g=map.grid,p=road.map.graph.nodes[0],window=createRoadChunkWindow(g).update(roadSpawnView(createRoadCamera(p),1280,720,'2d'),p);
 const rows=[];
 for(const radius of [1.5,2,3.25]){
  const layer=map.forRadius(radius);
  let seed=-1,best=Infinity;
  for(let i=0;i<window.count;i++){const j=window.globalIndex(i);if(!layer.isOpen(j))continue;const q=g.center(j),d=Math.hypot(q.x-p.x,q.z-p.z);if(d<best){best=d;seed=j}}
  assert.ok(seed>=0);
  const start=performance.now(),f=createRoadFlowField(layer,window,[{cell:seed}]),buildMs=performance.now()-start;
  assert.ok(f.complete&&f.settledCount>0);assert.equal(f.status(seed),'destination');assert.equal(f.distance(seed),0);assert.equal(f.direction(seed),null);
  assert.equal(f.bytes,window.count*29);
  let reachable=0,blocked=0,unreachable=0;
  for(let i=0;i<window.count;i++){
   const j=window.globalIndex(i),status=f.status(j);
   if(status==='blocked'){blocked++;assert.ok(!layer.isOpen(j));continue}
   if(status==='unreachable'){unreachable++;assert.equal(f.distance(j),Infinity);assert.equal(f.nextCell(j),-1);continue}
   reachable++;if(j===seed)continue;
   const n=f.nextCell(j);assert.ok(n>=0&&window.contains(n));assert.ok(f.distance(n)<f.distance(j));
   assert.ok(Array.from({length:8},(_,d)=>layer.neighbor(j,d)).includes(n));
   const dir=f.direction(j);assert.ok(Math.abs(Math.hypot(dir.x,dir.z)-1)<1e-9);
   const a=g.center(j),b=g.center(n);assert.ok(Math.abs(f.distance(j)-f.distance(n)-Math.hypot(a.x-b.x,a.z-b.z))<1e-7);
   // Bellman optimality: no valid neighbor offers a shorter distance.
   for(let d=0;d<8;d++){const k=layer.neighbor(j,d);if(k>=0&&window.contains(k))assert.ok(f.distance(j)<=f.distance(k)+g.cellSize*(d<4?1:Math.SQRT2)+1e-7)}
  }
  assert.equal(reachable,f.settledCount);assert.equal(unreachable,f.unreachableCount);assert.equal(reachable+blocked+unreachable,window.count);
  const limited=createRoadFlowField(layer,window,[{cell:seed}],{maxSettled:1});assert.equal(limited.settledCount,1);assert.equal(limited.status(seed),'destination');assert.equal(limited.complete,false);
  assert.throws(()=>createRoadFlowField(layer,window,[{cell:-1}]),/seed/);
  for(const weighted of [false,true]){
   const seeds=[{cell:seed}],options={cellCost:i=>weighted?1+(i%7)*.125:1};
   const times=[],fields=[];
   for(const build of [referenceBuilder,createRoadFlowFieldBuilder]){
    const start=performance.now(),b=build(layer,window,seeds,options);
    let peak=0,slices=0;
    while(!b.complete()){const t=performance.now();assert.ok(b.advance(1024)<=1024);peak=Math.max(peak,performance.now()-t);slices++}
    const field=b.finish();times.push({ms:performance.now()-start,peak,slices,bytes:field.bytes});fields.push(field);
   }
   for(let i=0;i<window.count;i++){const j=window.globalIndex(i);assert.equal(fields[0].distance(j),fields[1].distance(j));assert.equal(fields[0].nextCell(j),fields[1].nextCell(j));assert.equal(fields[0].status(j),fields[1].status(j))}
   assert.equal(fields[0].relaxations,fields[1].relaxations);
   comparisons.push({id,radius,weighted,cells:window.count,reference:times[0],production:times[1]});
  }
  rows.push({radius,reachable,unreachable,blocked,buildMs:+buildMs.toFixed(3),bytes:f.bytes});
 }
 results.push({id,activeCells:window.count,classes:rows});
}
// Independent small grid fixtures: exact distances, obstacles, weighted detours,
// multiple destinations and deliberately disconnected cells.
const grid={cellSize:1,center:i=>({x:i%5,z:Math.floor(i/5)})};
const blocked=new Set([7,12,17,4,9,14,19]),layer={grid,isOpen:i=>i>=0&&i<25&&!blocked.has(i),neighbor(i,d){const offsets=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]], [dx,dz]=offsets[d],x=i%5+dx,z=Math.floor(i/5)+dz,j=z*5+x;if(x<0||x>=5||z<0||z>=5||!this.isOpen(j))return -1;if(dx&&dz&&(!this.isOpen(i+dx)||!this.isOpen(i+dz*5)))return -1;return j}};
const window={count:25,globalIndex:i=>i>=0&&i<25?i:-1,localIndex:i=>Number.isInteger(i)&&i>=0&&i<25?i:-1};
const f=createRoadFlowField(layer,window,[{cell:0}]);assert.equal(f.distance(5),1);assert.equal(f.distance(6),Math.SQRT2);assert.ok(f.distance(13)>Math.hypot(3,2));assert.equal(f.status(7),'blocked');
const weighted=createRoadFlowField(layer,window,[{cell:0}],{cellCost:i=>i===5?20:1});assert.ok(weighted.distance(10)>f.distance(10));
const multi=createRoadFlowField(layer,window,[{cell:0},{cell:24,cost:2}]);assert.equal(multi.distance(24),2);assert.equal(multi.status(24),'destination');
const isolated={...layer,isOpen:i=>i===0||i===24,neighbor:()=>-1};const disconnected=createRoadFlowField(isolated,window,[{cell:0}]);assert.equal(disconnected.status(24),'unreachable');assert.equal(disconnected.status(25),'outside');
console.log('P2.3 matched flow fields '+JSON.stringify(comparisons));
console.log('FF4 local flow fields '+JSON.stringify(results));

const builder=createRoadFlowFieldBuilder(layer,window,[{cell:0}]);assert.throws(()=>builder.finish(),/unfinished/);
while(!builder.complete())assert.ok(builder.advance(2)<=2);
const sliced=builder.finish();assert.throws(()=>builder.advance(1),/sealed/);
for(let i=0;i<25;i++){assert.equal(sliced.distance(i),f.distance(i));assert.equal(sliced.nextCell(i),f.nextCell(i));assert.equal(sliced.status(i),f.status(i))}
console.log('FF9 incremental field equivalence passed');
