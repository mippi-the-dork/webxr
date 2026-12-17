import {launchAsphaltDiscs,beginOvercharge,spawnSingularity} from './evolution-finisher.mjs';
import {sound} from './audio-events.mjs';
import {emitFX} from './combat-vfx.mjs';
import {damageEnemy} from './combat-effects.mjs';
import {resolveSweptRoadDisplacement} from './road-sweep.mjs';
import {combatRoad,combatPoint} from './road-combat-geometry.mjs';
export const SENTRY_CAP=24;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const near=(grid,p,r)=>[...grid.near(p.x,p.z,r)].filter(e=>e.hp>0&&dist(e,p)<=r);
function pulse(s,grid,w,v,p,kind){for(const e of near(grid,p,v.radius))damageEnemy(e,v.damage,p.x,p.z,kind==='revenge'?8:0,s,w.id);emitFX(s,kind,p.x,p.z,{shape:'burst',radius:v.radius,life:.3})}
export function specialTrigger(s,w,v,kind,dt){if(kind==='distance'){w.charge=(w.charge||0)+(s.travelDelta||0)*(s.stats.distanceCharge||1);if(w.charge<v.interval)return false;w.charge%=v.interval;return true}if(kind==='charge'){if((w.mechanicId||w.id)==='overcharge'&&(w.activeField?.life>0||(s.p.velocity||0)<v.fieldSpeed))return false;w.charge=(w.charge||0)+dt*Math.min(1.5,(s.p.velocity||0)/12)*(s.stats.energyCharge||1);if(w.charge<v.interval)return false;w.charge=0;return true}if(kind==='revenge'){const total=s.metrics?.damageTaken||0;if(w.lastDamage===undefined){w.lastDamage=total;return false}if(w.cooldown>0){w.cooldown-=dt;return false}const n=total-w.lastDamage;if(n*(s.stats.revengeGain||1)<4)return false;w.lastDamage=total;return true}return null}
const ESCORT_CLEARANCE=.8,ESCORT_SPACING=3.4;
export function escortTarget(p,slot){
 const side=slot%2?1:-1,back=4+Math.floor(slot/2)*3.8,lateral=side*2.2;
 return {x:p.x-Math.sin(p.yaw)*back+Math.cos(p.yaw)*lateral,z:p.z-Math.cos(p.yaw)*back-Math.sin(p.yaw)*lateral};
}
function spawnEscort(s,slot){
 const road=combatRoad(s),p=s.p,others=s.sentries.filter(q=>q.mobile&&q.life>0);
 const valid=q=>road.contains(q,ESCORT_CLEARANCE)&&dist(q,p)>=ESCORT_SPACING&&others.every(o=>dist(o,q)>=ESCORT_SPACING);
 const desired=escortTarget(p,slot);if(valid(desired))return desired;
 // A tight road edge may prevent using the nominal formation point.
 for(let r=4;r<=20;r+=4)for(let i=0;i<12;i++){
  const a=p.yaw+Math.PI+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/6,q={x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r};
  if(valid(q))return q;
 }
 return null;
}
function turnToward(yaw,target,limit){const d=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));return yaw+Math.max(-limit,Math.min(limit,d))}
function moveEscort(s,q,dt){
 const p=s.p,road=combatRoad(s),target=escortTarget(p,q.formation),dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);
 if(d<.15)return;
 const speed=Math.max(8,(p.velocity||0)+5),step=Math.min(d,speed*dt),angle=Math.atan2(dx,dz);
 // Collision sweeps keep the entire chassis motion on the authored road.
 // Try alternate steering when the nominal slot is behind another escort.
 let best=null,bestScore=0;
 const others=s.sentries.filter(o=>o!==q&&o.mobile&&o.life>0);
 for(const offset of [0,.65,-.65,1.2,-1.2]){
  const a=angle+offset,end={x:q.x+Math.sin(a)*step,z:q.z+Math.cos(a)*step};
  const next=resolveSweptRoadDisplacement(road,q,end,{margin:ESCORT_CLEARANCE}).point;
  if(others.some(o=>dist(o,next)<Math.min(ESCORT_SPACING,dist(o,q))-1e-5)||dist(p,next)<Math.min(ESCORT_SPACING,dist(p,q))-1e-5)continue;
  const score=d-dist(next,target);if(score>bestScore){best=next;bestScore=score}if(offset===0&&score>=step*.95)break;
 }
 if(best){q.yaw=turnToward(q.yaw,Math.atan2(best.x-q.x,best.z-q.z),5*dt);q.x=best.x;q.z=best.z}
}
export function activateNew(s,grid,w,v,kind){const p=s.p,id=w.mechanicId||w.id;if(id==='asphalt-reaper'){launchAsphaltDiscs(s,w,v);return true}if(id==='overcharge'){beginOvercharge(s,w,v);return true}if(id==='singularity'){spawnSingularity(s,w,v);return true}if(kind==='distance'){const a={x:p.x+Math.sin(p.yaw)*v.radius*.7,z:p.z+Math.cos(p.yaw)*v.radius*.7};pulse(s,grid,w,v,a,kind);return true}if(kind==='charge'||kind==='revenge'){pulse(s,grid,w,v,p,kind);return true}if(kind==='sentry'){
 s.sentries??=[];const mobile=(w.mechanicId||w.id)==='gun-nest';
 for(let i=0;i<v.count;i++){
  const used=new Set(s.sentries.filter(q=>q.mobile&&q.life>0).map(q=>q.formation));let formation=0;while(used.has(formation))formation++;
  const a=p.yaw+i*2.4,q=mobile?spawnEscort(s,formation):combatPoint(s,p.x+Math.sin(a)*2,p.z+Math.cos(a)*2);
  if(q){if(s.sentries.length>=SENTRY_CAP)s.sentries.shift();s.sentries.push({...q,source:w.id,life:v.life,damage:v.damage,radius:v.radius,cooldown:0,deployedAt:s.time,mobile,formation,yaw:p.yaw,turretYaw:p.yaw});}
 }
 return true
}if(kind==='chain'){
 const hit=new Set(),range=v.radius*(s.stats.chainReach||1),budget=Math.min(40,v.count);
 function jump(at){const e=near(grid,at,range).filter(x=>!hit.has(x)).sort((a,b)=>dist(a,at)-dist(b,at))[0];if(!e)return null;hit.add(e);emitFX(s,kind,at.x,at.z,{shape:'beam',angle:Math.atan2(e.z-at.z,e.x-at.x),radius:dist(e,at),life:.22,width:.2});damageEnemy(e,v.damage,at.x,at.z,0,s,w.id);return e}
 const first=jump(p);if(!first)return true;
 // One junction, then round-robin continuation of each distinct branch.
 const branches=[];for(let i=0;i<(v.branchCount||1)&&hit.size<budget;i++){const e=jump(first);if(e)branches.push(e)}
 while(branches.length&&hit.size<budget){for(let i=0;i<branches.length&&hit.size<budget;){const e=jump(branches[i]);if(e){branches[i]=e;i++}else branches.splice(i,1)}}
 return true
}if(kind==='mark'){for(const e of near(grid,p,26).filter(e=>!e.wreckMark).sort((a,b)=>dist(a,p)-dist(b,p)).slice(0,v.count)){e.wreckMark={source:w.id,life:v.life,damage:v.damage*(s.stats.markBlast||1),radius:v.radius,...(id==='mass-extinction'?{generations:v.markGenerations,spreadRadius:v.markSpread,budget:{remaining:v.markBudget}}:{})};emitFX(s,kind,e.x,e.z,{shape:'burst',radius:1.4,life:.35})}return true}if(kind==='vortex'){const at=combatPoint(s,p.x+Math.sin(p.yaw)*4,p.z+Math.cos(p.yaw)*4);for(const e of near(grid,at,v.radius)){const d=dist(e,at)||1,k=(e.crate?3:13)*(s.stats.vortexForce||1);damageEnemy(e,v.damage,at.x,at.z,0,s,w.id);e.kx=(e.kx||0)+(at.x-e.x)/d*k;e.kz=(e.kz||0)+(at.z-e.z)/d*k}emitFX(s,kind,at.x,at.z,{shape:'burst',radius:v.radius,life:.35});return true}return false}
export function tickSentries(s,grid,dt){for(const q of s.sentries||[]){q.life-=dt;q.cooldown-=dt;if(q.life<=0)continue;if(q.mobile)moveEscort(s,q,dt);if(q.coordinated&&(q.burst<=0||q.burstUntil<(s.evolutionClock||0)))continue;if(q.cooldown>0)continue;const e=near(grid,q,q.radius).filter(e=>!q.coordinated||!q.burstAnchor||dist(e,q.burstAnchor)<=q.radius).sort((a,b)=>dist(a,q)-dist(b,q))[0];if(!e)continue;q.turretYaw=Math.atan2(e.x-q.x,e.z-q.z);if(!q.mobile)q.yaw=q.turretYaw;damageEnemy(e,q.damage,q.x,q.z,0,s,q.source);emitFX(s,'sentry',q.x,q.z,{shape:'line',angle:Math.atan2(e.z-q.z,e.x-q.x),radius:dist(e,q),life:.12});sound(s,'sentry-fire',q.x,q.z);if(q.coordinated){q.burst--;q.cooldown=q.fireInterval}else q.cooldown=q.fireInterval=.5/(s.stats.sentryRate||1)}s.sentries=(s.sentries||[]).filter(q=>q.life>0)}
export function tickWreckMarks(s,grid,dt){for(const e of s.enemies){const m=e.wreckMark;if(!m)continue;m.life-=dt;if(m.life<=0)delete e.wreckMark}for(let pass=0;pass<8;pass++){let count=0;for(const e of s.enemies){const m=e.wreckMark;if(!m||e.hp>0)continue;delete e.wreckMark;count++;if(m.triggerOnly)continue;for(const other of near(grid,e,m.radius))damageEnemy(other,m.damage,e.x,e.z,5,s,m.source);if(m.generations>0&&m.budget.remaining>0){for(const other of near(grid,e,m.spreadRadius).filter(o=>!o.wreckMark&&!o.entry).sort((a,b)=>dist(a,e)-dist(b,e))){if(m.budget.remaining<=0)break;m.budget.remaining--;other.wreckMark={...m,life:Math.max(2,m.life),generations:m.generations-1,damage:m.damage*.6,radius:m.radius*.85};emitFX(s,'mark',other.x,other.z,{shape:'beam',angle:Math.atan2(e.z-other.z,e.x-other.x),radius:dist(e,other),life:.3,width:.18})}}emitFX(s,'rocket',e.x,e.z,{shape:'burst',radius:m.radius,life:.3});sound(s,'explosion',e.x,e.z,{radius:m.radius})}if(!count)break}}
