import assert from 'node:assert/strict';
import {createRoadRuntimeCache} from './road-runtime.mjs';
const cache=createRoadRuntimeCache(),results=[];
assert.equal(cache.get('unknown-stage'),null);
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const start=performance.now(),r=cache.get(id),cold=performance.now()-start;
 assert.ok(r&&Object.isFrozen(r)&&Object.isFrozen(r.map.graph.nodes));
 const warmStart=performance.now();assert.equal(cache.get(id),r);const warm=performance.now()-warmStart;
 const p=r.map.graph.nodes[0];
 assert.ok(r.contains(p));assert.ok(r.contains(p,1));assert.ok(!r.contains({x:r.bounds.x1+100,z:p.z}));
 assert.ok(r.nearestBoundary(p).distance>1);assert.ok(r.nearestCenterline(p).distance<1e-6);
 assert.ok(r.route(0,r.map.graph.nodes.length-1));
 const buffers=r.meshBuffers(),fresh=r.meshBuffers();assert.notEqual(buffers.positions,fresh.positions);assert.deepEqual(buffers.positions,fresh.positions);
 assert.ok(cache.release(id));const regenerated=cache.get(id);assert.notEqual(r,regenerated);
 assert.deepEqual(regenerated.mesh,r.mesh);assert.deepEqual(regenerated.boundary,r.boundary);assert.deepEqual(regenerated.dressing,r.dressing);
 results.push({id,coldMs:Math.round(cold*100)/100,warmMs:Math.round(warm*100)/100,meshBufferBytes:Object.values(buffers).reduce((n,a)=>n+a.byteLength,0)});
}
assert.deepEqual(cache.stats(),{entries:6,builds:12,hits:6});cache.clear();assert.equal(cache.stats().entries,0);
console.log('Road runtime deterministic cache '+JSON.stringify(results));
