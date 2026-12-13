import assert from 'node:assert/strict';
import {MASTER_CATALOG,SAMPLE_RATE} from './catalog.mjs';
import {synthesizeAsset} from './synthesis.mjs';
assert.equal(MASTER_CATALOG.length,706);
assert.equal(new Set(MASTER_CATALOG.map(a=>a.relPath)).size,706);
const counts={};for(const a of MASTER_CATALOG){counts[a.batch]=(counts[a.batch]||0)+1;const copy={...a};const r=synthesizeAsset(copy);assert.equal(r.channels.length,a.channels,a.fileName);assert.ok(r.channels.every(ch=>ch.length===copy.samples&&ch.every(Number.isFinite)),a.fileName);assert.ok(r.channels.some(ch=>ch.some(v=>Math.abs(v)>1e-7)),a.fileName);assert.ok(r.channels.every(ch=>ch.every(v=>Math.abs(v)<=1)),a.fileName);assert.equal(copy.sampleRate,SAMPLE_RATE)}
assert.deepEqual(counts,{B01:51,B02:348,B03:134,B04:122,B05:51});
const a=MASTER_CATALOG.find(a=>a.assetId==='wpn_machine_gun');assert.deepEqual(synthesizeAsset({...a}),synthesizeAsset({...a}));
console.log('All 706 procedural audio presets validated');
