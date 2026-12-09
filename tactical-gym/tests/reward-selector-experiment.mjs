// Research-only reward selector. Preserve production offers except for fully shared slots.
// Use actual catalog-12 eligibility and rarity weights; no production state-machine changes.
import {newExpedition,rewardOptions,eligibleUpgrade,rarityOf,isBossStage,routeOptions,enterNode,recoveryPreview,expeditionLength,JOB_STONES} from '../expedition.mjs';
import {MODIFIERS} from '../sim.mjs';
import {rewardContext} from '../presentation.mjs';
const weights={common:60,uncommon:35,rare:18,epic:8,legendary:2};
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export function replacementOffers(r){
 if(r.catalog!==12)throw Error('Research selector only supports catalog 12');
 const original=rewardOptions(r);
 if(!original.length)return [];
 const random=rng((r.seed+r.stage*7919+0x51f15e)>>>0),boss=isBossStage(r.stage);
 const reserved=new Set(original),out=[];
 for(const id of original){
  if(!MODIFIERS[id]||!rewardContext(id,r.modifiers).fullyShared){out.push(id);continue;}
  const pool=Object.keys(MODIFIERS).filter(k=>!MODIFIERS[k].job&&!reserved.has(k)&&eligibleUpgrade(r,k)&&!rewardContext(k,r.modifiers).fullyShared);
  // Prefer same rarity and hero; if unavailable, use the ordinary rarity weights.
  const same=pool.filter(k=>rarityOf(k)===rarityOf(id)&&MODIFIERS[k].unit===MODIFIERS[id].unit);
  const tier=pool.filter(k=>rarityOf(k)===rarityOf(id));
  const candidates=same.length?same:tier.length?tier:pool;
  if(!candidates.length)continue;
  const ws=candidates.map(k=>weights[rarityOf(k)]*(boss&&['rare','epic','legendary'].includes(rarityOf(k))?5:1));
  let p=random()*ws.reduce((a,b)=>a+b,0),i=0;while(i<candidates.length-1&&(p-=ws[i])>=0)i++;
  const replacement=candidates[i];reserved.add(replacement);out.push(replacement);
 }
 return out;
}
// Match route draws independently of reward choices. Synthetic health scenarios, not valid saves.
export function compareTrajectory(seed,startingJob,selector='control',policy='random',health='full'){
 const r=newExpedition(seed,12,startingJob),routeRandom=rng(seed^0x19283746),choiceRandom=rng(seed^0xaabbccdd),healthRandom=rng(seed^0x761293ab);
 const rows=[];
 while(r.stage<expeditionLength(r)){
  if(health==='pressure'){
   for(const id of ['v','r','g'])if(r.hp[id]>0)r.hp[id]=Math.max(0,r.hp[id]-Math.floor(healthRandom()*5));
   if(!Object.values(r.hp).some(Boolean))r.hp.g=1;
  }
  r.status='reward';
  const original=rewardOptions(r),options=selector==='replacement'?replacementOffers(r):original;
  const entries=options.filter(id=>MODIFIERS[id]).map(id=>({id,hero:MODIFIERS[id].unit,rarity:rarityOf(id),job:!!MODIFIERS[id].job,shared:rewardContext(id,r.modifiers).fullyShared,synergy:rewardContext(id,r.modifiers).synergy.length}));
  const gain=Object.values(recoveryPreview(r,'recover')).reduce((a,b)=>a+b,0)-Object.values(recoveryPreview(r,'skip')).reduce((a,b)=>a+b,0);
  const available=policy==='avoid-shared'?entries.filter(e=>!e.shared):entries;
  const pool=available.length?available:entries;
  const draw=choiceRandom();
  const choice=health==='pressure'&&gain>=5&&draw<.35?'recover':pool.length?pool[Math.min(pool.length-1,Math.floor(draw*pool.length))].id:'skip';
  rows.push({stage:r.stage,node:r.node,entries,choice,gain,originalSlots:original.filter(id=>MODIFIERS[id]).length,preserved:options.filter(id=>MODIFIERS[id]&&original.includes(id)).length});
  // Apply experimental reward independently: production chooseReward intentionally rejects replacements.
  r.hp=recoveryPreview(r,choice);if(MODIFIERS[choice])r.modifiers.push(choice);
  r.rewards.push(choice);
  if(r.stage===11)break;
  r.status='route';const routes=routeOptions(r),node=routes[Math.floor(routeRandom()*routes.length)];
  if(!enterNode(r,node))throw Error('Illegal synthetic route');
  r.history.push({node});
 }
 return {rows,build:r.modifiers};
}
export function summary(runs){
 const result={runs:runs.length,offers:0,slots:0,shared:0,chosenShared:0,synergy:0,heroVariety:0,jobOffers:0,empty:0,originalSlots:0,preserved:0,recoveryChoices:0,rarities:{},stages:{},uniqueBuilds:new Set(runs.map(r=>r.build.slice().sort().join(','))).size};
 for(const r of runs)for(const row of r.rows){
  const {entries}=row;const shared=entries.filter(e=>e.shared).length;
  result.offers++;result.slots+=entries.length;result.shared+=shared;result.chosenShared+=entries.some(e=>e.shared&&e.id===row.choice);result.synergy+=entries.filter(e=>e.synergy>0).length;result.heroVariety+=new Set(entries.map(e=>e.hero)).size;result.jobOffers+=entries.filter(e=>e.job).length;result.empty+=entries.length===0;result.originalSlots+=row.originalSlots;result.preserved+=row.preserved;result.recoveryChoices+=row.choice==='recover';
  for(const e of entries)result.rarities[e.rarity]=(result.rarities[e.rarity]??0)+1;
  const t=result.stages[row.stage]??={slots:0,shared:0,offers:0,synergy:0};t.slots+=entries.length;t.shared+=shared;t.offers++;t.synergy+=entries.filter(e=>e.synergy>0).length;
 }
 return result;
}
if(process.argv[1]?.endsWith('reward-selector-experiment.mjs')){
 const count=Number(process.argv[2]??128);
 for(const health of ['full','pressure'])for(const policy of ['random','avoid-shared'])for(const selector of ['control','replacement']){
 const runs=[null,...JOB_STONES].flatMap(job=>Array.from({length:count},(_,i)=>compareTrajectory(i+1,job,selector,policy,health)));
 console.log('RESULT '+JSON.stringify({health,policy,selector,...summary(runs)}));
 }
}
