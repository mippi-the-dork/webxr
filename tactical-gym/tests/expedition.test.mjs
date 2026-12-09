import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,validExpedition,settleBattle,chooseReward,enterNode,routeOptions,rewardOptions,checkpoint,EXPEDITION_KEY,battleFor} from '../expedition.mjs';
import {fresh,unit,key,act,reason,previewAction,actionSpec,copy,validSave,endRound,beginEnemy,enemyAction,SAVE_KEY} from '../sim.mjs';
import {OPENING_ROUTE,runExpedition} from './expedition-audit.mjs';
function replay(s,actions){for(const [id,a,p] of actions)assert.ok(id==='end'?endRound(s):act(s,id,a,p).ok,JSON.stringify([id,a,p]));}
function opening(seed=4,catalog=1){const r=newExpedition(seed,catalog);replay(r.battle,OPENING_ROUTE);assert.equal(r.battle.outcome,'victory');assert.ok(settleBattle(r));return r;}
const roundTrip=r=>JSON.parse(JSON.stringify(checkpoint(r)));
test('seeded new expedition and distinct checkpoint key',()=>{
 const r=newExpedition(4);assert.deepEqual(r,newExpedition(4));assert.ok(validExpedition(r));assert.notEqual(EXPEDITION_KEY,SAVE_KEY);assert.deepEqual(r.hp,{v:12,r:8,g:9});assert.equal(r.status,'battle');assert.equal(r.node,'ridge');assert.equal(settleBattle(r),false);
});
test('settlement is exactly once, persists HP and disallows rewards before victory',()=>{
 const r=newExpedition(4);assert.equal(chooseReward(r,'recover'),false);assert.equal(enterNode(r,'survive'),false);replay(r.battle,OPENING_ROUTE);assert.ok(settleBattle(r));assert.deepEqual(r.hp,{v:9,r:8,g:9});assert.equal(r.history.length,1);assert.equal(settleBattle(r),false);assert.ok(validExpedition(roundTrip(r)));
});
test('reward draft deterministic, one selection only, no repair of casualties',()=>{
 const r=opening();assert.deepEqual(rewardOptions(r),rewardOptions(roundTrip(r)));const offered=rewardOptions(r);assert.ok(offered.includes('recover'));assert.equal(chooseReward(r,'nonsense'),false);assert.ok(chooseReward(r,'recover'));assert.deepEqual(r.hp,{v:12,r:8,g:9});assert.equal(chooseReward(r,'recover'),false);assert.ok(validExpedition(roundTrip(r)));
 const s=newExpedition(8);unit(s.battle,'g').hp=0;unit(s.battle,'b').hp=0;unit(s.battle,'m').hp=0;s.battle.outcome='victory';settleBattle(s);assert.ok(!rewardOptions(s).includes('reach'));chooseReward(s,'recover');assert.equal(s.hp.g,0);assert.ok(!routeOptions(s).includes('escort'));assert.ok(enterNode(s,'survive'));assert.equal(unit(s.battle,'g').hp,0);assert.ok(validExpedition(s));
});
test('modifiers carry through battle reset and do not affect practice or enemies',()=>{
 const r=opening(4);assert.ok(rewardOptions(r).includes('sight'));assert.ok(chooseReward(r,'sight'));assert.ok(enterNode(r,'capture'));assert.deepEqual(r.battle.modifiers,['sight']);assert.equal(actionSpec(r.battle,'r','shoot').range,5);assert.equal(actionSpec(r.battle,'m','shoot').range,4);assert.equal(actionSpec(fresh(),'r','shoot').range,4);assert.ok(validExpedition(roundTrip(r)));
 const s=battleFor('ridge',{v:12,r:8,g:9},['edge','reach']);assert.equal(actionSpec(s,'g','raise').range,4);assert.equal(actionSpec(s,'g','lower').range,4);assert.equal(actionSpec(s,'v','strike').damage,4);assert.equal(actionSpec(s,'b','strike').damage,3);const p=previewAction(s,'v','strike',unit(s,'b').pos);assert.equal(p.targetDamage,2);assert.ok(act(s,'v','strike',unit(s,'b').pos).ok);assert.equal(unit(s,'b').hp,7);
 const base=fresh(),target=key(0,0);assert.equal(reason(base,'g','raise',target),'Out of range');assert.equal(reason(s,'g','raise',target),null);
});
test('save resumes during a battle and enemy phase without granting actions',()=>{
 const r=newExpedition(2);assert.ok(act(r.battle,'v','move',key(0,2)).ok);let saved=roundTrip(r);assert.equal(saved.battle.undo,null);assert.equal(unit(saved.battle,'v').ap,1);assert.ok(validExpedition(saved));
 beginEnemy(saved.battle);const restored=roundTrip(saved);while(saved.battle.phase==='enemy'&&!saved.battle.outcome)enemyAction(saved.battle);while(restored.battle.phase==='enemy'&&!restored.battle.outcome)enemyAction(restored.battle);assert.deepEqual(saved,restored);assert.ok(validExpedition(restored));
});
test('invalid route, missing history, duplicate rewards and resurrected HP rejected',()=>{
 const r=opening(4);chooseReward(r,'sight');assert.ok(!enterNode(r,'elite'));assert.ok(enterNode(r,'capture'));assert.ok(validExpedition(r));for(const edit of [x=>x.history=[],x=>x.rewards.push('sight'),x=>x.hp.v=12,x=>x.battle.modifiers=[],x=>x.node='escort']){const t=copy(r);edit(t);assert.ok(!validExpedition(t));}
});
test('defeat terminates run and no free battle retries',()=>{
 const r=newExpedition(5);while(!r.battle.outcome)endRound(r.battle);assert.equal(r.battle.outcome,'defeat');assert.ok(settleBattle(r));assert.equal(r.status,'defeat');assert.deepEqual(rewardOptions(r),[]);assert.deepEqual(routeOptions(r),[]);assert.ok(validExpedition(roundTrip(r)));
});
test('two complete expedition traces, one recovery-first and one draft-first, with reload at every boundary',()=>{
 for(const [seed,policy] of [[2,'recover'],[4,'draft']]){
  const audit=runExpedition(seed,policy,true,1);assert.equal(audit.status,'victory');
  let r=newExpedition(seed,1);
  for(const step of audit.trace){
   if(step.trace){assert.equal(r.node,step.node);replay(r.battle,step.trace);assert.ok(settleBattle(r));}
   else {assert.ok(chooseReward(r,step.reward));assert.ok(validExpedition(roundTrip(r)));assert.ok(enterNode(r,step.node));}
   r=roundTrip(r);assert.ok(validExpedition(r));
  }
  assert.equal(r.status,'victory');assert.equal(r.history.length,3);assert.equal(r.node,'elite');assert.equal(r.rewards.length,2);
 }
});
test('legacy catalog preserves existing unversioned reward and route checkpoints',()=>{
 const r=opening(4,1);delete r.catalog;assert.ok(validExpedition(r));assert.deepEqual(rewardOptions(r),['recover','sight','reach','skip']);assert.ok(chooseReward(r,'sight'));assert.ok(validExpedition(roundTrip(r)));assert.ok(enterNode(r,'capture'));assert.ok(validExpedition(roundTrip(r)));
});
test('new catalog always offers a behavior change alongside recovery, deterministically',()=>{
 const behavior=['aftershock','ricochet','fault','stance'];
 for(let seed=1;seed<=20;seed++){
  const r=opening(seed,2),options=rewardOptions(r);assert.ok(behavior.includes(options[1]));assert.equal(new Set(options).size,options.length);assert.deepEqual(options,rewardOptions(roundTrip(r)));assert.ok(chooseReward(r,options[1]));assert.ok(validExpedition(roundTrip(r)));
  assert.ok(enterNode(r,routeOptions(r)[0]));assert.deepEqual(r.battle.modifiers,[options[1]]);assert.ok(validExpedition(roundTrip(r)));
 }
});
test('modern draft victory with both modifiers preserved across reloads',()=>{
 const audit=runExpedition(4,'draft',true,2);assert.equal(audit.status,'victory');let r=newExpedition(4,2);
 for(const step of audit.trace){
  if(step.trace){replay(r.battle,step.trace);assert.ok(settleBattle(r));}
  else{assert.ok(chooseReward(r,step.reward));assert.ok(enterNode(r,step.node));}
  r=roundTrip(r);assert.ok(validExpedition(r));
 }
 assert.deepEqual(r.modifiers,['aftershock','ricochet']);assert.equal(r.status,'victory');
});
