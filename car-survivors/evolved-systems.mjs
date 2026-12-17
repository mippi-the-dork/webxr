import {weaponStats} from './weapon-data.mjs';
import {orbitPoint} from './deployable-art.mjs';
// Persistent evolution mechanics, bounded independently of enemy count.
import {emitFX} from './combat-vfx.mjs';
import {damageEnemy} from './combat-effects.mjs';
import {freezeFromWeapon,healFromWeapon} from './telemetry.mjs';
import {combatPoint} from './road-combat-geometry.mjs';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function segmentDistance(p,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/Math.max(.0001,dx*dx+dz*dz)));
 return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);
}
function line(s,kind,a,b,life,width=.18){emitFX(s,kind,a.x,a.z,{shape:'line',angle:Math.atan2(b.z-a.z,b.x-a.x),radius:distance(a,b),life,width})}
export function leaveColdCorridor(s,w,v,forward){
 const a={x:s.p.x,z:s.p.z},b=combatPoint(s,a.x+Math.cos(forward)*v.radius,a.z+Math.sin(forward)*v.radius,.01,a),zones=s.coldCorridors??=[];
 if(zones.length>=12)zones.shift();
 zones.push({a,b,life:v.life,width:v.coldWidth,freeze:v.freezeDuration,damage:v.shatterDamage,source:w.id});
}
export function plantThunderNode(s,w,v,e){
 const nodes=s.thunderNodes??=[],black=(w.mechanicId||w.id)==='black-thunder';
 const matching=nodes.filter(n=>n.source===w.id&&n.black===black);
 // Refresh a nearby station, rather than fill the budget with coincident nodes.
 const existing=matching.find(n=>distance(n,e)<1.5);
 const data={x:e.x,z:e.z,life:v.nodeLife,range:v.linkRange,width:v.linkWidth,damage:v.damage*.35,black,shatter:v.shatterDamage,source:w.id};
 if(existing)Object.assign(existing,data);
 else{if(matching.length>=v.nodeCap)nodes.splice(nodes.indexOf(matching[0]),1);if(nodes.length>=32)nodes.shift();nodes.push(data)}
}
export function tickEvolvedSystems(s,grid,dt){
 s.evolutionClock=(s.evolutionClock||0)+dt;
 for(const blade of s.repairBlades||[]){
  blade.life-=dt;
  const dx=s.p.x-blade.x,dz=s.p.z-blade.z,d=Math.hypot(dx,dz);
  if(blade.life<=0||s.p.hp<=0)continue;
  if(d<=blade.speed*dt+.5){healFromWeapon(s,blade.source,blade.recovery);emitFX(s,'repair',s.p.x,s.p.z,{shape:'burst',radius:2,life:.25});blade.life=0;continue}
  const old={x:blade.x,z:blade.z};blade.x+=dx/d*blade.speed*dt;blade.z+=dz/d*blade.speed*dt;
  line(s,'bloodsteel',old,blade,.15,.4);
 }
 s.repairBlades=(s.repairBlades||[]).filter(b=>b.life>0);
 const now=s.evolutionClock,cold=s.coldCorridors??=[],nodes=s.thunderNodes??=[];
 s.evolutionVisual=(s.evolutionVisual||0)-dt;const visual=s.evolutionVisual<=0;if(visual)s.evolutionVisual=.15;
 const locks=s.coldLocks??=new WeakMap();
 for(const c of cold){
  c.life-=dt;if(c.life<=0)continue;
  if(visual)line(s,'frost-corridor',c.a,c.b,.19,c.width);
  for(const e of grid.near((c.a.x+c.b.x)/2,(c.a.z+c.b.z)/2,distance(c.a,c.b)/2+c.width)){
   if(e.hp<=0||segmentDistance(e,c.a,c.b)>c.width*.5)continue;
   if((locks.get(e)||0)>now)continue;
   const resistance=e.crate||['boss','warden','overlord'].includes(e.kind)?.35:e.kind==='elite'?.65:1;
   if(e.frozen>0)damageEnemy(e,c.damage,c.a.x,c.a.z,0,s,c.source);
   const duration=c.freeze*resistance;freezeFromWeapon(s,c.source,e,duration);
   locks.set(e,now+duration+1.25);
  }
 }
 s.coldCorridors=cold.filter(c=>c.life>0);
 for(const n of nodes){n.life-=dt;if(visual&&n.life>0)emitFX(s,'tesla',n.x,n.z,{shape:'burst',radius:.7,life:.19})}
 s.thunderNodes=nodes.filter(n=>n.life>0);
 s.thunderTick=(s.thunderTick||0)-dt;const pulse=s.thunderTick<=0;if(pulse)s.thunderTick=.5;
 if(!visual&&!pulse)return;
 const hit=new Map(),shatterLocks=s.thunderLocks??=new WeakMap();
 for(let i=0;i<s.thunderNodes.length;i++)for(let j=i+1;j<s.thunderNodes.length;j++){
  const a=s.thunderNodes[i],b=s.thunderNodes[j],d=distance(a,b);
  if(a.source!==b.source||a.black!==b.black||d>Math.min(a.range,b.range)||d<.01)continue;
  if(visual)line(s,a.black?'frost-corridor':'chain',a,b,.19,a.width*.45);
  if(!pulse)continue;
  let seen=hit.get(a.source);if(!seen)hit.set(a.source,seen=new Set());
  for(const e of grid.near((a.x+b.x)/2,(a.z+b.z)/2,d/2+a.width)){
   if(e.hp<=0||seen.has(e)||segmentDistance(e,a,b)>a.width*.5)continue;
   seen.add(e);damageEnemy(e,a.damage,a.x,a.z,0,s,a.source);
   if(!a.black||e.hp<=0||(shatterLocks.get(e)||0)>now)continue;
   if(e.frozen>0){e.frozen=0;shatterLocks.set(e,now+2);damageEnemy(e,a.shatter,e.x,e.z,0,s,a.source);emitFX(s,'cryo',e.x,e.z,{shape:'burst',radius:2,life:.3})}
   else freezeFromWeapon(s,a.source,e,e.crate||['boss','warden','overlord'].includes(e.kind)?.4:1);
  }
 }
}
export function spendLifeReserve(s,w,v){
 const repair=Math.min(w.reserve||0,Math.max(0,s.stats.hp-s.p.hp));
 if(repair>0&&s.p.hp>0){w.reserve-=repair;healFromWeapon(s,w.id,repair);emitFX(s,'repair',s.p.x,s.p.z,{shape:'burst',radius:2,life:.25})}
}

// Each orbiting drone has a finite interception recharge. Only moving hostile
// projectiles are intercepted; artillery impacts and contact damage are not.
export function interceptFortressShot(s,from,to){
 const w=s.weapons.find(w=>w.id==='fortress');if(!w||s.engine==='off'||s.engine==='cranking')return false;
 const v=weaponStats(w.id,w.rank,s.stats),ready=s.fortressReady??=[],now=s.evolutionClock||0;
 for(let i=0;i<v.count;i++){
  if((ready[i]||0)>now)continue;
  const q=orbitPoint(s.p,v,s.time,i);
  if(segmentDistance(q,from,to)>v.interceptRadius)continue;
  ready[i]=now+v.interceptRecharge;line(s,'drone',q,to,.18,.3);return true;
 }
 return false;
}

export function releaseRepairBlade(s,w,v,e){const blades=s.repairBlades??=[];if(blades.length>=24)return false;blades.push({x:e.x,z:e.z,source:w.id,recovery:v.recovery,speed:v.returnSpeed,life:3});return true}
