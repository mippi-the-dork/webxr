// Stateful individual evolutions. All lists have finite capacity and use
// ordinary projectile, damage, and road displacement systems.
import {createRailWave,advanceRailWave} from './rail-wave.mjs';
import {combatRoad} from './road-combat-geometry.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
import {resolveSweptRoadDisplacement} from './road-sweep.mjs';
import {damageEnemy} from './combat-effects.mjs';
import {weaponStats} from './weapon-data.mjs';
import {emitFX} from './combat-vfx.mjs';
import {sound} from './audio-events.mjs';
import {noteActivation,noteCondition} from './weapon-feedback.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const liveNear=(grid,p,r)=>[...grid.near(p.x,p.z,r)].filter(e=>e.hp>0&&!e.entry&&dist(e,p)<=r);
const resist=e=>e.crate||['boss','warden','overlord'].includes(e.kind)?.25:e.kind==='elite'?.55:1;
export function launchAsphaltDiscs(s,w,v){
 const discs=s.asphaltDiscs??=[],forward=Math.PI/2-s.p.yaw;
 for(let i=0;i<v.discCount&&discs.length<24;i++){
  const wave=createRailWave(s,{radius:v.radius,waveSpeed:v.discSpeed,waveWidth:v.discWidth,damage:v.damage},w.id,forward,true);
  discs.push({...wave,delay:i*.2,life:v.radius/v.discSpeed+1+i*.2});
 }
}
function tickDiscs(s,grid,dt){
 for(const d of s.asphaltDiscs||[]){
  d.life-=dt;d.delay-=dt;if(d.life<=0||d.delay>0)continue;
  advanceRailWave(s,d,dt,at=>{
   for(const e of liveNear(grid,at,at.width))if(!at.hits.has(e)){at.hits.add(e);damageEnemy(e,at.damage,at.x,at.z,2,s,at.source)}
  });
  emitFX(s,'asphalt-disc',d.x,d.z,{shape:'front',radius:d.width,life:.08,width:.18,refreshKey:d});
 }
 s.asphaltDiscs=(s.asphaltDiscs||[]).filter(d=>d.remaining>1e-6&&d.life>0);
}
export function beginOvercharge(s,w,v){
 if(w.activeField?.life>0)return false;
 const fields=s.overchargeFields??=[];if(fields.length>=8)return false;
 const q={source:w.id,owner:w,life:v.fieldDuration,max:v.radius,radius:v.radius*.35,growth:v.fieldGrowth,minSpeed:v.fieldSpeed,damage:v.damage*.32,timer:0};
 fields.push(q);w.activeField=q;w.charge=0;return true;
}
function tickOvercharge(s,grid,dt){
 for(const q of s.overchargeFields||[]){
  if((s.p.velocity||0)<q.minSpeed||s.engine==='off'||s.engine==='cranking'){q.life=0;continue}
  q.life-=dt;if(q.life<=0)continue;
  q.radius=Math.min(q.max,q.radius+q.growth*dt);q.timer-=dt;
  if(q.timer<=0){q.timer=.3;for(const e of liveNear(grid,s.p,q.radius))damageEnemy(e,q.damage,s.p.x,s.p.z,0,s,q.source)}
  emitFX(s,'overcharge-field',s.p.x,s.p.z,{shape:'front',radius:q.radius,life:.06,refreshKey:q});
 }
 s.overchargeFields=(s.overchargeFields||[]).filter(q=>q.life>0);
}
export function accumulatePayback(s,amount,origin){
 const w=s.weapons.find(w=>w.id==='payback');if(!w||!(amount>0))return;
 const v=weaponStats(w.id,w.rank,s.stats);
 if(!(w.debt>0)){w.debtDelay=v.debtDelay;w.debtDelayTotal=v.debtDelay}
 w.debt=Math.min(v.debtCap,(w.debt||0)+amount*(s.stats.revengeGain||1));
 if(origin){w.debtOrigin={x:origin.x,z:origin.z};w.debtTarget=origin.hp!==undefined?origin:null}
}
export function releasePayback(s,grid,w,v,dt,fire){
 w.debtDelay=Math.max(0,(w.debtDelay||0)-dt);
 noteCondition(w,w,'debt',v.debtThreshold,s);
 if((w.debt||0)<v.debtThreshold||w.debtDelay>0||s.shots.length>=1000)return false;
 const p=s.p,pool=liveNear(grid,p,v.radius);
 const target=pool.includes(w.debtTarget)?w.debtTarget:pool.sort((a,b)=>dist(a,w.debtOrigin||p)-dist(b,w.debtOrigin||p))[0];
 if(!target)return false;
 const charge=w.debt,angle=Math.atan2(target.z-p.z,target.x-p.x);
 fire(s,angle,{...v,speed:v.boltSpeed,life:2,radius:.85,damage:v.damage+charge*v.debtRatio,pierce:0},'payback-bolt',w.id,p);
 emitFX(s,'revenge',p.x,p.z,{shape:'beam',angle,radius:2,life:.2,width:.3});
 w.debt=0;w.debtTarget=null;w.debtOrigin=null;noteActivation(w,w,s.time,0);noteCondition(w,w,'debt',v.debtThreshold,s);
 sound(s,'revenge',p.x,p.z,{weapon:w.id,mechanic:w.id,advanced:true,count:1});return true;
}
export function spawnSingularity(s,w,v){
 const anchors=s.singularities??=[];if(anchors.length>=12)return false;
 const p=s.p,road=combatRoad(s),a=reachablePursuitTarget(road,p,{x:p.x+Math.sin(p.yaw)*4,z:p.z+Math.cos(p.yaw)*4},.1);
 if(!a)return false;
 anchors.push({...a,dx:Math.sin(p.yaw),dz:Math.cos(p.yaw),life:v.anchorLife,radius:v.radius,force:v.anchorForce*(s.stats.vortexForce||1),speed:v.anchorSpeed,damage:v.damage,source:w.id});
 return true;
}
function tickSingularities(s,grid,dt){
 for(const a of s.singularities||[]){
  a.life-=dt;
  if(a.life>0){
   const q=resolveSweptRoadDisplacement(combatRoad(s),a,{x:a.x+a.dx*a.speed*dt,z:a.z+a.dz*a.speed*dt},{margin:.1});
   if(!q.invalidStart){a.x=q.point.x;a.z=q.point.z}if(q.blocked)a.speed=0;
   for(const e of liveNear(grid,a,a.radius)){
    const d=dist(e,a);if(d<.6)continue;const k=a.force*resist(e)*Math.min(1,dt*8);
    e.kx=Math.max(-30,Math.min(30,(e.kx||0)+(a.x-e.x)/d*k));e.kz=Math.max(-30,Math.min(30,(e.kz||0)+(a.z-e.z)/d*k));
   }
   emitFX(s,'vortex',a.x,a.z,{shape:'burst',radius:a.radius,life:.12,refreshKey:a});
  }else{
   for(const e of liveNear(grid,a,a.radius))damageEnemy(e,a.damage,a.x,a.z,0,s,a.source);
   emitFX(s,'singularity-collapse',a.x,a.z,{shape:'burst',radius:a.radius,life:.35});
   sound(s,'vortex',a.x,a.z,{weapon:a.source,mechanic:'singularity',advanced:true,count:1});
  }
 }
 s.singularities=(s.singularities||[]).filter(a=>a.life>0);
}
export function beginSunburst(s,w,v){
 const queues=s.sunburstQueues??=[];if(queues.length>=8||queues.some(q=>q.owner===w))return false;
 queues.push({owner:w,source:w.id,stats:{...v},index:0,delay:0,phase:(w.phase=(w.phase||0)+.37)});return true;
}
export function tickSunburst(s,dt,fire){
 for(const q of s.sunburstQueues||[]){
  q.delay-=dt;if(q.delay>0)continue;
  const v=q.stats,flare=q.index%2===0,count=Math.max(1,Math.floor(v.count)),phase=q.phase+q.index*Math.PI/count;
  for(let i=0;i<count;i++)fire(s,phase+i*Math.PI*2/count,{...v,speed:v.speed*(flare?.55:1.5),life:v.life*(flare?1.4:.75),damage:v.damage*(flare?.7:.5),pierce:flare?1:v.pierce+(s.stats.radialPierce||0),radius:flare?v.radius*1.35:v.radius*.7},flare?'sun-flare':'sun-spark',q.source);
  emitFX(s,flare?'sun-flare':'sun-spark',s.p.x,s.p.z,{shape:'burst',radius:3,life:.2});
  sound(s,'radial',s.p.x,s.p.z,{weapon:q.source,mechanic:'sunburst',advanced:true,count});
  q.index++;q.delay=v.waveSpacing;
 }
 s.sunburstQueues=(s.sunburstQueues||[]).filter(q=>q.index<q.stats.waveCount);
}
export function tickFinisherSystems(s,grid,dt){tickDiscs(s,grid,dt);tickOvercharge(s,grid,dt);tickSingularities(s,grid,dt)}
