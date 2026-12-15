import test from 'node:test';import assert from 'node:assert/strict';
import {encounterState,ENCOUNTERS} from '../hex-encounters.mjs';
import {SPATIAL_LAYOUTS_V11} from '../hex-layout-v11.mjs';
import {tunedCompactCandidate,irregularCandidate} from '../hex-spatial-candidates.mjs';
import {validState,checkpoint} from '../hex-combat.mjs';
import {spatialProfile} from '../hex-spatial-audit.mjs';
test('M07 version 11 matches selected candidates and leaves all other encounters unchanged',()=>{
 const expected={stonealley:tunedCompactCandidate('alley'),refuge:tunedCompactCandidate('refuge'),brokenwell:irregularCandidate('well'),threepaths:irregularCandidate('paths')};
 assert.deepEqual(Object.keys(SPATIAL_LAYOUTS_V11).sort(),Object.keys(expected).sort());
 for(const id of Object.keys(ENCOUNTERS)){
  const legacy=encounterState(id,null,[],10),next=encounterState(id,null,[],11);
  assert.ok(validState(next));assert.deepEqual(encounterState(id),legacy);
  assert.deepEqual(next,expected[id]??legacy);
  assert.ok(validState(JSON.parse(JSON.stringify(checkpoint(next)))));
  if(expected[id])assert.equal(spatialProfile(next).components,1);
 }
});
