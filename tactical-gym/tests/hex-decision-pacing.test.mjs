import test from 'node:test';
import assert from 'node:assert/strict';
import {newExpedition,settleBattle,rewardOptions,rewardPreview,chooseReward,campOptions,campPreview,chooseCamp,routeOptions,enterNode,validExpedition} from '../hex-expedition.mjs';
import {MODIFIERS} from '../hex-combat.mjs';
const paid=id=>/^(buy|medic)-/.test(id);
const hpSum=hp=>Object.values(hp).reduce((a,b)=>a+b,0);
const average=(rows,key)=>Math.round(rows.reduce((n,r)=>n+r[key],0)/rows.length*100)/100;
function sample(length,seed,policy){
 const r=newExpedition(seed,null,length),m={length,seed,policy,reward:0,rewardOffers:0,rewardNoChoice:0,redundantRecovery:0,terminalReward:0,route:0,routeOffers:0,forcedRoute:0,camp:0,campOffers:0,leaveOnly:0,paid:0,paidOffers:0,maxSequence:0,threePlus:0,meaningful:0};
 for(let i=0;i<length;i++){
  // Synthetic attrition, not a combat policy or an estimate of real player damage.
  if(policy==='attrition')for(const [j,u] of r.battle.units.filter(u=>u.team==='player'&&u.hp>0).entries())u.hp=Math.max(1,u.hp-((seed+i+j)%5));
  r.battle.outcome='victory';assert.ok(settleBattle(r));
  let sequence=1;const rewards=rewardOptions(r);m.reward++;m.rewardOffers+=rewards.length;
  const recoveryUseful=rewards.includes('recover')&&hpSum(rewardPreview(r,'recover'))>hpSum(rewardPreview(r,'skip'));
  if(rewards.includes('recover')&&!recoveryUseful)m.redundantRecovery++;
  const stones=rewards.filter(id=>MODIFIERS[id]);if(!stones.length&&!recoveryUseful)m.rewardNoChoice++;
  else if(i<length-1)m.meaningful++;
  if(i===length-1)m.terminalReward++;
  assert.ok(chooseReward(r,recoveryUseful&&policy==='attrition'?'recover':stones[(seed+i)%stones.length]??'skip'));
  if(i===length-1){m.maxSequence=Math.max(m.maxSequence,sequence);break;}
  let offers=campOptions(r);
  if(offers.length){
   m.camp++;sequence++;m.campOffers+=offers.length;
   const purchases=offers.filter(o=>paid(o.id));m.paidOffers+=purchases.length;
   if(offers.every(o=>o.id==='leave'))m.leaveOnly++;else m.meaningful++;
   if(policy==='attrition'&&purchases.length){
    assert.ok(campPreview(r,purchases[0].id));assert.ok(chooseCamp(r,purchases[0].id));m.paid++;sequence++;offers=campOptions(r);
   }
   const activity=offers.find(o=>o.id.startsWith('rest-'))??offers.find(o=>o.id.startsWith('study-'));
   assert.ok(chooseCamp(r,activity?.id??'leave'));
  }
  const routes=routeOptions(r);assert.ok(routes.length);m.route++;m.routeOffers+=routes.length;sequence++;
  if(routes.length===1)m.forcedRoute++;else m.meaningful++;
  m.maxSequence=Math.max(m.maxSequence,sequence);if(sequence>=3)m.threePlus++;
  assert.ok(enterNode(r,routes[(seed+i)%routes.length]));assert.ok(validExpedition(r));
 }
 assert.equal(r.status,'victory');assert.equal(m.reward,length);assert.equal(m.route,length-1);
 assert.equal(m.camp,length===12?0:length*3/4);assert.ok(m.maxSequence<=4);
 return {...m,total:m.reward+m.route+m.camp+m.paid};
}
test('S05-E4A strategic decision frequency baseline across expedition lengths and attrition profiles',()=>{
 const rows=[];for(const length of [12,24,36])for(const policy of ['full-health','attrition'])for(const seed of [7,17,43,79])rows.push(sample(length,seed,policy));
 const metrics=['reward','rewardOffers','rewardNoChoice','redundantRecovery','terminalReward','route','routeOffers','forcedRoute','camp','campOffers','leaveOnly','paid','paidOffers','maxSequence','threePlus','meaningful','total'];
 const grouped=[];for(const length of [12,24,36])for(const policy of ['full-health','attrition']){
  const group=rows.filter(r=>r.length===length&&r.policy===policy);grouped.push({length,policy,...Object.fromEntries(metrics.map(k=>[k,average(group,k)]))});
 }
 console.log('S05_E4A '+JSON.stringify(grouped));
});
