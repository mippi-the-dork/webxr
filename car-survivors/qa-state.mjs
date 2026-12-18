// Explicit QA edits use ordinary state and profile fields, never a cheat flag.
import {allWeapons} from './weapon-data.mjs';
import {equipment,derive,refresh} from './stats.mjs';
import {xpRequired} from './xp.mjs';
import {checkLevel,choices} from './upgrades.mjs';
import {syncCrateEligibility,recordPeakRank} from './recipes.mjs';
import {encounters} from './director.mjs';
import {stageWave,stageEvents} from './stage-encounters.mjs';
import {circuitTime,cycleIndex,stages,modes} from './stages.mjs';
import {tickRadiation} from './radiation-zone.mjs';
import {freshProfile,sanitize,garage,vehicles} from './profile.mjs';
import {challenges} from './stage-challenges.mjs';
import {weaponGates} from './weapon-unlocks.mjs';
const int=(n,min,max,name)=>{if(!Number.isFinite(n)||!Number.isInteger(n)||n<min||n>max)throw Error(name+' must be a whole number from '+min+' to '+max);return n};
const finite=(n,min,max,name)=>{if(!Number.isFinite(n)||n<min||n>max)throw Error(name+' must be between '+min+' and '+max);return n};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function runDraft(s){return {time:s.time,level:s.level,xp:s.xp,hp:s.p.hp,nitro:s.nitro,scrap:s.scrap,kills:s.kills,tokens:{...s.tokens},weapons:s.weapons.map(({id,rank})=>({id,rank})),equipment:equipment.filter(e=>s.ranks[e.id]>0).map(e=>({id:e.id,rank:s.ranks[e.id]}))}}
function inventory(entries,defs,limit,level){
 if(!Array.isArray(entries)||entries.length>limit)throw Error('Inventory exceeds '+limit+' slots');
 const ids=new Set();
 return entries.map(({id,rank})=>{
  const d=defs.find(x=>x.id===id);if(!d||ids.has(id))throw Error('Unknown or duplicate inventory item: '+id);
  ids.add(id);int(rank,1,d.max+(defs===allWeapons&&level>=25?5:0),d.name+' rank');return {id,rank};
 });
}
export function applyRunDraft(s,d){
 if(s.settled||s.victory||s.p.hp<=0)throw Error('Run has already ended');
 const old=runDraft(s),time=finite(d.time,0,s.rules.endless?86400:s.rules.duration,'Elapsed time'),level=int(d.level,1,10000,'Level');
 const xp=finite(d.xp,0,1e8,'XP'),scrap=int(d.scrap,0,1e9,'Scrap'),kills=int(d.kills,0,1e9,'Wrecks');
 const arms=inventory(d.weapons,allWeapons,s.rules.slots,level),gear=inventory(d.equipment,equipment,s.rules.equipmentSlots||4,level);
 const ranks=Object.fromEntries([...arms,...gear].map(q=>[q.id,q.rank])),stats=derive(ranks,s.bonuses);
 // Explicit resource edits must fit resulting stats. If only the build changes,
 // refresh retains its ordinary behavior (including health/capacity gains).
 if(d.hp!==old.hp)finite(d.hp,Number.MIN_VALUE,stats.hp,'Health');
 if(d.nitro!==old.nitro)finite(d.nitro,0,stats.nitroCapacity,'Nitro');
 const tokens=Object.fromEntries(['reroll','skip','banish'].map(k=>[k,int(d.tokens[k],0,9999,k)]));
 const changedBuild=!same(arms,old.weapons)||!same(gear,old.equipment),changedTime=time!==old.time,changedLevel=level!==old.level;
 if(changedBuild){
  const oldShield=s.weapons.find(w=>['shield','aegis'].includes(w.id));
  s.weapons=arms.map(q=>{const existing=s.weapons.find(w=>w.id===q.id);return existing?Object.assign(existing,{rank:q.rank}):{...q,cooldown:0}});
  s.ranks=ranks;for(const q of [...arms,...gear])recordPeakRank(s,q.id,q.rank);refresh(s);syncCrateEligibility(s);
  if(oldShield&&!s.weapons.includes(oldShield)){s.shield=0;s.shieldTimer=0;s.shieldInitialized=false;s.aegisBarrier=null}
 }
 if(changedTime){
  const oldCycle=cycleIndex(s),prior=s.eventCycle===oldCycle?s.eventIndex:0;
  s.time=time;if(time>0)s.started=true;
  const cycle=cycleIndex(s),local=circuitTime(s),events=stageEvents(s,encounters);
  let next=events.findIndex(e=>e.time>=local);if(next<0)next=events.length;
  // Skip crossed encounters; rewinding the current lap never duplicates ones
  // already processed. Existing enemies/rewards stay where they are.
  s.eventCycle=cycle;s.eventIndex=cycle===oldCycle?Math.max(prior,next):next;
  const wave=stageWave(s,local);s.wave=wave.minute+1;s.waveName=wave.name;s.spawn=0;s.nextReliefCull=time;
  s.radiation=null;if(s.started&&!s.manualEncounters)tickRadiation(s,0);
 }
 if(changedLevel){s.level=level;s.nextXP=xpRequired(level)}
 s.xp=xp;s.scrap=scrap;s.kills=kills;s.tokens=tokens;
 if(d.hp!==old.hp)s.p.hp=d.hp;if(d.nitro!==old.nitro)s.nitro=d.nitro;
 // Existing owned weapons are allowed by ordinary upgrade filtering regardless
 // of account availability. Explicitly inserted evolutions settle normally.
 if((changedBuild||changedLevel)&&s.pending.length)s.pending=choices(s);
 if(!s.pending.length&&(xp!==old.xp||changedLevel))checkLevel(s);
 return s;
}
export function profileDraft(p){return JSON.parse(JSON.stringify(p))}
export function applyProfileDraft(d){return sanitize(d)}
export function completeProfile(d){
 d.best=Math.max(d.best,...stages.map(x=>x.duration),...modes.map(x=>x.unlock));d.wins=Math.max(d.wins,stages.length);d.runs=Math.max(d.runs,d.wins);
 d.unlocked=vehicles.filter(v=>v.metric).map(v=>v.id);d.owned=[...d.unlocked];d.weaponUnlocks=Object.keys(weaponGates);
 d.discovered=allWeapons.map(w=>w.id);d.advanced=allWeapons.filter(w=>w.advanced).map(w=>w.id);d.challenges=challenges.map(c=>c.id);
 for(const stage of stages){const r=d.stageRecords[stage.id]??={best:0,wins:0};r.best=Math.max(r.best,stage.duration);r.wins=Math.max(r.wins,1)}
 return d;
}
export function maxGarage(d){for(const g of garage)d.ranks[g.id]=g.max;d.disabled=[];return d}
export {freshProfile};
