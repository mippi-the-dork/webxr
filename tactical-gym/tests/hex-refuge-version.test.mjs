import test from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {newExpedition,encounterEntry,validExpedition} from '../hex-expedition.mjs';
import {refugeExperiment} from '../hex-refuge-experiments.mjs';
import {unit} from '../hex-combat.mjs';
test('E6D1 V12 Refuge matches accepted experiment and preserves V11',()=>{
 const old=encounterState('refuge',null,[],11),next=encounterState('refuge',null,[],12);
 assert.deepEqual(old,refugeExperiment('control'));
 assert.deepEqual(next,refugeExperiment('vanguard-open-center'));
 assert.equal(next.tiles.length,19);
 assert.deepEqual(next.coordinates,old.coordinates);
 assert.deepEqual(next.objective,old.objective);
 assert.deepEqual(next.units.filter(u=>u.team==='enemy'),old.units.filter(u=>u.team==='enemy'));
 assert.deepEqual(next.coordinates[unit(next,'v').pos],[-1,-1]);
 const center=next.coordinates.findIndex(([q,r])=>q===0&&r===0);
 assert.equal(old.tiles[center].wall,true);assert.equal(next.tiles[center].wall,false);
 for(const id of Object.keys(ENCOUNTERS).filter(id=>id!=='refuge'))assert.deepEqual(encounterState(id,null,[],12),encounterState(id,null,[],11),id);
});
test('E6D1 new expeditions use V12 and saved V11 encounter entry remains stable',()=>{
 for(const length of [12,24,36]){
  const fresh=newExpedition(42,null,length);
  assert.equal(fresh.layoutVersion,12);assert.ok(validExpedition(fresh));
  const old=JSON.parse(JSON.stringify({...fresh,layoutVersion:11}));assert.ok(validExpedition(old));
  for(const [run,version] of [[fresh,12],[old,11]]){
   const entry=encounterEntry({...run,node:'refuge'});
   const expected=encounterState('refuge',run.hp,run.modifiers,version);
   assert.deepEqual(entry.tiles,expected.tiles);
   assert.deepEqual(entry.units,expected.units);
  }
 }
});
