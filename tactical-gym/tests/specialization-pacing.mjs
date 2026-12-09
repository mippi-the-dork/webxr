// Synthetic progression audit, full health and successful encounters. No combat claims.
import {newExpedition,rewardOptions,chooseReward,routeOptions,enterNode,JOB_STONES,rarityOf,eligibleUpgrade,fullyShared13} from '../expedition.mjs';
import {MODIFIERS} from '../sim.mjs';
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export function pacing(seed,job,policy='specialize'){
 const r=newExpedition(seed,13,job),random=rng(seed^0x456789ab),records=new Map();
 const record=(id,stage)=>{if(!records.has(id))records.set(id,{job:id,acquired:stage,epicEligible:0,legendaryEligible:0,epicOffered:0,legendaryOffered:0,epicAcquired:null,legendaryAcquired:null,firstEpicOffer:null,firstLegendaryOffer:null});};
 if(job)record(job,-1);
 while(r.stage<12){
  r.status='reward';const offers=rewardOptions(r).filter(id=>MODIFIERS[id]),stage=r.stage;
  // Final reward cannot change gameplay, report it separately by excluding stage 11.
  if(stage<11)for(const [id,row] of records){
   for(const rarity of ['epic','legendary']){
    const eligible=Object.keys(MODIFIERS).filter(k=>MODIFIERS[k].requires===id&&rarityOf(k)===rarity&&eligibleUpgrade(r,k)&&!fullyShared13(k,r.modifiers));
    if(eligible.length)row[rarity+'Eligible']++;
    if(eligible.some(k=>offers.includes(k))){row[rarity+'Offered']++;const field=rarity==='epic'?'firstEpicOffer':'firstLegendaryOffer';if(row[field]===null)row[field]=stage;}
   }
  }
  const preferred=offers.filter(k=>MODIFIERS[k].requires);
  const jobs=offers.filter(k=>MODIFIERS[k].job);
  const pool=policy==='specialize'?(preferred.length?preferred:jobs.length?jobs:offers):offers;
  const choice=pool.length?pool[Math.floor(random()*pool.length)]:'skip';
  if(stage<11&&MODIFIERS[choice]?.job)record(choice,stage);
  if(stage<11&&MODIFIERS[choice]?.requires){const row=records.get(MODIFIERS[choice].requires);if(row)row[rarityOf(choice)+'Acquired']=stage;}
  if(!chooseReward(r,choice))throw Error('Invalid choice');
  if(r.status==='victory')break;
  const routes=routeOptions(r);const node=routes[Math.floor(random()*routes.length)];
  if(!enterNode(r,node))throw Error('Invalid route');r.history.push({node});
 }
 return [...records.values()];
}
export function summarize(rows){
 const out={jobs:rows.length,epicEligible:0,legendaryEligible:0,epicOffered:0,legendaryOffered:0,epicAcquired:0,legendaryAcquired:0,bothAcquired:0,firstEpicDelay:0,firstLegendaryDelay:0,byJob:{}};
 for(const r of rows){const t=out.byJob[r.job]??={jobs:0,epicOffered:0,legendaryOffered:0,epicAcquired:0,legendaryAcquired:0};t.jobs++;
 for(const rarity of ['epic','legendary']){const offered=r[rarity+'Offered']>0,acquired=r[rarity+'Acquired']!==null;out[rarity+'Eligible']+=r[rarity+'Eligible']>0;out[rarity+'Offered']+=offered;out[rarity+'Acquired']+=acquired;t[rarity+'Offered']+=offered;t[rarity+'Acquired']+=acquired;if(offered)out[rarity==='epic'?'firstEpicDelay':'firstLegendaryDelay']+=r[rarity==='epic'?'firstEpicOffer':'firstLegendaryOffer']-r.acquired;}
 out.bothAcquired+=r.epicAcquired!==null&&r.legendaryAcquired!==null;
 }
 return out;
}
if(process.argv[1]?.endsWith('specialization-pacing.mjs'))for(const policy of ['random','specialize'])for(const job of [null,...JOB_STONES]){
 const rows=Array.from({length:256},(_,i)=>pacing(i+1,job,policy)).flat();
 console.log('RESULT '+JSON.stringify({policy,startingJob:job,...summarize(rows)}));
}
