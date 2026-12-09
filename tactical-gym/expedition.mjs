// Expedition state machine. No DOM or localStorage dependencies.
import {fresh,mission,fixture,CLASSES,MODIFIERS,MISSIONS,unit,alive,copy,validSave} from './sim.mjs';
export const EXPEDITION_KEY='webxr-tactical-expedition-v1';
export const ENCOUNTERS={
 ridge:{name:'Ridge Crossing',goal:'Defeat the enemy squad'},
 ...MISSIONS,
 elite:{name:'Iron Ridge',goal:'Defeat the elite patrol'}
};
const ids=['v','r','g'],kinds={v:'vanguard',r:'ranger',g:'geomancer'};
const fullHP=()=>Object.fromEntries(ids.map(i=>[i,CLASSES[kinds[i]].hp]));
const roster=s=>Object.fromEntries(ids.map(i=>[i,unit(s,i).hp]));
export const healthTotal=r=>ids.reduce((n,i)=>n+r.hp[i],0);
const combatReady=r=>r.hp.v>0||r.hp.r>0;
function seededOrder(items,seed){
 const a=[...items];let n=seed>>>0;
 for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}
 return a;
}
export function battleFor(id,hp,mods){
 let s;
 if(id==='ridge')s=fresh();
 else if(id==='elite'){
  s=fixture('crossfire');s.encounter='iron-ridge';
  // Three enemies in the final encounter; the second shield is a weakened patrol member.
  unit(s,'b2').hp=3;unit(s,'b').hp=6;
 } else s=mission(id);
 for(const i of ids){unit(s,i).hp=hp[i];}
 s.modifiers=[...mods];s.expedition=true;return s;
}
const LEGACY_MODS=['edge','sight','reach'];
const CATALOG2_MODS=['edge','sight','reach','aftershock','ricochet','fault','stance'];
export function newExpedition(seed=1,catalog=3){
 if(![1,2,3].includes(catalog))throw new Error('Invalid catalog');
 if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new Error('Invalid seed');
 const hp=fullHP();
 return {version:1,catalog,seed,stage:0,status:'battle',node:'ridge',hp,modifiers:[],history:[],rewards:[],battle:battleFor('ridge',hp,[]),reason:null};
}
export function rewardOptions(r){
 if(r.status!=='reward')return [];
 const mods=((r.catalog??1)===1?LEGACY_MODS:r.catalog===2?CATALOG2_MODS:Object.keys(MODIFIERS)).filter(id=>!r.modifiers.includes(id)&&r.hp[MODIFIERS[id].unit]>0);
 const ordered=seededOrder(mods,r.seed+r.stage*7919);
 if(r.catalog>=2){const behavior=ordered.find(id=>!LEGACY_MODS.includes(id));if(behavior)ordered.splice(0,0,...ordered.splice(ordered.indexOf(behavior),1));}
 return ['recover',...ordered.slice(0,r.catalog===3?3:2),'skip'];
}
export function routeOptions(r){
 if(r.status!=='route')return [];
 if(r.stage===1)return ['elite'];
 // Two branches, with an always-available survival route; no dead courier route.
 const others=['defend','capture',...(r.hp.g>0?['escort']:[])];
 return ['survive',...seededOrder(others,r.seed).slice(0,r.catalog===3?2:1)];
}
export function settleBattle(r){
 if(r.status!=='battle'||!r.battle.outcome)return false;
 r.hp=roster(r.battle);
 r.history.push({node:r.node,outcome:r.battle.outcome,hp:{...r.hp},round:r.battle.round,reason:r.battle.resultReason??r.battle.outcome});
 if(r.battle.outcome==='defeat'){r.status='defeat';r.reason=r.battle.resultReason??'Encounter lost';}
 else if(r.stage===2){r.status='victory';r.reason='Elite patrol defeated';}
 else if(!combatReady(r)){r.status='defeat';r.reason='No surviving Vanguard or Ranger to defeat the elite patrol';}
 else r.status='reward';
 return true;
}
export function chooseReward(r,id){
 if(!rewardOptions(r).includes(id))return false;
 if(id==='recover'){
  for(const u of ids)if(r.hp[u]>0)r.hp[u]=Math.min(CLASSES[kinds[u]].hp,r.hp[u]+5);
 }else if(id!=='skip')r.modifiers.push(id);
 r.rewards.push(id);r.status='route';return true;
}
export function enterNode(r,id){
 if(!routeOptions(r).includes(id))return false;
 r.stage++;r.node=id;r.battle=battleFor(id,r.hp,r.modifiers);r.status='battle';return true;
}
const validHP=hp=>hp&&ids.every(i=>Number.isInteger(hp[i])&&hp[i]>=0&&hp[i]<=CLASSES[kinds[i]].hp);
export function validExpedition(r){
 try{
 if(!r||r.version!==1||![1,2,3].includes(r.catalog??1)||!Number.isInteger(r.seed)||r.seed<0||r.seed>0xffffffff||!Number.isInteger(r.stage)||r.stage<0||r.stage>2||!['battle','reward','route','victory','defeat'].includes(r.status)||!validHP(r.hp)||!Array.isArray(r.modifiers)||new Set(r.modifiers).size!==r.modifiers.length||!r.modifiers.every(m=>Object.hasOwn(MODIFIERS,m))||!Array.isArray(r.history)||!Array.isArray(r.rewards)||!validSave(r.battle)||r.battle.expedition!==true)return false;
 const nodes=r.stage===0?['ridge']:r.stage===1?Object.keys(MISSIONS):['elite'];
 if(!nodes.includes(r.node)||r.battle.encounter!==(r.node==='ridge'?'ridge-crossing':r.node==='elite'?'iron-ridge':r.node))return false;
 if(r.battle.units.some(u=>u.role!==undefined)||r.battle.units.some(u=>ids.includes(u.id)&&(u.team!=='player'||u.kind!==kinds[u.id]))||!ids.every(i=>unit(r.battle,i)))return false;
 const expected=r.stage+(r.status==='battle'?0:1);
 if(r.history.length!==expected||r.rewards.length!==r.stage+(r.status==='route'?1:0))return false;
 if(r.history.some((h,i)=>!h||!validHP(h.hp)||!['victory','defeat'].includes(h.outcome)||!Number.isInteger(h.round)||h.round<1||(i===0?h.node!=='ridge':i===1?!Object.hasOwn(MISSIONS,h.node):h.node!=='elite')||i<r.history.length-1&&h.outcome!=='victory'))return false;
 if(!r.rewards.every(m=>m==='recover'||m==='skip'||Object.hasOwn(MODIFIERS,m))||JSON.stringify(r.rewards.filter(x=>Object.hasOwn(MODIFIERS,x)))!==JSON.stringify(r.modifiers))return false;
 // Replay the strategic choices, not combat, to reject impossible checkpoints.
 const derived={catalog:r.catalog??1,seed:r.seed,stage:0,status:'reward',hp:fullHP(),modifiers:[],rewards:[],node:'ridge'};
 for(let i=0;i<r.history.length;i++){
  const h=r.history[i];
  if(h.node!==derived.node||ids.some(id=>h.hp[id]>derived.hp[id]))return false;
  derived.hp={...h.hp};derived.stage=i;
  if(i<r.rewards.length){
   if(h.outcome!=='victory'||!combatReady(derived))return false;
   derived.status='reward';if(!chooseReward(derived,r.rewards[i]))return false;
   const next=r.history[i+1]?.node??(r.status==='battle'?r.node:null);
   if(next){if(!routeOptions(derived).includes(next))return false;derived.node=next;}
  }
 }
 if(!ids.every(i=>r.hp[i]===derived.hp[i]))return false;
 const battleMods=r.status==='route'?r.modifiers.filter(m=>m!==r.rewards.at(-1)):r.modifiers;
 if(JSON.stringify(r.battle.modifiers??[])!==JSON.stringify(battleMods))return false;
 if(r.status==='battle')return !r.battle.outcome&&combatReady(r)&&ids.every(i=>unit(r.battle,i).hp<=r.hp[i]);
 const last=r.history.at(-1);
 if(!r.battle.outcome||last.node!==r.node||last.outcome!==r.battle.outcome||!ids.every(i=>last.hp[i]===unit(r.battle,i).hp))return false;
 if(r.status==='victory')return r.stage===2&&r.battle.outcome==='victory'&&ids.every(i=>r.hp[i]===last.hp[i]);
 if(r.status==='defeat')return (r.battle.outcome==='defeat'||!combatReady(r))&&ids.every(i=>r.hp[i]===last.hp[i]);
 if(r.stage===2||r.battle.outcome!=='victory'||!combatReady(r))return false;
 return ids.every(i=>r.hp[i]===(r.status==='route'&&r.rewards.at(-1)==='recover'&&last.hp[i]>0?Math.min(CLASSES[kinds[i]].hp,last.hp[i]+5):last.hp[i]));
 }catch{return false;}
}
export function checkpoint(r){const c=copy(r);c.battle.undo=null;return c;}
