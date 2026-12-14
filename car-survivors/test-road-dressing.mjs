import assert from 'node:assert/strict';
import {authoredRoadMap} from './authored-roads.mjs';
import {buildRoadSurface,surfaceContains} from './road-surface.mjs';
import {refineCurvedJunctions} from './road-contour-fillet.mjs';
import {roadDressing} from './road-dressing.mjs';
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const map=authoredRoadMap(id),{boundary,surface}=refineCurvedJunctions(map.graph,buildRoadSurface(map.graph)),d=roadDressing(map,boundary);
 assert.equal(d.curbs.length,boundary.loops.length);
 for(const c of d.curbs){assert.equal(c.inner.length,c.outer.length);assert.ok([...c.inner,...c.outer].every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)))}
 assert.ok(d.markings.length>0);
 for(const m of d.markings){const x=(m.a.x+m.b.x)/2,z=(m.a.z+m.b.z)/2;assert.ok(surfaceContains(surface,{x,z}));assert.ok(d.junctions.every(p=>Math.hypot(x-p.x,z-p.z)>=d.junctionClearance-1e-6))}
 results.push({id,curbs:d.curbs.length,markingSegments:d.markings.length});
}
console.log('Authored road dressing '+JSON.stringify(results));
