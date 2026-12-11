// Route/reward pacing contract probe; synthetic wins are NOT combat victories or difficulty evidence.
import {newExpedition,settleBattle,rewardOptions,chooseReward,campOptions,chooseCamp,routeOptions,enterNode,objectiveEligible,validExpedition} from '../hex-expedition.mjs';
import {setAffinity} from '../hex-build-rewards.mjs';
import {MODIFIERS,activeStoneSets,unit} from '../hex-combat.mjs';
import {encounterIdentity} from '../hex-encounter-identity.mjs';
export function pacingProbe(length,seed,policy='build',buildAware=true){
 const r=newExpedition(seed,null,length),rows=[];if(!buildAware)delete r.buildRewards;
 while(r.status==='battle'){
  const entry=encounterIdentity(r.battle),entryHP={...r.hp};
  // Model fixed attrition only, without claiming a legitimate combat solution.
  for(const id of ['v','r','g']){const u=unit(r.battle,id);u.hp=Math.max(1,u.hp-(policy==='recover'?4:2));}
  r.battle.outcome='victory';if(!settleBattle(r))throw Error('settlement');
  const offers=rewardOptions(r),stones=offers.filter(id=>MODIFIERS[id]),advanced=stones.filter(id=>['epic','legendary'].includes(MODIFIERS[id].rarity));
  const synergy=policy==='specialize'?[...stones].sort((a,b)=>setAffinity(b,r.modifiers)-setAffinity(a,r.modifiers)).find(id=>setAffinity(id,r.modifiers)>0):null;
  const pick=policy==='recover'?'recover':synergy??stones.find(id=>MODIFIERS[id].job)??advanced[0]??stones[0]??'recover';
  if(!chooseReward(r,pick))throw Error('reward');
  const row={stage:r.stage,node:r.node,objective:entry.kind,enemyHP:entry.enemyHP,entryHP,postRewardHP:{...r.hp},offers,pick,stones:r.modifiers.length,sets:activeStoneSets(r.modifiers),salvage:r.salvage};
  rows.push(row);if(!validExpedition(r))throw Error('invalid checkpoint');if(r.status==='victory')break;
  const camp=campOptions(r);if(camp.length){const choice=policy==='recover'?camp.find(x=>x.id.startsWith('rest-'))??camp.at(-1):camp.find(x=>x.id.startsWith('study-'))??camp.at(-1);if(!chooseCamp(r,choice.id))throw Error('camp');row.camp=choice.id;}
  const routes=routeOptions(r);if(!routes.length||!routes.every(id=>objectiveEligible(id,r.hp)))throw Error('route eligibility');row.routes=routes;
  if(!enterNode(r,routes[(seed+r.stage)%routes.length]))throw Error('route');
 }
 return {length,seed,policy,buildAware,rows,finalStones:r.modifiers.length,sets:activeStoneSets(r.modifiers),finalHP:r.hp};
}
if(process.argv[1]?.endsWith('audit-hex-pacing.mjs'))console.log(JSON.stringify([12,24,36].flatMap(length=>[1,17,73,101].flatMap(seed=>['recover','build','specialize'].flatMap(policy=>[false,true].map(enabled=>pacingProbe(length,seed,policy,enabled))))),null,2));
