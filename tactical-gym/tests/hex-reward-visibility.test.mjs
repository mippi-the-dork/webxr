import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,settleBattle,chooseReward,enterNode,campOptions,chooseCamp,routeOptions,rewardOptions,rewardPreview,validExpedition,expeditionCheckpoint} from '../hex-expedition.mjs';
import {visibleRewardOptions,rewardCardData} from '../hex-reward-presentation.mjs';
test('E4C contextual recovery visibility preserves seeded rewards and all meaningful health alternatives',()=>{
 const seen=new Set();
 for(const length of [12,24,36])for(const profile of ['full','damaged','fallen']){
  const r=newExpedition(17,null,length);
  for(let i=0;i<length;i++){
   if(profile!=='full'){
    const u=r.battle.units.find(u=>u.id==='v');u.hp=Math.max(1,u.hp-7);
    if(profile==='fallen')r.battle.units.find(u=>u.id==='r').hp=0;
   }
   r.battle.outcome='victory';assert.ok(settleBattle(r));
   const before=JSON.stringify(expeditionCheckpoint(r)),offers=rewardOptions(r),visible=visibleRewardOptions(r);
   const base=rewardPreview(r,'skip'),heal=rewardPreview(r,'recover');
   const different=heal&&base&&Object.keys(base).some(id=>heal[id]!==base[id]);
   assert.deepEqual(visible,offers.filter(id=>id!=='recover'||different));
   assert.equal(JSON.stringify(expeditionCheckpoint(r)),before);
   assert.deepEqual(rewardOptions(r),offers);
   assert.ok(visible.includes('skip'));assert.ok(visible.every(id=>rewardCardData(r,id)));
   if(offers.includes('recover'))seen.add(length+':'+(i===length-1?'final':i%4===3?'boss':'ordinary')+':'+(different?'useful':'redundant'));
   if(profile==='full')assert.ok(!visible.includes('recover'));
   if(length>=24&&i%4===3&&i!==length-1)assert.ok(!visible.includes('recover'));
   assert.ok(chooseReward(r,'skip'));assert.ok(validExpedition(r));
   if(i===length-1)break;
   if(campOptions(r).length){const rescue=campOptions(r).find(o=>o.id==='rescue-r');assert.ok(chooseCamp(r,rescue?.id??'leave'));}
   assert.ok(enterNode(r,routeOptions(r)[0]));
  }
 }
 for(const length of [12,24,36]){
  assert.ok(seen.has(length+':ordinary:useful'));assert.ok(seen.has(length+':ordinary:redundant'));
  assert.ok(seen.has(length+':final:redundant'));
 }
 console.log('E4C_RECOVERY '+JSON.stringify([...seen].sort()));
});
