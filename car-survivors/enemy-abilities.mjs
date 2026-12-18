import {sound} from './audio-events.mjs';
import {emitFX} from './combat-vfx.mjs';
import {enemyHit} from './stats.mjs';
import {specialists,abilityDefs} from './enemy-data.mjs';
import {resolveSweptRoadDisplacement} from './road-sweep.mjs';
import {approach,handling} from './handling.mjs';
import {oilHandling} from './status-effects.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';

// Do not commit to a charge across an island or solid road obstacle. A
// target near the road edge is still attackable within vehicle clearance.
export function canStartCharge(road,e,p){
 if(!road||!road.contains(e,vehicleClearance(e)))return false;
 const margin=vehicleClearance(e),q=reachablePursuitTarget(road,e,p,margin);
 return !!q&&Math.hypot(q.x-p.x,q.z-p.z)<=margin+.25;
}
function finishCharge(e,blocked=false){
 e.chargeTime=0;e.chargeYaw=undefined;
 e.abilityRecovery=blocked?abilityDefs.charge.wallRecovery:abilityDefs.charge.recovery;
}

export function tickAbility(s,e,dt){
 const type=specialists[e.kind]?.ability,def=abilityDefs[type];
 if(!def||e.hp<=0||e.entry)return;
 if(e.frozen>0){
  // Ice interrupts uncommitted attacks rather than hiding a nearly expired warning.
  if(e.warning>0||e.chargeTime>0){e.warning=0;e.chargeTime=0;e.chargeYaw=undefined;e.abilityCooldown=Math.max(2,e.abilityCooldown||0);e.velocity=0}
  return;
 }
 e.abilityRecovery=Math.max(0,(e.abilityRecovery||0)-dt);
 if(e.bossWindup||e.bossRecovery>0||e.abilityRecovery>0)return;
 const d=Math.hypot(e.x-s.p.x,e.z-s.p.z);
 e.abilityCooldown=Math.max(0,(e.abilityCooldown??2)-dt);
 if(e.warning>0){
  e.warning=Math.max(0,e.warning-dt);if(e.warning>0)return;
  e.abilityCooldown=def.cooldown;
  if(type==='charge'){
   e.chargeTime=def.duration;sound(s,'enemy-charge-execute',e.x,e.z);
   emitFX(s,'rocket',e.x,e.z,{shape:'burst',radius:2,life:.25,priority:3});
  }else if(type==='bomb'){
   sound(s,'enemy-bomb-detonate',e.x,e.z);
   if(d<def.radius)enemyHit(s,'bomb',e.kind==='warden'?52:30,e);
   emitFX(s,'rocket',e.x,e.z,{shape:'burst',radius:def.radius,life:.35,priority:3});
  }else if(type==='jam'){
   if(d<def.radius)s.jamTimer=Math.max(s.jamTimer||0,2);
   sound(s,'enemy-jam',e.x,e.z);
   emitFX(s,'jam',e.x,e.z,{shape:'burst',radius:def.radius,life:.45,priority:3});
  }
  return;
 }
 if(e.chargeTime>0){e.chargeTime=Math.max(0,e.chargeTime-dt);if(!e.chargeTime)finishCharge(e);return}
 if(e.abilityCooldown>0)return;
 if(def.windup&&d<def.range){
  if(type==='charge'&&!canStartCharge(s.roadSession?.road,e,s.p)){e.abilityCooldown=.3;return}
  if(s.bossWarnings?.some(q=>q.owner===e&&q.life>0))return;
  e.warning=def.windup;e.velocity=0;
  if(type==='charge'){e.chargeYaw=Math.atan2(s.p.x-e.x,s.p.z-e.z);e.yaw=e.chargeYaw}
  sound(s,'enemy-'+type+'-warning',e.x,e.z);return;
 }
 if(type==='repair'&&d<def.range){
  const injured=[...s.grid.near(e.x,e.z,def.radius)].filter(other=>other!==e&&!other.entry&&other.hp>0&&other.hp<other.maxHP&&Math.hypot(other.x-e.x,other.z-e.z)<def.radius);
  // Prioritize proportionally damaged allies rather than grid insertion order.
  injured.sort((a,b)=>a.hp/a.maxHP-b.hp/b.maxHP||(a.trafficId||0)-(b.trafficId||0));
  for(const other of injured.slice(0,5)){
   other.hp=Math.min(other.maxHP,other.hp+Math.max(1,other.maxHP*.12));
   const dx=other.x-e.x,dz=other.z-e.z;
   emitFX(s,'repair',e.x,e.z,{shape:'line',angle:Math.atan2(dz,dx),radius:Math.hypot(dx,dz),life:.35,priority:3});
  }
  e.abilityCooldown=injured.length?def.cooldown:1;
  if(injured.length)sound(s,'enemy-repair',e.x,e.z);
 }
}
export function abilitySpeed(e){return e.warning>0||e.bossWindup?0:e.chargeTime>0?abilityDefs.charge.multiplier:e.bossRecovery>0?.55:e.abilityRecovery>0?abilityDefs.charge.recoverySpeed:1}
// Committed charges bypass homing, but not collision, handling or oil.
export function moveCommittedAbility(road,e,dt,margin){
 if(e.warning>0||e.bossWindup){e.velocity=0;return true}
 if(!(e.chargeTime>0)||!Number.isFinite(e.chargeYaw))return false;
 const h=e.handling||handling(null,e.kind),speed=(e.speed||5)*abilitySpeed(e)*oilHandling(e).speed;
 e.yaw=e.chargeYaw;e.headingReady=true;
 e.velocity=approach(e.velocity||0,speed,20*h.acceleration,dt);
 const end={x:e.x+Math.sin(e.yaw)*e.velocity*dt,z:e.z+Math.cos(e.yaw)*e.velocity*dt};
 const q=resolveSweptRoadDisplacement(road,e,end,{margin});
 Object.assign(e,q.point);e.velocity*=q.retention;
 if(q.blocked){finishCharge(e,true);e.velocity=0}
 return true;
}
