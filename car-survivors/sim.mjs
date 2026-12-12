import {tickShield,tickZones} from './combat-effects.mjs';
import {tickDirector} from './director.mjs';
import {dropReward,collectCrates} from './rewards.mjs';
import {baseStats,hit} from './stats.mjs';
import {SpatialGrid} from './spatial.mjs';
import {tickWeapons,tickTraps,tickShots} from './weapons.mjs';
import {checkLevel} from './upgrades.mjs';
export const INNER=82,OUTER=118,MID=100,TAU=Math.PI*2;
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function clampPoint(x,z){const a=Math.atan2(z,x),r=Math.max(INNER+1,Math.min(OUTER-1,Math.hypot(x,z)));return {x:r*Math.cos(a),z:r*Math.sin(a)}}
export function move(p,tangent,radial,dt,speed){const len=Math.hypot(tangent,radial)||1,a=Math.atan2(p.z,p.x),r=Math.hypot(p.x,p.z),n=Math.max(INNER+1,Math.min(OUTER-1,r+radial/Math.max(1,len)*speed*dt)),b=a+tangent/Math.max(1,len)*speed*dt/r;const x=n*Math.cos(b),z=n*Math.sin(b);if(Math.hypot(x-p.x,z-p.z)>1e-7)p.yaw=Math.atan2(x-p.x,z-p.z);p.x=x;p.z=z;}
export function create(seed=123){return {p:{x:MID,z:0,yaw:0,hp:100},enemies:[],shots:[],drops:[],time:0,kills:0,xp:0,spawn:0,fire:0,eventIndex:0,wave:1,scrap:0,crates:[],reward:null,victory:false,seed,level:1,nextXP:5,pending:[],stats:{...baseStats},invuln:0,revivesUsed:0,ranks:{gun:1},weapons:[{id:"gun",rank:1,cooldown:0}],mines:[],zones:[],shield:0,shieldTimer:0,shieldInitialized:false,effects:[],grid:new SpatialGrid(),build:{damage:1,interval:.27,amount:1,speed:12,magnet:3}}}
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
export function step(s,input,dt){if(s.p.hp<=0||s.pending.length||s.reward||s.victory)return;s.time+=dt;s.invuln=Math.max(0,s.invuln-dt);const p=s.p;p.hp=Math.min(s.stats.hp,p.hp+s.stats.recovery*dt);move(p,input.x,input.y,dt,s.build.speed);const a=Math.atan2(p.z,p.x);tickDirector(s,dt,INNER,OUTER);tickShield(s,dt);
let nearest=null,best=Infinity;for(const e of s.enemies){const d=Math.hypot(e.x-p.x,e.z-p.z);if(d<best){nearest=e;best=d}const dr=Math.hypot(p.x,p.z)-Math.hypot(e.x,e.z),da=wrap(a+(e.kind==="interceptor"?input.x*.12:0)-Math.atan2(e.z,e.x))*Math.hypot(e.x,e.z);e.frozen=Math.max(0,(e.frozen||0)-dt);if(!e.frozen)move(e,da/Math.max(1,Math.hypot(da,dr)),dr/Math.max(1,Math.hypot(da,dr)),dt,e.speed||5);if(e.kx||e.kz){const k=clampPoint(e.x+(e.kx||0)*dt,e.z+(e.kz||0)*dt);e.x=k.x;e.z=k.z;e.kx=(e.kx||0)*Math.exp(-8*dt);e.kz=(e.kz||0)*Math.exp(-8*dt)}if(!e.frozen&&Math.hypot(e.x-p.x,e.z-p.z)<1.8*(e.size||1))hit(s,e.contact||10)}
s.grid.rebuild(s.enemies);tickWeapons(s,s.grid,nearest,best,dt);tickTraps(s,s.grid,dt);tickZones(s,s.grid,dt);
tickShots(s,s.grid,dt,INNER,OUTER);s.enemies=s.enemies.filter(e=>{if(e.hp>0)return true;s.kills++;dropReward(s,e);return false});s.drops=s.drops.filter(d=>{if(Math.hypot(d.x-p.x,d.z-p.z)<s.build.magnet){s.xp+=(d.value||1)*s.stats.growth;return false}return true});collectCrates(s);checkLevel(s);if(s.time>=1800&&s.p.hp>0&&!s.reward&&!s.pending.length)s.victory=true}
