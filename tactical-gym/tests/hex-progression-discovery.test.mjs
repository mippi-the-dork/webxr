import test from 'node:test';
import assert from 'node:assert/strict';
import {actionUnlocks,loadoutDetails,actionChanges,setProgress} from '../hex-progression.mjs';
import {campCardData} from '../hex-camp-presentation.mjs';
import {rewardCardData} from '../hex-reward-presentation.mjs';
import {encounterState,V15_ENCOUNTER_IDS} from '../hex-encounters.mjs';
import {newExpedition,JOBS,rewardOptions,settleBattle,campOptions,campPreview,chooseCamp} from '../hex-expedition.mjs';
import {MODIFIERS,unitActions,actionSpec,CLASSES,unit} from '../hex-combat.mjs';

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

test('Action comparison preserves overlapping grants and reports lost actions using their original rules',()=>{
 const overlap=actionChanges('ridge',null,['sentineljob','stance'],['stance'],15);
 assert.ok(!overlap.lost.some(a=>a.id==='guard'));
 const removed=actionChanges('ridge',null,['sentineljob','stance'],[],15);
 assert.ok(removed.lost.some(a=>a.id==='guard'));
 const changed=actionChanges('ridge',null,['disruptor'],['geomagus'],15);
 assert.deepEqual(changed.lost.map(a=>a.id),['bog','pinning']);
 assert.deepEqual(changed.gained.map(a=>a.id),['pebble','terraform']);
 const previous=encounterState('ridge',null,['disruptor'],15);
 for(const a of changed.lost){
  const spec=actionSpec(previous,'r',a.id);
  assert.equal(a.cost,spec.cost);
  assert.equal(a.range,spec.range);
  assert.equal(a.description,spec.description);
 }
});

test('Camp action and set comparisons reflect real transactions without mutating the run',()=>{
 const kinds=new Set(),builds=[
  ['breachstone','sapperboltstone','ridgeweavestone'],
  ['breachstone','sapperboltstone','ridgeweavestone','ironstep','march','bloodedge','lancer'],
  ['ability-hook','ironstep','march']
 ];
 let gained=0,lost=0,brokenSets=0,forgeLoss=0,offers=0;
 for(const modifiers of builds)for(let seed=1;seed<=8;seed++)for(const stage of [4,6,8,10]){
  const r=newExpedition(seed,null,36);
  Object.assign(r,{status:'route',stage,hp:{v:8,r:6,g:7},salvage:20,modifiers:[...modifiers]});
  const snapshot=structuredClone(r);
  for(const option of campOptions(r)){
   const data=campCardData(r,option.id),next=campPreview(r,option.id);
   assert.ok(data&&next,option.id);
   assert.deepEqual(r,snapshot,'Preview is pure');
   const a=encounterState(r.node,r.hp,r.modifiers,r.layoutVersion),b=encounterState(r.node,r.hp,next.modifiers,r.layoutVersion);
   const expected=(from,to)=>['v','r','g'].flatMap(id=>unitActions(to,id).filter(action=>!unitActions(from,id).includes(action)).map(action=>({id:action,hero:CLASSES[unit(to,id).kind].name})));
   for(const [key,from,to] of [['gained',a,b],['lost',b,a]]){
    assert.deepEqual(data.actions[key].map(({id,hero})=>({id,hero})),expected(from,to),option.id);
   }
   assert.deepEqual(data.sets,setProgress(r.modifiers,next.modifiers));
   const committed=structuredClone(r);
   assert.ok(chooseCamp(committed,option.id));
   assert.deepEqual(committed.modifiers,next.modifiers);
   assert.deepEqual(committed.hp,next.hp);
   assert.equal(committed.salvage,next.salvage);
   kinds.add(data.kind);gained+=data.actions.gained.length;lost+=data.actions.lost.length;
   brokenSets+=data.sets.filter(s=>s.before===s.total).length;
   if(data.kind==='forge')forgeLoss+=data.actions.lost.length;
   offers++;
  }
 }
 for(const kind of ['rest','study','train','shrine','purify','buy','medic','swap','forge','vault','leave'])assert.ok(kinds.has(kind),kind);
 assert.ok(gained>0&&lost>0&&brokenSets>0&&forgeLoss>0&&offers>100);
});
