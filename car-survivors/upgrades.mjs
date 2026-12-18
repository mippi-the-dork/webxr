import {itemDescription,equipmentUseful} from './item-help.mjs';
import {recipeAffinity,syncCrateEligibility,recordPeakRank} from './recipes.mjs';
import {xpRequired,fourthChance} from './xp.mjs';
import {allWeapons as weapons} from './weapons.mjs';
import {equipment,refresh} from './stats.mjs';
import {UPGRADE_TUNING} from './tuning.mjs';
export const upgrades=[
...weapons.map(w=>({id:w.id,name:w.name,desc:w.desc,max:w.max+UPGRADE_TUNING.overclockExtraRanks,baseMax:w.max,advanced:!!w.advanced,weapon:true,apply:s=>{const existing=s.weapons.find(v=>v.id===w.id);if(existing)existing.rank++;else s.weapons.push({id:w.id,rank:1,cooldown:0})}})),
...equipment.map(e=>({...e,desc:itemDescription(e.id),apply:refresh})),
{id:'repair',name:'Repair Kit',desc:`Restore ${UPGRADE_TUNING.repairKitHeal} HP`,max:Infinity,apply:s=>s.p.hp=Math.min(s.stats.hp,s.p.hp+UPGRADE_TUNING.repairKitHeal)}
];
export function availableUpgrades(s){return upgrades.filter(u=>(u.weapon||equipmentUseful(u.id,s))&&(!u.weapon||s.ranks[u.id]>0||!s.weaponUnlocks||s.weaponUnlocks.includes(u.id))&&(!u.advanced||s.weapons.some(w=>w.id===u.id))&&(!u.weapon||(s.ranks[u.id]||0)<u.baseMax||s.level>=UPGRADE_TUNING.overclockLevel)&&!s.banned?.includes(u.id)&&(s.ranks[u.id]||0)<u.max&&(u.weapon?(s.ranks[u.id]||s.weapons.length<(s.rules?.slots||4)):(u.id==='repair'||s.ranks[u.id]||upgrades.filter(v=>!v.weapon&&v.id!=='repair'&&s.ranks[v.id]).length<(s.rules?.equipmentSlots||4))))}
export function choices(s){const pool=availableUpgrades(s);const result=[];let count=3;if(fourthChance(s.stats.luck)>0){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;if(s.seed/4294967296<fourthChance(s.stats.luck))count=4}const fresh=pool.filter(u=>u.weapon&&!s.ranks[u.id]),owned=pool.filter(u=>u.weapon&&s.ranks[u.id]);if(owned.length){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;result.push(owned[s.seed%owned.length].id)}if(fresh.length&&s.level<=4)result.push(fresh[Math.max(0,s.level-2)%fresh.length].id);while(result.length<Math.min(count,pool.length)){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const rest=pool.filter(u=>!result.includes(u.id));const weight=u=>(u.weight||100)*(s.ranks[u.id]?2:1)*(1+recipeAffinity(s,u.id)*.5)*(u.id==='repair'&&s.p.hp<s.stats.hp*.5?3:1);let roll=s.seed/4294967296*rest.reduce((n,u)=>n+weight(u),0);let picked=rest[rest.length-1];for(const u of rest){roll-=weight(u);if(roll<0){picked=u;break}}result.push(picked.id)}return result}
export function applyUpgrade(s,id){const u=availableUpgrades(s).find(u=>u.id===id);if(!u)return false;if(id!=='repair'){s.ranks[id]=(s.ranks[id]||0)+1;recordPeakRank(s,id,s.ranks[id])}u.apply(s);syncCrateEligibility(s);return true}
export function choose(s,id){if(!s.pending.includes(id)||!applyUpgrade(s,id))return false;s.pending=[];checkLevel(s);return true}
export function checkLevel(s){if(!s.reward&&!s.pending.length&&s.p.hp>0&&s.xp>=s.nextXP){s.xp-=s.nextXP;s.level++;s.p.hp=Math.min(s.stats.hp,s.p.hp+s.stats.hp*UPGRADE_TUNING.levelUpHealFraction);const invuln=UPGRADE_TUNING.levelUpInvulnerability;s.invuln=Math.max(s.invuln||0,invuln);s.levelInvuln=invuln;s.nextXP=xpRequired(s.level);s.pending=choices(s)}}

export function reroll(s){if(!s.pending.length||!s.tokens?.reroll)return false;s.tokens.reroll--;s.pending=choices(s);return true}
export function skip(s){if(!s.pending.length||!s.tokens?.skip)return false;s.tokens.skip--;s.pending=[];checkLevel(s);return true}
export function banish(s,id){if(!s.pending.includes(id)||!s.tokens?.banish||id==='repair')return false;s.tokens.banish--;s.banned.push(id);s.pending=[];checkLevel(s);return true}
