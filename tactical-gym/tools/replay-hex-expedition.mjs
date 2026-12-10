// Bounded campaign attempt; never injects victories or resets health between encounters.
import {newExpedition,settleBattle,chooseReward,rewardOptions,routeOptions,enterNode,validExpedition} from '../hex-expedition.mjs';
import {plan,replay,combatKey} from '../hex-planner.mjs';
export function attempt(seed=1,options={width:10,maxNodes:18000,maxDepth:64}){
 const run=newExpedition(seed),trace=[];
 while(run.status==='battle'){
  const result=plan(run.battle,options),final=replay(run.battle,result.steps);
  const entry={node:run.node,stage:run.stage,result,finalKey:combatKey(final)};trace.push(entry);
  if(final.outcome!=='victory')return {status:'not-completed',seed,trace};
  run.battle=final;if(!settleBattle(run))throw Error('Settlement failed');
  const choices=rewardOptions(run),reward=choices.includes('recover')?'recover':choices.find(x=>x!=='skip')??choices[0];
  if(!chooseReward(run,reward))throw Error('Reward rejected');entry.reward=reward;
  if(!validExpedition(run))throw Error('Invalid expedition after reward');
  if(run.status==='victory')return {status:'victory',seed,trace,history:run.history};
  const routes=routeOptions(run),next=routes.includes('survive')?'survive':routes[0];
  if(!enterNode(run,next))throw Error('Route rejected');entry.next=next;
 }
 return {status:'not-completed',seed,trace};
}
if(process.argv[1]?.endsWith('replay-hex-expedition.mjs'))console.log(JSON.stringify(attempt(Number(process.argv[2]??1),{width:10,maxNodes:Number(process.argv[3]??18000),maxDepth:64})));
