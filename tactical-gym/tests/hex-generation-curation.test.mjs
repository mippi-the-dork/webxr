import test from 'node:test';
import assert from 'node:assert/strict';
import {generateEncounterBatch} from '../hex-generation-batch.mjs';
import {curateCandidates} from '../hex-generation-curation.mjs';

test('E7C6 diversity shortlist covers candidate library targets',()=>{
 const batch=generateEncounterBatch();
 const before=JSON.stringify(batch);
 const result=curateCandidates(batch.candidates,{limit:64});
 assert.equal(result.selected.length,64);
 assert.equal(new Set(result.selected.map(c=>c.id)).size,64);
 assert.equal(Object.keys(result.counts.archetype).length,8);
 assert.ok(result.distinct.player>=30);
 assert.ok(result.distinct.enemy>=30);
 assert.equal(JSON.stringify(batch),before);
 assert.deepEqual(result,curateCandidates(batch.candidates,{limit:64}));
 console.log('S05_E7C6_SHORTLIST '+JSON.stringify({total:result.selected.length,counts:result.counts,distinct:result.distinct,newDistinct:result.newDistinct,ids:result.selected.map(c=>c.id)}));
});
