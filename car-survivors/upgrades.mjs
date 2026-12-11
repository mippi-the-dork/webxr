import {weapons} from './weapons.mjs';
import {eligibleRecipes,evolve,recipeName} from './recipes.mjs';
import {equipment,refresh} from './stats.mjs';
export const upgrades=[
...weapons.map(w=>({id:w.id,name:w.name,desc:w.desc,max:w.max,weapon:true,apply:s=>{const existing=s.weapons.find(v=>v.id===w.id);if(existing)existing.rank++;else s.weapons.push({id:w.id,rank:1,cooldown:0})}})),
...equipment.map(e=>({...e,desc:e.stat==='special'?'Multiple stat changes':(e.delta>0?'+':'')+(e.stat==='hp'||['firepower','area','velocity','duration','cooldown','speed','luck','growth','greed','threat','magnet'].includes(e.stat)?(Math.round(e.delta*10000)/100)+'%':e.delta)+' '+e.stat+' per rank',apply:refresh})),
{id:'repair',name:'Repair Kit',desc:'Restore 30 HP',max:Infinity,apply:s=>s.p.hp=Math.min(s.stats.hp,s.p.hp+30)}
];
export function choices(s){const pool=upgrades.filter(u=>!s.evolved?.includes(u.id)&&(s.ranks[u.id]||0)<u.max&&(u.weapon?(s.ranks[u.id]||s.weapons.length<6):(u.id==='repair'||s.ranks[u.id]||upgrades.filter(v=>!v.weapon&&v.id!=='repair'&&s.ranks[v.id]).length<6)));const result=eligibleRecipes(s).slice(0,1).map(r=>r.result);const fresh=pool.filter(u=>u.weapon&&!s.ranks[u.id]);if(fresh.length&&result.length<3)result.push(fresh[(s.level-2)%fresh.length].id);while(result.length<Math.min(3,pool.length+eligibleRecipes(s).length)){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const rest=pool.filter(u=>!result.includes(u.id));let roll=s.seed/4294967296*rest.reduce((n,u)=>n+(u.weight||100),0);let picked=rest[rest.length-1];for(const u of rest){roll-=u.weight||100;if(roll<0){picked=u;break}}result.push(picked.id)}return result}
export function choose(s,id){if(!s.pending.includes(id))return false;if(eligibleRecipes(s).some(r=>r.result===id)){if(!evolve(s,id))return false;s.pending=[];checkLevel(s);return true}const u=upgrades.find(u=>u.id===id);if(!u)return false;if(id!=='repair')s.ranks[id]=(s.ranks[id]||0)+1;u.apply(s);s.pending=[];checkLevel(s);return true}
export function checkLevel(s){if(!s.pending.length&&s.p.hp>0&&s.xp>=s.nextXP){s.xp-=s.nextXP;s.level++;s.nextXP=5+3*(s.level-1);s.pending=choices(s)}}
