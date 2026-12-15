import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createRoadSurfaceGrid,getRoadSurfaceGrid} from './road-surface-grid.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),start=performance.now(),g=getRoadSurfaceGrid(road),buildMs=performance.now()-start;
 assert.equal(getRoadSurfaceGrid(road),g);assert.ok(Object.isFrozen(g));assert.ok(g.openCount>0&&g.openCount<g.count);
 assert.equal(g.bytes,g.count*2);assert.equal(g.cellAt({x:Infinity,z:0}),-1);assert.equal(g.center(-1),null);assert.equal(g.index(g.width,0),-1);
 let open=0,edges=0,first=-1;
 for(let i=0;i<g.count;i++){
  const p=g.center(i);assert.equal(g.cellAt(p),i);assert.equal(g.isOpen(i),road.contains(p));
  if(!g.isOpen(i)){assert.equal(g.linkMask(i),0);continue}
  if(first<0)first=i;open++;
  for(let d=0;d<8;d++){
   const j=g.neighbor(i,d);if(j<0)continue;
   edges++;assert.ok(g.isOpen(j));assert.equal(g.neighbor(j,d<4?(d+2)%4:4+(d-4+2)%4),i);
   const q=g.center(j);assert.ok(!sweepRoadBoundary(road.boundary,p,q,.001,road.boundaryIndex));
   const [dx,dz]=g.directions[d];if(dx&&dz){assert.ok(g.isOpen(g.index(i%g.width+dx,Math.floor(i/g.width))));assert.ok(g.isOpen(g.index(i%g.width,Math.floor(i/g.width)+dz)))}
  }
 }
 assert.equal(open,g.openCount);assert.equal(edges,g.edgeCount*2);
 const visited=new Uint8Array(g.count),queue=[first];visited[first]=1;
 for(let k=0;k<queue.length;k++)for(let d=0;d<8;d++){const j=g.neighbor(queue[k],d);if(j>=0&&!visited[j]){visited[j]=1;queue.push(j)}}
 // Report any raster-induced disconnected cells rather than assuming every
 // continuous road remains connected at a given sampling resolution.
 results.push({id,cellSize:g.cellSize,cells:g.count,open:g.openCount,edges:g.edgeCount,reachable:queue.length,disconnected:g.openCount-queue.length,bytes:g.bytes,buildMs:+buildMs.toFixed(2)});
 assert.ok(queue.length/g.openCount>.99,id+' major raster connectivity loss');
 assert.throws(()=>getRoadSurfaceGrid(road,{maxCells:1}),/budget/);
}
assert.throws(()=>createRoadSurfaceGrid(roadRuntimeCache.get('training'),{cellSize:0}),/Invalid/);
console.log('FF1 static surface grid '+JSON.stringify(results));
