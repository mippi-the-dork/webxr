// Reward-economy probe, not simulated combat: assume all battles won and full squad alive.
// Use real seeded reward/route selection; never alter production catalog or save validation.
import {newExpedition,rewardOptions,chooseReward,routeOptions,enterNode,expeditionLength,JOB_STONES,rarityOf} from '../expedition.mjs';
import {MODIFIERS} from '../sim.mjs';
import {rewardContext} from '../presentation.mjs';
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export function rewardStudy(seed,policy='random',startingJob=null){
 const r=newExpedition(seed,12,startingJob),random=rng(seed^0x9e3779b9),rows=[];
 while(r.stage<expeditionLength(r)){
  // Synthetic reward checkpoint: health and history intentionally not a valid campaign replay.
  r.status='reward';
  const options=rewardOptions(r).filter(id=>MODIFIERS[id]);
  const entries=options.map(id=>({id,hero:MODIFIERS[id].unit,rarity:rarityOf(id),shared:rewardContext(id,r.modifiers).fullyShared,synergy:rewardContext(id,r.modifiers).synergy.length,job:!!MODIFIERS[id].job}));
  const usable=entries.filter(x=>!x.shared);
  const candidates=policy==='avoid-shared'?usable:policy==='synergy'?usable.filter(x=>x.synergy>0):entries;
  const pool=candidates.length?candidates:usable.length?usable:entries;
  const choice=pool.length?pool[Math.floor(random()*pool.length)].id:'skip';
  rows.push({stage:r.stage,node:r.node,owned:[...r.modifiers],entries,choice});
  if(!chooseReward(r,choice))throw Error('Illegal reward');
  if(r.status==='victory')break;
  const routes=routeOptions(r);const node=routes[Math.floor(random()*routes.length)];
  if(!enterNode(r,node))throw Error('Illegal route');
  r.history.push({node}); // only route history used by selector
 }
 return {seed,policy,startingJob,rows,build:[...r.modifiers]};
}
export function summarize(runs){
 const stages={},byUpgrade={},totals={offers:0,slots:0,shared:0,sharedOnly:0,chosenShared:0,synergySlots:0,distinctHeroTotal:0,finalOffers:0};
 for(const r of runs)for(const row of r.rows){
  const t=stages[row.stage]??={offers:0,slots:0,shared:0,synergySlots:0};
  const shared=row.entries.filter(e=>e.shared).length,synergy=row.entries.filter(e=>e.synergy>0).length;
  totals.offers++;totals.slots+=row.entries.length;totals.shared+=shared;totals.sharedOnly+=row.entries.length>0&&shared===row.entries.length;totals.chosenShared+=row.entries.some(e=>e.id===row.choice&&e.shared);totals.synergySlots+=synergy;totals.distinctHeroTotal+=new Set(row.entries.map(e=>e.hero)).size;totals.finalOffers+=row.stage===11;
  t.offers++;t.slots+=row.entries.length;t.shared+=shared;t.synergySlots+=synergy;
  for(const e of row.entries){const a=byUpgrade[e.id]??={offered:0,shared:0,chosen:0};a.offered++;a.shared+=e.shared;a.chosen+=e.id===row.choice;}
 }
 return {runs:runs.length,totals,stages,byUpgrade};
}
if(process.argv[1]?.endsWith('reward-pool-audit.mjs')){
 const count=Number(process.argv[2]??128);
 for(const policy of ['random','avoid-shared','synergy'])for(const startingJob of [null,...JOB_STONES]){
 const runs=Array.from({length:count},(_,i)=>rewardStudy(i+1,policy,startingJob));
 console.log('RESULT '+JSON.stringify({policy,startingJob,...summarize(runs)}));
 }
}
