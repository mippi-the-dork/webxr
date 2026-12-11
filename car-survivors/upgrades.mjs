import {weapons} from './weapons.mjs';
export const upgrades=[
...weapons.map(w=>({id:w.id,name:w.name,desc:w.desc,max:w.max,weapon:true,apply:s=>{const existing=s.weapons.find(v=>v.id===w.id);if(existing)existing.rank++;else s.weapons.push({id:w.id,rank:1,cooldown:0})}})),
{id:'damage',name:'High-Caliber Rounds',desc:'+1 damage per hit',max:5,apply:s=>s.build.damage++},
{id:'rate',name:'Quick Loader',desc:'15% shorter firing interval',max:5,apply:s=>s.build.interval*=.85},
{id:'amount',name:'Twin Mount',desc:'+1 projectile per burst',max:3,apply:s=>s.build.amount++},
{id:'speed',name:'Turbocharger',desc:'+10% movement speed',max:5,apply:s=>s.build.speed*=1.1},
{id:'magnet',name:'Salvage Magnet',desc:'+25% pickup radius',max:5,apply:s=>s.build.magnet*=1.25},
{id:'repair',name:'Repair Kit',desc:'Restore 30 HP',max:Infinity,apply:s=>s.p.hp=Math.min(100,s.p.hp+30)}
];
export function choices(s){const pool=upgrades.filter(u=>(s.ranks[u.id]||0)<u.max&&(u.weapon?(s.ranks[u.id]||s.weapons.length<6):(u.id==='repair'||s.ranks[u.id]||upgrades.filter(v=>!v.weapon&&v.id!=='repair'&&s.ranks[v.id]).length<6)));const result=[];const fresh=pool.filter(u=>u.weapon&&!s.ranks[u.id]);if(fresh.length)result.push(fresh[(s.level-2)%fresh.length].id);while(result.length<Math.min(3,pool.length)){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const rest=pool.filter(u=>!result.includes(u.id));result.push(rest[s.seed%rest.length].id)}return result}
export function choose(s,id){if(!s.pending.includes(id))return false;const u=upgrades.find(u=>u.id===id);if(!u)return false;s.ranks[id]=(s.ranks[id]||0)+1;u.apply(s);s.pending=[];checkLevel(s);return true}
export function checkLevel(s){if(!s.pending.length&&s.p.hp>0&&s.xp>=s.nextXP){s.xp-=s.nextXP;s.level++;s.nextXP=5+3*(s.level-1);s.pending=choices(s)}}
