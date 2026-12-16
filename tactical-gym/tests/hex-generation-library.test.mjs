import test from 'node:test';
import assert from 'node:assert/strict';
import {canonicalGeometry,generateFormationLibrary,generateFootprintLibrary,formationPlacements} from '../hex-generation-library.mjs';
import {hexDisk,hexKey,hexDistance} from '../hex.mjs';

test('E7C formation library is deterministic and exceeds minimum spatial target',()=>{
 const rows=generateFormationLibrary(),again=generateFormationLibrary();
 assert.deepEqual(rows,again);
 assert.ok(rows.length>=30);
 assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 for(const r of rows){
  assert.equal(r.key,canonicalGeometry(r.points));
  assert.ok(r.families.length);
  assert.ok(r.metrics.span<=6);
  assert.equal(r.points.length,3);
  assert.equal(new Set(r.points.map(hexKey)).size,3);
 }
 const families={};for(const r of rows)for(const f of r.families)families[f]=(families[f]??0)+1;
 console.log('S05_E7C_FORMATIONS '+JSON.stringify({total:rows.length,families,bySpan:Object.fromEntries([1,2,3,4,5,6].map(n=>[n,rows.filter(r=>r.metrics.span===n).length]))}));
});
test('E7C footprint library merges equivalent shapes and preserves archetype coverage',()=>{
 const rows=generateFootprintLibrary();assert.deepEqual(rows,generateFootprintLibrary());
 assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 assert.equal(new Set(rows.flatMap(r=>r.archetypes)).size,8);
 for(const r of rows)assert.equal(r.key,canonicalGeometry(r.cells));
 console.log('S05_E7C_FOOTPRINTS '+JSON.stringify({total:rows.length,rows:rows.map(r=>({radius:r.radius,tiles:r.cells.length,archetypes:r.archetypes}))}));
});
test('E7C placement excludes missing walls and occupied cells without changing formation geometry',()=>{
 const points=[[0,0],[1,0],[0,2]],blocked=[[0,0]],occupied=[[1,-1]],cells=hexDisk(3).filter(p=>hexKey(p)!=='-1,0');
 const placements=formationPlacements(points,cells,{blocked,occupied});
 assert.ok(placements.length>0);
 assert.deepEqual(placements,formationPlacements(points,cells,{blocked,occupied}));
 assert.equal(new Set(placements.map(p=>JSON.stringify(p))).size,placements.length);
 const allowed=new Set(cells.map(hexKey));for(const p of [...blocked,...occupied])allowed.delete(hexKey(p));
 for(const p of placements){assert.ok(p.every(q=>allowed.has(hexKey(q))));assert.equal(canonicalGeometry(p),canonicalGeometry(points));}
 assert.deepEqual(formationPlacements(points,[[0,0],[1,0]]),[]);
 console.log('S05_E7C_PLACEMENTS '+JSON.stringify({count:placements.length}));
});
