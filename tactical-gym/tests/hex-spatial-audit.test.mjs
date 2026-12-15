import test from 'node:test';import assert from 'node:assert/strict';
import {spatialProfile,spatialCatalog,spatialSummary} from '../hex-spatial-audit.mjs';
import {encounterState,ENCOUNTERS} from '../hex-encounters.mjs';
test('M01 authored spatial inventory covers current campaign without changing state',()=>{
 const rows=spatialCatalog(),summary=spatialSummary(rows);assert.equal(rows.length,Object.keys(ENCOUNTERS).length);
 for(const r of rows){assert.ok(r.outerAuthored<=r.outerTiles);assert.ok(r.components>=1);assert.equal(r.missing,0);}
 const s=encounterState('farstones'),before=JSON.stringify(s),r=spatialProfile(s);assert.equal(JSON.stringify(s),before);assert.equal(r.radius,4);assert.ok(r.outerObjectives>0);assert.ok(r.objectiveSpan>=5);
 console.log('M01_SPATIAL '+JSON.stringify(summary));
});
