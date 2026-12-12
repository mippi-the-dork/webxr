// Hex-120: replay-verified expedition combat sample, not a human difficulty estimate.
import {newExpedition,routeOptions,routePreview,enterNode,settleBattle,rewardOptions,chooseReward,campOptions,chooseCamp} from '../hex-expedition.mjs';
import {plan,replay} from '../hex-planner.mjs';
import {MODIFIERS} from '../hex-combat.mjs';
import {fileURLToPath} from 'node:url';
const hp=s=>s.units.filter(u=>u.team==='player').reduce((n,u)=>n+u.hp,0);
export function study(seed,length,policy,budget={width:6,maxDepth:40,maxNodes:5000,policy:'baseline'}){
 const r=newExpedition(seed,null,length),rows=[];
 for(let i=0;i<length;i++){
  const initial=r.battle,before=hp(initial),result=plan(initial,budget),final=replay(initial,result.steps);
  if(final.outcome!==result.outcome||final.round!==result.round||final.units.some(u=>u.hp!==result.hp[u.id]))throw Error('Replay mismatch');
  const row={stage:i+1,node:r.node,condition:initial.condition??null,objective:initial.objective?.kind??'elimination',before,after:hp(final),fallen:final.units.filter(u=>u.team==='player'&&u.hp===0).length,stones:r.modifiers.length,round:final.round,nodes:result.nodes,outcome:final.outcome??'not-found',steps:result.steps};
  rows.push(row);
  if(final.outcome!=='victory')break;
  r.battle=final;if(!settleBattle(r))throw Error('Settlement failed');
  const offers=rewardOptions(r),stones=offers.filter(id=>Object.hasOwn(MODIFIERS,id));
  const recovery=offers.includes('recover')&&hp(final)<15;
  const choice=recovery?'recover':policy==='build'&&stones.length?stones[(seed+i)%stones.length]:'skip';
  if(!chooseReward(r,choice))throw Error('Reward failed');row.reward=choice;row.recoveredHP=Object.values(r.hp).reduce((a,b)=>a+b,0);
  if(r.status==='victory')break;
  const camps=campOptions(r);
  if(camps.length){const choice=camps.find(x=>x.id.startsWith('rescue-'))??camps.find(x=>x.id.startsWith('rest-'))??camps.find(x=>x.id==='leave');if(!choice||!chooseCamp(r,choice.id))throw Error('Camp failed');row.camp=choice.id;}
  const routes=routeOptions(r);if(!routes.length)throw Error('No route');
  const id=routes[(seed+i)%routes.length],p=routePreview(r,id);
  if(!enterNode(r,id)||JSON.stringify(p.battle)!==JSON.stringify(r.battle))throw Error('Route parity failed');
 }
 return {seed,length,policy,budget,status:r.status==='victory'?'completed':rows.at(-1).outcome,rows};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const seed=Number(process.argv[2]??1),length=Number(process.argv[3]??12);
 for(const policy of ['skip','build'])console.log(JSON.stringify(study(seed,length,policy)));
}
