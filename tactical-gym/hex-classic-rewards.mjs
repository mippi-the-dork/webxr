// Frozen classic reward selection, independent of square simulation and branch.
import {CLASSES,MODIFIERS as HEX,EXPANSION_MODIFIERS} from './hex-combat.mjs';
const MODIFIERS=Object.fromEntries([...Object.keys(EXPANSION_MODIFIERS),...["edge","sight","reach","aftershock","ricochet","fault","pursuit","highground","tremor","shieldmaster","commander","windwalker","mirecraft","deepcut","liferune","whirlwind","marksmanmaster","worldshape","guardian","berserker","warlord","sniper","scout","trapper","earthshaper","elementalist","runesmith","aegis","frenzy","hammer","deadeye","trailblazer","snare","tectonic","upheaval","ward","stance"]].map(id=>[id,HEX[id]]));
const ids=['v','r','g'],kinds={v:'vanguard',r:'ranger',g:'geomancer'};
const expeditionLength=r=>12;
const SHARED_13=[['highground','deadeye'],['pursuit','frenzy'],['aftershock','hammer'],['fault','tectonic','runesmith'],['tremor','elementalist'],['stance','guardian']];
export function fullyShared13(id,owned=[]){
 return !MODIFIERS[id]?.job&&(SHARED_13.some(g=>g.includes(id)&&g.some(k=>k!==id&&owned.includes(k)))||id==='landslide'&&['fault','tectonic','runesmith'].some(k=>owned.includes(k)));
}
export const isBossStage=i=>i%4===3;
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
function transitionRecovery(r,hp=r.hp){
 const next={...hp};if((r.catalog??1)<10||r.stage===expeditionLength(r)-1)return next;
 for(const id of ids){const max=CLASSES[kinds[id]].hp;next[id]=isBossStage(r.stage)?(next[id]>0?max:Math.ceil(max/2)):next[id]>0?Math.min(max,next[id]+3):0;}
 return next;
}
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
