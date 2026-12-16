import test from 'node:test';
import assert from 'node:assert/strict';
import {generateEncounterBatch} from '../hex-generation-batch.mjs';
import {SELECTED_ENCOUNTER_IDS,SELECTION_SEED} from '../hex-generation-selection.mjs';
import {canonicalGeometry} from '../hex-generation-library.mjs';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {PRODUCTION_LAYOUTS_V15} from '../hex-production-layouts-v15.mjs';
import {validState} from '../hex-combat.mjs';

const terrainKey=s=>canonicalGeometry(s.coordinates.map(([q,r],i)=>[q,r,s.tiles[i].h,Boolean(s.tiles[i].wall),s.tiles[i].surface??'grass']));
test('E7E1 fixed layout export and production terrain diversity',()=>{
 const batch=generateEncounterBatch({seed:SELECTION_SEED});
 const byId=new Map(batch.candidates.map(c=>[c.id,c]));
 const selected=SELECTED_ENCOUNTER_IDS.map(id=>{assert.ok(byId.has(id),id);return byId.get(id);});
 assert.equal(new Set(selected.map(c=>c.id)).size,26);
 const baseline=new Set(Object.keys(ENCOUNTERS).map(id=>terrainKey(encounterState(id,null,[],14))));
 const combined=new Set(baseline);
 const snapshot=selected.map(c=>{
  const replay=encounterState(c.base,null,[],14,structuredClone(c.layout));
  assert.ok(validState(replay),c.id);
  assert.deepEqual(replay,c.state,c.id);
  combined.add(terrainKey(replay));
  return {id:c.id,base:c.base,archetype:c.archetype,objective:c.objective,opening:c.opening,layout:c.layout};
 });
 assert.equal(new Set(selected.map(c=>terrainKey(c.state))).size,26);
 console.log('S05_E7E1_TERRAIN '+JSON.stringify({baseline:baseline.size,combined:combined.size,target:30}));
 assert.deepEqual(PRODUCTION_LAYOUTS_V15,snapshot);
 assert.ok(combined.size>=30);
 // Static snapshot is now checked in; no need to dump layouts into CI logs.
});
