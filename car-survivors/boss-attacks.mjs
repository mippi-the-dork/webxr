import {interceptFortressShot} from './evolved-systems.mjs';
import {enemyHit} from './stats.mjs';
import {sound} from './audio-events.mjs';
import {emitFX} from './combat-vfx.mjs';
import {combatRoad} from './road-combat-geometry.mjs';
import {bossDefs,planBossAttack,bossWarningValid,clipBossRay,VOLLEY_SPEED,VOLLEY_LIFE,VOLLEY_HIT_RADIUS,VOLLEY_ROAD_RADIUS} from './boss-patterns.mjs';
export const BOSS_SHOT_CAP=96,BOSS_WARNING_CAP=24;
export function tickBossAttack(s,e,dt){
 const def=bossDefs[e.kind];if(!def||e.hp<=0||e.entry||e.frozen>0)return;
 e.bossCooldown=Math.max(0,(e.bossCooldown??3)-dt);
 e.bossRecovery=Math.max(0,(e.bossRecovery||0)-dt);
 if(e.bossWindup||e.bossRecovery>0||e.warning>0||e.chargeTime>0||e.abilityRecovery>0||e.bossCooldown>0||Math.hypot(e.x-s.p.x,e.z-s.p.z)>def.range)return;
 const warnings=s.bossWarnings??=[];
 if(warnings.length>=BOSS_WARNING_CAP)return;
 const plan=planBossAttack(s,e);
 // Admit the complete pattern atomically. No silent missing barrels or circles.
 if(!plan.length||warnings.length+plan.length>BOSS_WARNING_CAP)return;
 const missiles=plan.filter(q=>q.kind==='volley').length;
 if(missiles&&((s.bossShots?.length||0)+warnings.filter(q=>q.kind==='volley').length+missiles>BOSS_SHOT_CAP))return;
 warnings.push(...plan);e.bossWindup=true;e.velocity=0;e.bossCooldown=def.interval;
 s.metrics.bossWarnings=(s.metrics.bossWarnings||0)+plan.length;
 s.metrics.bossPatterns=(s.metrics.bossPatterns||0)+1;
 sound(s,e.kind==='overlord'?'enemy-volley-warning':'enemy-artillery-warning',e.x,e.z);
}
function bossHit(s,source,damage,origin,attacker=origin){
 const before=s.metrics.damageTaken;if(enemyHit(s,source,damage,origin,attacker)){s.metrics.bossHits=(s.metrics.bossHits||0)+1;s.metrics.bossDamage=(s.metrics.bossDamage||0)+s.metrics.damageTaken-before}
}
export function tickBossProjectiles(s,dt){
 const shots=s.bossShots??=[],warnings=s.bossWarnings||[];
 if(!shots.length&&!warnings.length)return;
 const road=combatRoad(s),released=new Map(),owners=new Map();
 for(const q of warnings){
  if(q.recycledAt===q.owner.recycledAt)owners.set(q.owner,q.recovery||1);
  if(!bossWarningValid(q)){q.life=0;continue}
  const before=q.life;q.life-=dt;
  if(q.telegraphDuration&&before>q.telegraphDuration+1e-8&&q.life<=q.telegraphDuration+1e-8&&q.life>1e-9)sound(s,'enemy-artillery-warning',q.x,q.z);
  if(q.life>1e-9)continue;
  q.life=0;
  if(q.kind==='artillery'){
   s.metrics.bossArtillery=(s.metrics.bossArtillery||0)+1;
   if(Math.hypot(s.p.x-q.x,s.p.z-q.z)<q.radius)bossHit(s,'artillery',q.damage,q,q.owner);
   emitFX(s,'rocket',q.x,q.z,{shape:'burst',radius:q.radius,life:.5,priority:3});sound(s,'explosion',q.x,q.z,{radius:q.radius,boss:true});
  }else if(q.kind==='volley'&&shots.length<BOSS_SHOT_CAP){
   const shot={x:q.owner.x,z:q.owner.z,vx:Math.cos(q.angle)*VOLLEY_SPEED,vz:Math.sin(q.angle)*VOLLEY_SPEED,damage:q.damage,life:VOLLEY_LIFE,owner:q.owner};
   shots.push(shot);released.set(shot,Math.max(0,dt-before));
   s.metrics.bossMissiles=(s.metrics.bossMissiles||0)+1;
   sound(s,'enemy-volley-fire',q.owner.x,q.owner.z);
  }
 }
 s.bossWarnings=warnings.filter(q=>q.life>0);
 const active=new Set(s.bossWarnings.map(q=>q.owner));
 for(const [owner,recovery] of owners)if(!active.has(owner)){owner.bossWindup=false;owner.bossRecovery=Math.max(owner.bossRecovery||0,recovery)}
 for(const q of shots){
  const from={x:q.x,z:q.z},elapsed=Math.min(q.life,released.has(q)?released.get(q):dt);
  const clip=clipBossRay(road,from,{x:q.x+q.vx*elapsed,z:q.z+q.vz*elapsed});
  q.x=clip.end.x;q.z=clip.end.z;q.life-=elapsed;
  if(!road.contains(from,VOLLEY_ROAD_RADIUS)){q.life=0;continue}
  if(interceptFortressShot(s,from,q)){q.life=0;continue}
  const dx=q.x-from.x,dz=q.z-from.z,f=Math.max(0,Math.min(1,((s.p.x-from.x)*dx+(s.p.z-from.z)*dz)/Math.max(.0001,dx*dx+dz*dz)));
  if(Math.hypot(s.p.x-from.x-dx*f,s.p.z-from.z-dz*f)<VOLLEY_HIT_RADIUS){bossHit(s,'missile',q.damage,{x:from.x-q.vx,z:from.z-q.vz},q.owner);q.life=0;emitFX(s,'rocket',q.x,q.z,{shape:'burst',radius:1.5,life:.25,priority:3})}
  if(clip.blocked)q.life=0;
 }
 s.bossShots=shots.filter(q=>q.life>1e-9);
}
