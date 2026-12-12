import test from 'node:test';import assert from 'node:assert/strict';import {buildAwareOffers,eligibleBuildReward,setAffinity} from '../hex-build-rewards.mjs';import {newExpedition,rewardOptions,chooseReward,settleBattle} from '../hex-expedition.mjs';
test('set-aware offer replaces at most one same-hero slot and respects rarity',()=>{const r=newExpedition(17,'lancer',36);r.status='reward';r.stage=5;r.modifiers=['lancer','longlance'];const offers=['recover','edge','sight','reach','skip'];const result=buildAwareOffers(r,offers);assert.equal(result.length,offers.length);assert.equal(result[1],eligibleBuildReward(r,'piercinglance')?'piercinglance':'edge');r.stage=7;const next=buildAwareOffers(r,offers);assert.equal(next[1],'piercinglance');assert.equal(next[2],'sight');assert.equal(next[3],'reach');assert.equal(setAffinity('piercinglance',r.modifiers),100);delete r.buildRewards;assert.deepEqual(buildAwareOffers(r,offers),offers);});
test('new classic reward contract accepts its own offers and settles once',()=>{const r=newExpedition(17,'lancer',12);r.battle.outcome='victory';assert.ok(settleBattle(r));const offer=rewardOptions(r).find(id=>id!=='recover'&&id!=='skip');assert.ok(chooseReward(r,offer));assert.ok(r.modifiers.includes(offer));assert.equal(r.rewards.length,1);assert.equal(chooseReward(r,offer),false);});

import {MODIFIERS,STONE_SETS,activeStoneSets} from '../hex-combat.mjs';
import {campOptions,chooseCamp,routeOptions,enterNode} from '../hex-expedition.mjs';
// Synthetic victory paths isolate reward accessibility from combat skill.
function studyBuild(seed,length,target,aware){
 const set=STONE_SETS[target],job=set.requires.find(id=>MODIFIERS[id]?.job)??null;
 const r=newExpedition(seed,job,length);if(!aware)delete r.buildRewards;
 const seen=new Set(),first={},selected=[],missing=()=>set.requires.filter(id=>!r.modifiers.includes(id));let completion=0;
 for(let i=0;i<length;i++){
  r.battle.outcome='victory';assert.ok(settleBattle(r));
  const offers=rewardOptions(r);assert.deepEqual(offers,rewardOptions(r));assert.equal(new Set(offers).size,offers.length);
  for(const id of offers){seen.add(id);first[id]??=i+1;}
  const priority=offers.find(id=>missing().includes(id))??offers.find(id=>missing().some(k=>MODIFIERS[k]?.requires===id))??offers.find(id=>MODIFIERS[id]&&!MODIFIERS[id].curse&&setAffinity(id,r.modifiers)>0)??offers.find(id=>MODIFIERS[id]&&!MODIFIERS[id].curse)??'skip';
  assert.ok(chooseReward(r,priority));selected.push(priority);
  if(!completion&&activeStoneSets(r.modifiers).includes(target))completion=i+1;
  if(r.status==='victory')break;
  const camps=campOptions(r);if(camps.length)assert.ok(chooseCamp(r,'leave'));
  const routes=routeOptions(r);assert.ok(routes.length);assert.ok(enterNode(r,routes[(seed+i)%routes.length]));
 }
 return {target,seed,length,aware,completion,missing:missing(),offered:set.requires.filter(id=>seen.has(id)),first:Object.fromEntries(set.requires.filter(id=>first[id]).map(id=>[id,first[id]])),selected:selected.filter(id=>set.requires.includes(id))};
}
test('matched set pursuit measures accessibility across expedition lengths',()=>{
 const rows=[];
 for(const target of Object.keys(STONE_SETS))for(const length of [12,24,36])for(const seed of [1,43,211])for(const aware of [false,true])rows.push(studyBuild(seed,length,target,aware));
 assert.equal(rows.length,21*3*3*2);
 // Keep each log line below runner truncation limits; preserve the full comparison.
 for(const target of Object.keys(STONE_SETS)){
  const sample=rows.filter(r=>r.target===target);
  const groups=[];
  for(const length of [12,24,36])for(const aware of [false,true]){
   const group=sample.filter(r=>r.length===length&&r.aware===aware),wins=group.filter(r=>r.completion),missing={};
   for(const row of group)for(const id of row.missing)missing[id]=(missing[id]??0)+1;
   groups.push({length,aware,n:group.length,completed:wins.length,completionStages:wins.map(r=>r.completion),remainingBattles:wins.map(r=>length-r.completion),missing});
  }
  console.log('HEX134_SET '+JSON.stringify({target,groups}));
 }
 for(const length of [12,24,36])for(const aware of [false,true]){
  const group=rows.filter(r=>r.length===length&&r.aware===aware),wins=group.filter(r=>r.completion);
  console.log('HEX134_TOTAL '+JSON.stringify({length,aware,n:group.length,completed:wins.length,usable:wins.filter(r=>r.completion<length).length,remaining:wins.reduce((n,r)=>n+length-r.completion,0)}));
 }
});
