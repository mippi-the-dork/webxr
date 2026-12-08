import {newExpedition,settleBattle,chooseReward,rewardOptions,routeOptions,enterNode,validExpedition,healthTotal} from '../expedition.mjs';
import {act,endRound} from '../sim.mjs';
import {runStrategy} from './strategy-audit.mjs';
import {runMission} from './objective-audit.mjs';
export const OPENING_ROUTE=[['g','raise',29],['r','shoot',32],['r','shoot',32],['g','lower',17],['v','strike',16],['v','shove',16],['end'],['v','move',7],['v','strike',8],['r','reposition',9],['r','shoot',8]];
export function runExpedition(seed,policy,authored=false,catalog=2){
 const r=newExpedition(seed,catalog),trace=[];
 while(r.status==='battle'){
  const result=authored&&r.stage===0?(()=>{for(const [id,a,p] of OPENING_ROUTE){if(!(id==='end'?endRound(r.battle):act(r.battle,id,a,p).ok))throw Error('Opening route invalid');}return {trace:OPENING_ROUTE};})():r.battle.objective?runMission(r.node,'objective-aware',seed+r.stage,r.battle):runStrategy('main','systemic',seed+r.stage,r.battle);
  trace.push({node:r.node,trace:result.trace});
  if(!settleBattle(r))return {status:'timeout',stage:r.stage,trace};
  if(!validExpedition(r))throw Error('Invalid run after settlement');
  if(r.status!=='reward')break;
  const options=rewardOptions(r),reward=policy==='recover'?'recover':options.find(x=>x!=='recover'&&x!=='skip')??'recover';
  chooseReward(r,reward);if(!validExpedition(r))throw Error('Invalid run after reward');
  const routes=routeOptions(r),node=policy==='recover'?routes[0]:routes.at(-1);
  trace.push({reward,node});
  enterNode(r,node);if(!validExpedition(r))throw Error('Invalid run after entry');
 }
 return {status:r.status,stage:r.stage,remainingHP:healthTotal(r),history:r.history,rewards:r.rewards,trace};
}
export function audit(n=12,authored=false){
 return ['recover','draft'].map(policy=>{
  const runs=Array.from({length:n},(_,i)=>runExpedition(i+1,policy,authored));
  return {policy,runs:n,won:runs.filter(r=>r.status==='victory').length,lost:runs.filter(r=>r.status==='defeat').length,timeout:runs.filter(r=>r.status==='timeout').length,reachedElite:runs.filter(r=>r.stage===2).length};
 });
}
if(process.argv[1]?.endsWith('expedition-audit.mjs')){console.log('Greedy opening');console.table(audit());console.log('Authored opening (26 HP)');console.table(audit(12,true));}
