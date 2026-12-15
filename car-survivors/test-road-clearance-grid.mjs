import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {getRoadClearanceMap,createVehicleClearanceCategories} from './road-clearance-grid.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const roster=Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE}));
const categories=createVehicleClearanceCategories(roster),results=[];
assert.ok(categories.radii.length<=3&&categories.radii.length>0);
for(const e of roster)assert.ok(categories.radiusFor(e)>=vehicleClearance(e));
assert.ok(categories.radiusFor({kind:'boss',size:100})>=vehicleClearance({kind:'boss',size:100}));
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),start=performance.now(),map=getRoadClearanceMap(road),g=map.grid;
 assert.equal(getRoadClearanceMap(road),map);assert.equal(map.bytes,g.count*2);
 const rows=[];let last=g.openCount;
 for(const radius of categories.radii){
  const layer=map.forRadius(radius);assert.equal(map.forRadius(radius),layer);assert.ok(layer.openCount<=last&&layer.openCount>0);last=layer.openCount;
  let first=-1,open=0,edges=0;
  for(let i=0;i<g.count;i++){
   if(!layer.isOpen(i)){assert.equal(layer.linkMask(i),0);continue}
   open++;if(first<0)first=i;
   const p=g.center(i);assert.ok(road.contains(p,radius),id+' invalid clearance');
   for(let d=0;d<8;d++){
    const j=layer.neighbor(i,d);if(j<0)continue;edges++;
    assert.ok(layer.isOpen(j));assert.equal(layer.neighbor(j,d<4?(d+2)%4:4+(d-4+2)%4),i);
    // Independently sample links to bound routine CI cost.
    if((i+d)%31===0)assert.ok(!sweepRoadBoundary(road.boundary,p,g.center(j),radius,road.boundaryIndex));
   }
  }
  assert.equal(open,layer.openCount);assert.equal(edges,layer.edgeCount*2);
  const seen=new Uint8Array(g.count),queue=[first];seen[first]=1;
  for(let k=0;k<queue.length;k++)for(let d=0;d<8;d++){const j=layer.neighbor(queue[k],d);if(j>=0&&!seen[j]){seen[j]=1;queue.push(j)}}
  rows.push({radius,open,edges:layer.edgeCount,reachable:queue.length,disconnected:open-queue.length});
  assert.ok(queue.length/open>.98,id+' major clearance connectivity loss');
 }
 // Compare a deterministic sample against the independent exact boundary scan.
 for(let i=0;i<g.count;i+=97)if(g.isOpen(i)){
  const exact=Math.min(map.maxClearance,road.nearestBoundary(g.center(i)).distance),stored=map.clearance(i);
  assert.ok(stored<=exact+1e-8&&exact-stored<=map.precision+1e-8,id+' clearance quantization');
 }
 assert.throws(()=>map.forRadius(0),/radius/);assert.throws(()=>map.forRadius(map.maxClearance+1),/radius/);
 results.push({id,classes:rows,bytes:map.bytes+categories.radii.length*g.count,buildMs:+(performance.now()-start).toFixed(2)});
}
console.log('FF2 static clearance grid '+JSON.stringify({roster:roster.map(e=>({kind:e.kind,actual:vehicleClearance(e),category:categories.radiusFor(e)})),maps:results}));
