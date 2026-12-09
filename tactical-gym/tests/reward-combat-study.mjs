// Research-only matched combat runs. Catalog 12 rules, real casualties and recovery.
// Experimental reward histories are intentionally not production-save-compatible.
import {newExpedition,settleBattle,rewardOptions,chooseReward,recoveryPreview,routeOptions,enterNode,validExpedition} from '../expedition.mjs';
import {MODIFIERS,copy} from '../sim.mjs';
import {rewardContext} from '../presentation.mjs';
import {fight} from './campaign-audit.mjs';
import {replacementOffers} from './reward-selector-experiment.mjs';
import {specializationOffers} from './specialization-experiment.mjs';
import {replayTrace} from './encounter-variants.mjs';
const hash=(name,seed)=>[...name].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,seed>>>0);
export function combatTrajectory(seed,selector='control',opts={}){
 if(selector==='replacement'&&(opts.catalog??12)!==12)throw Error('Research replacement requires catalog 12');
 if(selector==='epic'&&opts.catalog!==13)throw Error('Epic experiment requires catalog 13');
 const r=newExpedition(seed,opts.catalog??12,opts.job??null),battles=[],choices=[];
 const finish=status=>({seed,selector,catalog:r.catalog,job:opts.job??null,status,stage:r.stage,battles,choices,build:r.modifiers,reason:r.reason});
 while(r.status==='battle'){
  const before=copy(r.battle);
  const result=fight(r.battle,{seed:seed+r.stage*101,width:opts.width??8,rounds:opts.rounds??24,policy:'progress'});
  const replay=replayTrace(before,result.trace);
  if((replay.outcome??'timeout')!==result.outcome||replay.hp!==result.hp||replay.round!==result.round)throw Error('Replay mismatch');
  battles.push({node:r.node,stage:r.stage,modifiers:[...r.modifiers],...result,replayVerified:true});
  if(!settleBattle(r))return finish('timeout');
  if(selector==='control'&&!validExpedition(r))throw Error('Invalid control checkpoint');
  if(r.status!=='reward')break;
  const offers=selector==='replacement'?replacementOffers(r):selector==='epic'?specializationOffers(r,'epic'):rewardOptions(r);
  const upgrades=offers.filter(id=>MODIFIERS[id]);
  const useful=upgrades.filter(id=>!rewardContext(id,r.modifiers).fullyShared);
  const hpTotal=hp=>Object.values(hp).reduce((a,b)=>a+b,0);
  const recoveryGain=hpTotal(recoveryPreview(r,'recover'))-hpTotal(recoveryPreview(r,'skip'));
  const choice=recoveryGain>=5&&result.hp<17?'recover':(opts.specialize?useful.find(id=>MODIFIERS[id].requires):null)??useful.find(id=>MODIFIERS[id].job)??useful[0]??'skip';
  if(!offers.includes(choice))throw Error('Choice not offered');
  const shared=upgrades.filter(id=>rewardContext(id,r.modifiers).fullyShared);
  choices.push({stage:r.stage,node:r.node,hp:{...r.hp},offers,shared,choice,recoveryGain});
  if(selector==='control'){if(!chooseReward(r,choice)||!validExpedition(r))throw Error('Invalid control reward');}
  else{r.hp=recoveryPreview(r,choice);if(MODIFIERS[choice])r.modifiers.push(choice);r.rewards.push(choice);r.status=r.stage===11?'victory':'route';}
  if(r.status==='victory')break;
  const routes=routeOptions(r).sort((a,b)=>hash(a,seed+r.stage)-hash(b,seed+r.stage));
  if(!routes.length||!enterNode(r,routes[0]))throw Error('Invalid route');
  if(selector==='control'&&!validExpedition(r))throw Error('Invalid control route');
 }
 return finish(r.status);
}
if(process.argv[1]?.endsWith('reward-combat-study.mjs')){
 const seed=Number(process.argv[2]??1),job=process.argv[3]==='none'?null:process.argv[3]??null,width=Number(process.argv[4]??8);
 for(const selector of ['control','replacement'])console.log('RESULT '+JSON.stringify(combatTrajectory(seed,selector,{job,width})));
}
