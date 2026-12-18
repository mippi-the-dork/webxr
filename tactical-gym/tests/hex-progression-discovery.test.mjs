import test from 'node:test';
import assert from 'node:assert/strict';
import {actionUnlocks,loadoutDetails} from '../hex-progression.mjs';
import {rewardCardData} from '../hex-reward-presentation.mjs';
import {encounterState,V15_ENCOUNTER_IDS} from '../hex-encounters.mjs';
import {newExpedition,JOBS,rewardOptions,settleBattle} from '../hex-expedition.mjs';
import {MODIFIERS,unitActions,actionSpec} from '../hex-combat.mjs';

test('Job previews expose every newly granted action with exact rules data',()=>{
 for(const job of JOBS){
  const id=MODIFIERS[job].unit,base=encounterState('ridge',null,[],15),after=encounterState('ridge',null,[job],15);
  const expected=unitActions(after,id).filter(a=>!unitActions(base,id).includes(a));
  const actual=actionUnlocks('ridge',null,[],[job],15);
  assert.deepEqual(actual.map(a=>a.id),expected,job);
  for(const a of actual){
   const spec=actionSpec(after,id,a.id);
   assert.equal(a.cost,spec.cost,job);
   assert.equal(a.range,spec.range,job);
   assert.equal(a.description,spec.description,job);
  }
 }
 assert.deepEqual(actionUnlocks('ridge',null,[],['disruptor'],15).map(a=>a.id),['bog','pinning']);
 assert.deepEqual(actionUnlocks('ridge',null,['sentineljob'],['sentineljob','stance'],15),[]);
});

test('Reward cards report acquired actions relative to the existing build',()=>{
 let offers=0;
 for(let seed=1;seed<=24;seed++){
  const r=newExpedition(seed,null,36);r.battle.outcome='victory';assert.ok(settleBattle(r));
  for(const id of rewardOptions(r).filter(id=>MODIFIERS[id])){
   const data=rewardCardData(r,id);
   assert.deepEqual(data.unlocks,actionUnlocks(r.node,r.hp,r.modifiers,[...r.modifiers,id],r.layoutVersion));
   offers++;
  }
 }
 assert.ok(offers>0);
 // Explicitly verify an acquired multi-action Job even if the first reward pool has none.
 const job=actionUnlocks('ridge',null,[],['geomagus'],15);
 assert.deepEqual(job.map(a=>a.id),['pebble','terraform']);
});

test('Loadout works on every expanded encounter and distinguishes acquired actions',()=>{
 const run=newExpedition(1,'lancer',36);
 run.status='route';
 for(const node of V15_ENCOUNTER_IDS){
  run.node=node;
  const data=loadoutDetails(run,'v');
  assert.ok(data.actions.some(a=>a.id==='lunge'&&a.acquired),node);
  assert.ok(data.actions.some(a=>a.id==='strike'&&!a.acquired),node);
 }
 run.status='battle';run.battle.units.find(u=>u.id==='v').hp=3;
 const current=loadoutDetails(run,'v');
 assert.equal(current.hero.hp,3);
 assert.ok(current.actions.some(a=>a.id==='lunge'&&a.acquired));
});
