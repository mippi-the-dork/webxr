// Expedition state machine. No DOM or localStorage dependencies.
import {fresh,mission,fixture,CLASSES,MODIFIERS,EXPANSION_MODIFIERS,MISSIONS,SKIRMISHES,skirmish,unit,alive,copy,validSave} from './sim.mjs';

// Frozen Catalog 13 rules contract. Future changes require a new catalog.
export const CURRENT_CATALOG=14;
const SHARED_13=[['highground','deadeye'],['pursuit','frenzy'],['aftershock','hammer'],['fault','tectonic','runesmith'],['tremor','elementalist'],['stance','guardian']];
export function fullyShared13(id,owned=[]){
 return !MODIFIERS[id]?.job&&(SHARED_13.some(g=>g.includes(id)&&g.some(k=>k!==id&&owned.includes(k)))||id==='landslide'&&['fault','tectonic','runesmith'].some(k=>owned.includes(k)));
}
export const EXPEDITION_KEY='webxr-tactical-expedition-v1';
export const ENCOUNTERS={
 ridge:{name:'Ridge Crossing',goal:'Defeat the enemy squad'},
 ...MISSIONS,...SKIRMISHES,
 elite:{name:'Iron Ridge',goal:'Defeat the elite patrol'}
};
const ids=['v','r','g'],kinds={v:'vanguard',r:'ranger',g:'geomancer'};
const fullHP=()=>Object.fromEntries(ids.map(i=>[i,CLASSES[kinds[i]].hp]));
const roster=s=>Object.fromEntries(ids.map(i=>[i,unit(s,i).hp]));
export const healthTotal=r=>ids.reduce((n,i)=>n+r.hp[i],0);
const combatReady=r=>r.hp.v>0||r.hp.r>0||r.hp.g>0&&(r.catalog>=11||r.modifiers.some(m=>['tremor','elementalist','subsidence'].includes(m)));
export const expeditionLength=r=>r.catalog>=5?12:r.catalog===4?4:3;
export const isBossStage=i=>i%4===3;
export const ACT_POOLS=[['ford','watchtower','orchard','spillway'],['quarry','causeway','switchback','terraces'],['redoubt','ravine','citadel','crownpath']];
export const actOf=i=>Math.floor(i/4);
export const bossNode=(r,i)=>r.catalog>=6?['warden','oracle','titan'][Math.floor(i/4)]:['elite','summit','bastion'][Math.floor(i/4)];
export const rarityOf=id=>MODIFIERS[id]?.rarity??({edge:'common',sight:'common',reach:'common',highground:'uncommon',tremor:'uncommon',stance:'rare',pursuit:'rare',fault:'rare',ricochet:'rare',aftershock:'rare'}[id]??'common');
export const JOB_STONES=Object.keys(MODIFIERS).filter(id=>MODIFIERS[id].job);
export const equippedJob=(r,id)=>r.modifiers.find(m=>MODIFIERS[m]?.job&&MODIFIERS[m].unit===id)??null;
export const eligibleUpgrade=(r,id)=>{const m=MODIFIERS[id];return !!m&&r.hp[m.unit]>0&&!r.modifiers.includes(id)&&(!m.requires||r.modifiers.includes(m.requires))&&(!m.job||!equippedJob(r,m.unit));};
const rarityWeight={common:60,uncommon:35,rare:18,epic:8,legendary:2};
function weightedChoices(items,seed,count,boss){const pool=[...items],out=[];let n=seed>>>0;while(pool.length&&out.length<count){const weights=pool.map(id=>rarityWeight[rarityOf(id)]*(boss&&['rare','epic','legendary'].includes(rarityOf(id))?5:1));n=(Math.imul(n,1664525)+1013904223)>>>0;let p=n/4294967296*weights.reduce((a,b)=>a+b,0),i=0;while(i<pool.length-1&&(p-=weights[i])>=0)i++;out.push(pool.splice(i,1)[0]);}return out;}
export const ROUTE_REWARDS={marsh:'highground',bastion:'pursuit',capture:'tremor',defend:'stance',escort:'reach',survive:'sight'};
const recoveryAmount=r=>r.catalog>=4&&r.node==='survive'?7:5;
export const recoveryValue=r=>ids.reduce((n,i)=>n+(r.hp[i]>0?Math.min(recoveryAmount(r),CLASSES[kinds[i]].hp-r.hp[i]):0),0);
function seededOrder(items,seed){
 const a=[...items];let n=seed>>>0;
 for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export function battleFor(id,hp,mods,catalog=9){
 let s;
 if(id==='ridge')s=fresh();
 else if(id==='elite'){
  s=fixture('crossfire');s.encounter='iron-ridge';
  // Three enemies in the final encounter; the second shield is a weakened patrol member.
  unit(s,'b2').hp=3;unit(s,'b').hp=6;
 } else s=Object.hasOwn(SKIRMISHES,id)?skirmish(id):mission(id);
 for(const i of ids){unit(s,i).hp=hp[i];}
 s.modifiers=[...mods];s.expedition=true;if(catalog>=11)s.campaignRules=catalog;return s;
}
const LEGACY_MODS=['edge','sight','reach'];
const CATALOG2_MODS=['edge','sight','reach','aftershock','ricochet','fault','stance'];
const CATALOG3_MODS=[...CATALOG2_MODS,'pursuit','highground','tremor'];
export function newExpedition(seed=1,catalog=CURRENT_CATALOG,startingJob=null){
 if(![1,2,3,4,5,6,7,8,9,10,11,12,13,14].includes(catalog))throw new Error('Invalid catalog');
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new Error('Invalid seed');
 const hp=fullHP();if(startingJob!==null&&(catalog<6||!(catalog>=8?JOB_STONES:['guardian','sniper','earthshaper']).includes(startingJob)))throw Error('Invalid starting job');const modifiers=startingJob?[startingJob]:[];
 return {version:1,catalog,seed,stage:0,status:'battle',node:'ridge',hp,startingJob,modifiers,history:[],rewards:[],battle:battleFor('ridge',hp,modifiers,catalog),reason:null};
}
export function rewardOptions(r){
 if(r.status!=='reward')return [];
 if(r.catalog>=5){const boss=isBossStage(r.stage),pool=Object.keys(MODIFIERS).filter(id=>(r.catalog>=9||!Object.hasOwn(EXPANSION_MODIFIERS,id))&&(r.catalog>=7||!['whirlwind','marksmanmaster','worldshape'].includes(id))&&(r.catalog>=8||!['shieldmaster','commander','windwalker','mirecraft','deepcut','liferune'].includes(id))&&eligibleUpgrade(r,id)&&(!MODIFIERS[id].job||boss));const jobs=pool.filter(id=>MODIFIERS[id].job),regular=pool.filter(id=>!MODIFIERS[id].job),selected=weightedChoices(regular,r.seed+r.stage*7919,boss?2:3,boss);if(boss&&jobs.length)selected.unshift(...seededOrder(jobs,r.seed+r.stage*104729).slice(0,2));const favored=ROUTE_REWARDS[r.node];if(!boss&&pool.includes(favored)&&!selected.includes(favored))selected[0]=favored;const offers=['recover',...selected,'skip'];const refined=r.catalog>=13?replaceSharedOffers(r,offers):offers;return r.catalog>=14?epicCheckpoint14(r,refined):refined;}
 const mods=((r.catalog??1)===1?LEGACY_MODS:r.catalog===2?CATALOG2_MODS:CATALOG3_MODS).filter(id=>!r.modifiers.includes(id)&&r.hp[MODIFIERS[id].unit]>0);
 const ordered=seededOrder(mods,r.seed+r.stage*7919);
 if(r.catalog>=2){const behavior=ordered.find(id=>!LEGACY_MODS.includes(id));if(behavior)ordered.splice(0,0,...ordered.splice(ordered.indexOf(behavior),1));}
 if(r.catalog===4){const favored=ROUTE_REWARDS[r.node];if(ordered.includes(favored))ordered.splice(0,0,...ordered.splice(ordered.indexOf(favored),1));}
 return ['recover',...ordered.slice(0,r.catalog>=3?3:2),'skip'];
}
// Catalog 13 only. Preserve the original draw except for fully covered effects.
function replaceSharedOffers(r,original){
 const reserved=new Set(original),out=[],boss=isBossStage(r.stage);
 let seed=(r.seed+r.stage*7919+0x51f15e)>>>0;
 for(const id of original){
  if(!MODIFIERS[id]||!fullyShared13(id,r.modifiers)){out.push(id);continue;}
  const pool=Object.keys(MODIFIERS).filter(k=>!MODIFIERS[k].job&&!reserved.has(k)&&eligibleUpgrade(r,k)&&!fullyShared13(k,r.modifiers));
  const same=pool.filter(k=>rarityOf(k)===rarityOf(id)&&MODIFIERS[k].unit===MODIFIERS[id].unit);
  const tier=pool.filter(k=>rarityOf(k)===rarityOf(id));
  const candidates=same.length?same:tier.length?tier:pool;
  if(!candidates.length)continue;
  const replacement=weightedChoices(candidates,seed,1,boss)[0];
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  reserved.add(replacement);out.push(replacement);
 }
 return out;
}
// Frozen Catalog 14 checkpoint contract. Existing catalog histories never use this.
function epicCheckpoint14(r,original){
 if(![1,3,5,7,9].includes(r.stage)||original.some(k=>MODIFIERS[k]?.requires))return original;
 const candidates=Object.keys(MODIFIERS).filter(k=>MODIFIERS[k].requires&&rarityOf(k)==='epic'&&eligibleUpgrade(r,k)&&!fullyShared13(k,r.modifiers)&&!original.includes(k));
 const slot=original.findLastIndex(k=>MODIFIERS[k]&&!MODIFIERS[k].job&&!MODIFIERS[k].requires);
 if(!candidates.length||slot<0)return original;
 const seed=(Math.imul((r.seed+r.stage*104729+0x13fabc)>>>0,1664525)+1013904223)>>>0;
 const out=[...original];out[slot]=candidates[Math.floor(seed/4294967296*candidates.length)];return out;
}
export function routeOptions(r){
 if(r.status!=='route')return [];
 if(r.catalog>=5){const next=r.stage+1;if(next>=12)return [];if(isBossStage(next))return [bossNode(r,next)];if(r.catalog>=8&&next%4!==1){const pool=ACT_POOLS[actOf(next)].filter(id=>!r.history?.some(h=>h.node===id));return seededOrder(pool,r.seed+next*104729).slice(0,3);}if(next%4===0)return ['marsh','bastion'];if(next%4===2)return ['marsh','bastion'];return ['survive',...seededOrder(['defend','capture',...(r.hp.g>0?['escort']:[])],r.seed+next*7919).slice(0,2)];}
 if(r.catalog===4){if(r.stage===2)return ['summit'];if(r.stage===1)return ['marsh','bastion'];}
 if(r.stage===1)return ['elite'];
 // Two branches, with an always-available survival route; no dead courier route.
 const others=['defend','capture',...(r.hp.g>0?['escort']:[])];
 return ['survive',...seededOrder(others,r.seed).slice(0,r.catalog>=3?2:1)];
}
export function settleBattle(r){
 if(r.status!=='battle'||!r.battle.outcome)return false;
 r.hp=roster(r.battle);
 r.history.push({node:r.node,outcome:r.battle.outcome,hp:{...r.hp},round:r.battle.round,healed:{...(r.battle.healed??{})},mastery:r.battle.outcome==='victory'&&ids.every(i=>r.hp[i]>0)&&r.battle.round<=4,reason:r.battle.resultReason??r.battle.outcome});
 if(r.battle.outcome==='defeat'){r.status='defeat';r.reason=r.battle.resultReason??'Encounter lost';}
 else if(r.stage===expeditionLength(r)-1){r.status=r.catalog>=6?'reward':'victory';r.reason='Expedition completed';}
 else if(!canContinue(r)){r.status='defeat';r.reason='No surviving Vanguard or Ranger to defeat the elite patrol';}
 else r.status='reward';
 return true;
}
// Applied once, after reward selection, before route selection. Never modifies combat history.
export function transitionRecovery(r,hp=r.hp){
 const next={...hp};if((r.catalog??1)<10||r.stage===expeditionLength(r)-1)return next;
 for(const id of ids){const max=CLASSES[kinds[id]].hp;next[id]=isBossStage(r.stage)?(next[id]>0?max:Math.ceil(max/2)):next[id]>0?Math.min(max,next[id]+3):0;}
 return next;
}
const canContinue=r=>combatReady(r)||r.catalog>=10&&isBossStage(r.stage)&&ids.some(i=>r.hp[i]>0);
export function recoveryPreview(r,reward='skip'){
 const hp={...r.hp};if(reward==='recover')for(const id of ids)if(hp[id]>0)hp[id]=Math.min(CLASSES[kinds[id]].hp,hp[id]+recoveryAmount(r));
 return transitionRecovery(r,hp);
}
export function chooseReward(r,id){
 if(!rewardOptions(r).includes(id))return false;
 if(id==='recover'){
  for(const u of ids)if(r.hp[u]>0)r.hp[u]=Math.min(CLASSES[kinds[u]].hp,r.hp[u]+recoveryAmount(r));
 }else if(id!=='skip')r.modifiers.push(id);
 r.hp=transitionRecovery(r);r.rewards.push(id);r.status=r.catalog>=6&&r.stage===expeditionLength(r)-1?'victory':'route';return true;
}
export function enterNode(r,id){
 if(!routeOptions(r).includes(id))return false;
 r.stage++;r.node=id;r.battle=battleFor(id,r.hp,r.modifiers,r.catalog??1);r.status='battle';return true;
}
const validHP=hp=>hp&&ids.every(i=>Number.isInteger(hp[i])&&hp[i]>=0&&hp[i]<=CLASSES[kinds[i]].hp);
export function validExpedition(r){
 try{
 if(!r||r.version!==1||![1,2,3,4,5,6,7,8,9,10,11,12,13,14].includes(r.catalog??1)||!Number.isInteger(r.seed)||r.seed<0||r.seed>0xffffffff||!Number.isInteger(r.stage)||r.stage<0||r.stage>=expeditionLength(r)||!['battle','reward','route','victory','defeat'].includes(r.status)||!validHP(r.hp)||!Array.isArray(r.modifiers)||new Set(r.modifiers).size!==r.modifiers.length||!r.modifiers.every(m=>Object.hasOwn(MODIFIERS,m))||!Array.isArray(r.history)||!Array.isArray(r.rewards)||!validSave(r.battle)||r.battle.expedition!==true)return false;
 if(r.battle.campaignRules!==(r.catalog>=11?r.catalog:undefined))return false;
 const nodesAt=i=>i===0?['ridge']:r.catalog>=5?(isBossStage(i)?[bossNode(r,i)]:i%4===1?Object.keys(MISSIONS):r.catalog>=8?ACT_POOLS[actOf(i)]:['marsh','bastion']):i===1?Object.keys(MISSIONS):r.catalog===4?(i===2?['marsh','bastion']:['summit']):['elite'];
 const nodes=nodesAt(r.stage);
 if(!nodes.includes(r.node)||r.battle.encounter!==(r.node==='ridge'?'ridge-crossing':r.node==='elite'?'iron-ridge':r.node))return false;
 if(r.battle.units.some(u=>u.role!==undefined&&u.role!==unit(battleFor(r.node,r.hp,r.modifiers),u.id)?.role)||r.battle.units.some(u=>unit(battleFor(r.node,r.hp,r.modifiers),u.id)?.role!==u.role)||r.battle.units.some(u=>ids.includes(u.id)&&(u.team!=='player'||u.kind!==kinds[u.id]))||!ids.every(i=>unit(r.battle,i)))return false;
 const expected=r.stage+(r.status==='battle'?0:1);
 if(r.history.length!==expected||r.rewards.length!==r.stage+(r.status==='route'||r.catalog>=6&&r.status==='victory'?1:0))return false;
 if(r.history.some((h,i)=>!h||!validHP(h.hp)||!['victory','defeat'].includes(h.outcome)||!Number.isInteger(h.round)||h.round<1||!nodesAt(i).includes(h.node)||i<r.history.length-1&&h.outcome!=='victory'))return false;
 if(r.startingJob!=null&&(r.catalog<6||!(r.catalog>=8?JOB_STONES:['guardian','sniper','earthshaper']).includes(r.startingJob)))return false;
 if(!r.rewards.every(m=>m==='recover'||m==='skip'||Object.hasOwn(MODIFIERS,m))||JSON.stringify([...(r.startingJob?[r.startingJob]:[]),...r.rewards.filter(x=>Object.hasOwn(MODIFIERS,x))])!==JSON.stringify(r.modifiers))return false;
 // Replay the strategic choices, not combat, to reject impossible checkpoints.
 const derived={catalog:r.catalog??1,seed:r.seed,stage:0,status:'reward',hp:fullHP(),modifiers:r.startingJob?[r.startingJob]:[],rewards:[],history:[],node:'ridge'};
 for(let i=0;i<r.history.length;i++){
  const h=r.history[i];
  if(h.node!==derived.node||ids.some(id=>h.hp[id]>derived.hp[id]+(h.healed?.[id]??0)||derived.hp[id]===0&&h.hp[id]>0))return false;
  derived.hp={...h.hp};derived.stage=i;derived.history.push(h);
  if(i<r.rewards.length){
   if(h.outcome!=='victory'||(!canContinue(derived)&&!(r.catalog>=6&&i===expeditionLength(r)-1)))return false;
   derived.status='reward';if(!chooseReward(derived,r.rewards[i]))return false;
   const next=r.history[i+1]?.node??(r.status==='battle'?r.node:null);
   if(next){if(!routeOptions(derived).includes(next))return false;derived.node=next;}
  }
 }
 if(!ids.every(i=>r.hp[i]===derived.hp[i]))return false;
 const battleMods=(r.status==='route'||r.catalog>=6&&r.status==='victory')?r.modifiers.filter(m=>m!==r.rewards.at(-1)):r.modifiers;
 if(JSON.stringify(r.battle.modifiers??[])!==JSON.stringify(battleMods))return false;
 if(r.status==='battle')return !r.battle.outcome&&combatReady(r)&&ids.every(i=>unit(r.battle,i).hp<=r.hp[i]+(r.battle.healed?.[i]??0)&&(r.hp[i]>0||unit(r.battle,i).hp===0));
 const last=r.history.at(-1);
 if(!r.battle.outcome||last.node!==r.node||last.outcome!==r.battle.outcome||!ids.every(i=>last.hp[i]===unit(r.battle,i).hp))return false;
 if(r.status==='victory')return r.stage===expeditionLength(r)-1&&r.battle.outcome==='victory'&&(r.catalog>=6||ids.every(i=>r.hp[i]===last.hp[i]));
 if(r.status==='defeat')return (r.battle.outcome==='defeat'||!canContinue(r))&&ids.every(i=>r.hp[i]===last.hp[i]);
 if(r.catalog<6&&r.stage===expeditionLength(r)-1||r.battle.outcome!=='victory'||(!canContinue(r)&&!(r.catalog>=6&&r.stage===expeditionLength(r)-1)))return false;
 return r.status==='route'||ids.every(i=>r.hp[i]===last.hp[i]); // strategic replay above already verifies route HP
 }catch{return false;}
}
export function checkpoint(r){const c=copy(r);c.battle.undo=null;return c;}
