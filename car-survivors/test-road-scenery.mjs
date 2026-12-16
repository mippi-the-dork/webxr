import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {authoredScenery} from './road-scenery.mjs';
const rows=[];
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),q=authoredScenery(road);assert.equal(q,authoredScenery(road));
 assert.ok(q.buildings.length>0&&q.trees.length>0&&q.lamps.length>0&&q.patches.length>0);
 const all=[...q.buildings,...q.trees,...q.lamps,...q.benches];
 for(const p of all){assert.ok(!road.contains(p));assert.ok(road.nearestBoundary(p).distance>=p.footprint+1)}
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert.ok(Math.hypot(all[i].x-all[j].x,all[i].z-all[j].z)>=all[i].footprint+all[j].footprint+1);
 for(const p of q.patches)assert.ok(road.contains(p,Math.hypot(p.w,p.l)/2));
 rows.push({id,buildings:q.buildings.length,trees:q.trees.length,lamps:q.lamps.length,benches:q.benches.length,patches:q.patches.length});
}
console.log('FF15.5b authored scenery '+JSON.stringify(rows));

import {sceneryDefinitions} from './scenery.mjs';
import {surfaceDefinitions} from './surface.mjs';
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const source=sceneryDefinitions(id),surface=surfaceDefinitions(id);
 for(const item of [...source.buildings,...source.trees,...source.lamps,...source.benches,...surface])for(const key of ['x','z','angle','radius'])assert.ok(!(key in item),id+' obsolete '+key);
 assert.deepEqual(source,sceneryDefinitions(id));assert.deepEqual(surface,surfaceDefinitions(id));
}
console.log('Position-independent scenery and surface definitions passed');
