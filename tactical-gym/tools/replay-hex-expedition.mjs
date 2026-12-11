// Audits use real combat, reward and route contracts. Policies are test heuristics, not game balance.
import {newExpedition,settleBattle,chooseReward,rewardOptions,routeOptions,enterNode,validExpedition,JOBS,campOptions,chooseCamp,campPreview} from '../hex-expedition.mjs';
import {plan,replay,combatKey} from '../hex-planner.mjs';
import {CLASSES,MODIFIERS} from '../hex-combat.mjs';
export const POLICIES=['recover','adaptive','build','variety'];
const total=hp=>hp.v+hp.r+hp.g;
export function chooseAuditReward(run,policy){
 const offers=rewardOptions(run),upgrades=offers.filter(x=>x!=='recover'&&x!=='skip');
 const living=upgrades.filter(x=>run.hp[MODIFIERS[x]?.unit]>0);
 const ordered=[...living].sort((a,b)=>Number(!!MODIFIERS[b].job)-Number(!!MODIFIERS[a].job));
 if(policy==='recover'||!ordered.length||(policy==='adaptive'&&(total(run.hp)<20||Object.values(run.hp).some(h=>h===0)))||(policy==='variety'&&total(run.hp)<15))return offers.includes('recover')?'recover':offers[0];
 return ordered[policy==='variety'?((run.seed+run.stage)%ordered.length):0];
}
export function chooseAuditRoute(run,policy){
 const routes=routeOptions(run);
 if(policy==='recover')return routes.includes('survive')?'survive':routes[0];
 if(routes.includes('survive')){
  const preferred=policy==='build'?['capture','escort','defend','survive']:policy==='adaptive'?['escort','capture','defend','survive']:['defend','capture','escort','survive'];
  const unused=preferred.filter(id=>routes.includes(id)&&!run.history.some(h=>h.node===id));
  return unused[0]??preferred.find(id=>routes.includes(id));
 }
 return routes[policy==='variety'?(run.seed+run.stage)%routes.length:0];
}
export function attempt(seed=1,options={width:10,maxNodes:18000,maxDepth:64},policy='recover'){
 if(!POLICIES.includes(policy))throw Error('Unknown audit policy');
 const startingJob=policy==='build'?JOBS[(seed>>>0)%JOBS.length]??null:null;
 const run=newExpedition(seed,startingJob),trace=[];
 const finish=status=>({status,seed,policy,startingJob,trace,history:run.history,rewards:run.rewards,modifiers:run.modifiers,finalHP:run.hp});
 while(run.status==='battle'){
  const entryHP={...run.hp},result=plan(run.battle,{...options,policy:policy==='recover'?'baseline':'preserve'}),final=replay(run.battle,result.steps);
  const entry={node:run.node,stage:run.stage,entryHP,result,finalKey:combatKey(final)};trace.push(entry);
  if(final.outcome!=='victory')return finish('not-completed');
  run.battle=final;if(!settleBattle(run))throw Error('Settlement failed');
  entry.offers=rewardOptions(run);const reward=chooseAuditReward(run,policy);
  if(!chooseReward(run,reward))throw Error('Reward rejected');entry.reward=reward;entry.afterRewardHP={...run.hp};
  if(!validExpedition(run))throw Error('Invalid expedition after reward');
  if(run.status==='victory')return finish('victory');
  const camp=campOptions(run);if(camp.length){const choice=camp.find(x=>x.id.startsWith('rescue-'))??camp.filter(x=>x.id.startsWith('rest-')).sort((a,b)=>total(campPreview(run,b.id).hp)-total(campPreview(run,a.id).hp))[0]??camp.find(x=>x.id.startsWith('study-'))??camp.at(-1);if(!chooseCamp(run,choice.id))throw Error('Camp rejected');entry.camp=choice.id;entry.afterCampHP={...run.hp};}const next=chooseAuditRoute(run,policy);
  if(!enterNode(run,next))throw Error('Route rejected');entry.next=next;
 }
 return finish('not-completed');
}
if(process.argv[1]?.endsWith('replay-hex-expedition.mjs'))console.log(JSON.stringify(attempt(Number(process.argv[2]??1),{width:10,maxNodes:Number(process.argv[3]??18000),maxDepth:64},process.argv[4]??'recover')));
