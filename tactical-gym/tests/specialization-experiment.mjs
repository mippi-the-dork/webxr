// Research only: compare targeted offers without changing catalog 13.
import {newExpedition,rewardOptions,routeOptions,enterNode,recoveryPreview,JOB_STONES,eligibleUpgrade,fullyShared13,rarityOf} from '../expedition.mjs';
import {MODIFIERS} from '../sim.mjs';
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
export function specializationOffers(r,mode='control'){
 const original=rewardOptions(r);
 if(mode==='control'||r.stage>=11||!original.length)return original;
 // Only one advanced slot, never replace a job stone or an existing advanced offer.
 if(original.some(k=>MODIFIERS[k]?.requires))return original;
 const candidates=Object.keys(MODIFIERS).filter(k=>MODIFIERS[k].requires&&eligibleUpgrade(r,k)&&!fullyShared13(k,r.modifiers)&&!original.includes(k));
 const epic=candidates.filter(k=>rarityOf(k)==='epic');
 const legendary=candidates.filter(k=>rarityOf(k)==='legendary');
 // Epic checkpoint after each act boss and midway through each act.
 // Legendary opportunity after encounter 10, only for a previously developed job.
 const checkpoints=[1,3,5,7,9];
 let pool=checkpoints.includes(r.stage)?epic:[10].includes(r.stage)&&mode==='epic-and-capstone'?legendary.filter(k=>r.modifiers.some(m=>MODIFIERS[m]?.requires===MODIFIERS[k].requires&&rarityOf(m)==='epic')):[];
 if(!pool.length)return original;
 const slot=original.findLastIndex(k=>MODIFIERS[k]&&!MODIFIERS[k].job&&!MODIFIERS[k].requires);
 if(slot<0)return original;
 const random=rng((r.seed+r.stage*104729+0x13fabc)>>>0);
 const out=[...original];out[slot]=pool[Math.floor(random()*pool.length)];return out;
}
export function trajectory(seed,job,mode,policy){
 const r=newExpedition(seed,13,job),pick=rng(seed^0x456789ab),route=rng(seed^0x12345678),jobs=new Map();
 const add=(id,stage)=>jobs.set(id,{id,stage,epicOffer:null,legendaryOffer:null,epic:null,legendary:null});
 if(job)add(job,-1);
 let changed=0,slots=0;
 while(r.stage<12){
  r.status='reward';const original=rewardOptions(r),offers=specializationOffers(r,mode),stage=r.stage;
  slots+=offers.filter(k=>MODIFIERS[k]).length;changed+=offers.filter(k=>!original.includes(k)).length;
  const entries=offers.filter(k=>MODIFIERS[k]);
  if(stage<11)for(const k of entries){const row=jobs.get(MODIFIERS[k].requires);if(row){const field=rarityOf(k)+'Offer';if(row[field]===null)row[field]=stage;}}
  const advanced=entries.filter(k=>MODIFIERS[k].requires),stones=entries.filter(k=>MODIFIERS[k].job);
  const pool=policy==='specialize'?(advanced.length?advanced:stones.length?stones:entries):entries;
  const choice=pool.length?pool[Math.floor(pick()*pool.length)]:'skip';
  if(stage<11&&MODIFIERS[choice]?.job)add(choice,stage);
  if(stage<11&&MODIFIERS[choice]?.requires){const row=jobs.get(MODIFIERS[choice].requires);if(row)row[rarityOf(choice)]=stage;}
  r.hp=recoveryPreview(r,choice);if(MODIFIERS[choice])r.modifiers.push(choice);r.rewards.push(choice);
  if(stage===11)break;
  r.status='route';const routes=routeOptions(r);const node=routes[Math.floor(route()*routes.length)];if(!enterNode(r,node))throw Error('Invalid route');r.history.push({node});
 }
 return {jobs:[...jobs.values()],changed,slots};
}
if(process.argv[1]?.endsWith('specialization-experiment.mjs'))for(const mode of ['control','epic','epic-and-capstone'])for(const policy of ['random','specialize']){
 const runs=[null,...JOB_STONES].flatMap(job=>Array.from({length:256},(_,i)=>trajectory(i+1,job,mode,policy)));
 const rows=runs.flatMap(r=>r.jobs),byStage={};
 for(const j of rows){const t=byStage[j.stage]??={jobs:0,epicOffers:0,legendaryOffers:0,epic:0,legendary:0,both:0,epicBattles:0,legendaryBattles:0};t.jobs++;t.epicOffers+=j.epicOffer!==null;t.legendaryOffers+=j.legendaryOffer!==null;t.epic+=j.epic!==null;t.legendary+=j.legendary!==null;t.both+=j.epic!==null&&j.legendary!==null;t.epicBattles+=j.epic===null?0:11-j.epic;t.legendaryBattles+=j.legendary===null?0:11-j.legendary;}
 console.log('RESULT '+JSON.stringify({mode,policy,runs:runs.length,changed:runs.reduce((n,r)=>n+r.changed,0),slots:runs.reduce((n,r)=>n+r.slots,0),byStage}));
}
