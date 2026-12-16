import test from 'node:test';
import assert from 'node:assert/strict';
import {generateEncounterBatch} from '../hex-generation-batch.mjs';
import {validState} from '../hex-combat.mjs';
import {encounterState} from '../hex-encounters.mjs';
import {hexKey} from '../hex.mjs';

test('E7C5 bounded complete encounter generation batch',()=>{
 const batch=generateEncounterBatch({seed:17,attemptsPerArchetype:48});
 assert.equal(Object.values(batch.stats).reduce((n,s)=>n+s.attempts,0),384);
 assert.equal(batch.candidates.length+Object.values(batch.rejected).reduce((n,v)=>n+v,0),384);
 assert.ok(batch.candidates.length>0);
 assert.equal(new Set(batch.candidates.map(c=>c.id)).size,batch.candidates.length);
 const objectives={},openings={},flags={};
 for(const c of batch.candidates){
  assert.ok(validState(c.state),c.id);
  assert.deepEqual(encounterState(c.base,null,[],14,c.layout),c.state,c.id);
  assert.equal(c.state.objective?.kind??'elimination',c.objective);
  const occupied=new Set(c.state.units.map(u=>u.pos));
  for(const p of c.state.objective?.zone??[]){
   assert.ok(!c.state.tiles[p].wall,c.id);
   assert.ok(!occupied.has(p),c.id);
  }
  if(c.objective==='assassinate')assert.ok(c.state.units.some(u=>u.id===c.state.objective.target&&u.team==='enemy'));
  if(c.objective==='construct'||c.objective==='demolish')assert.ok(c.state.objective.zone.every(p=>c.objective==='construct'?c.state.tiles[p].h<c.state.objective.height:c.state.tiles[p].h>c.state.objective.height));
  objectives[c.objective]=(objectives[c.objective]??0)+1;
  openings[c.opening]=(openings[c.opening]??0)+1;
  for(const f of c.screen.flags)flags[f]=(flags[f]??0)+1;
 }
 const compact=c=>({id:c.id,archetype:c.archetype,terrainSeed:c.terrainSeed,objective:c.objective,opening:c.opening,playerKey:c.playerKey,enemyKey:c.enemyKey,terrainKey:c.terrainKey,layout:c.layout});
 console.log('S05_E7C5_BATCH '+JSON.stringify({attempted:384,accepted:batch.candidates.length,distinct:batch.distinct,rejected:batch.rejected,stats:batch.stats,objectives,openings,flags}));
 console.log('S05_E7C5_CANDIDATES '+JSON.stringify(batch.candidates.slice(0,8).map(compact)));
});
test('E7C5 small batch deterministic replay and bounded accounting',()=>{
 const a=generateEncounterBatch({seed:31,attemptsPerArchetype:6}),b=generateEncounterBatch({seed:31,attemptsPerArchetype:6});
 assert.deepEqual(a,b);
 assert.equal(a.candidates.length+Object.values(a.rejected).reduce((n,v)=>n+v,0),48);
 assert.throws(()=>generateEncounterBatch({attemptsPerArchetype:0}));
 assert.throws(()=>generateEncounterBatch({attemptsPerArchetype:257}));
});
