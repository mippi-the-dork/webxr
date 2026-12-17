import {tickCompositeEffects} from './composite-combat.mjs';
import {tickFinisherSystems} from './evolution-finisher.mjs';
import {linkGang,layBlackIce,tickBlackIce,tickChainGroups} from './evolution-traffic.mjs';
import {leaveColdCorridor,tickEvolvedSystems,releaseRepairBlade} from './evolved-systems.mjs';
import {noteDamage} from './damage-feedback.mjs';
import {CRYO_DOT,BOOST_DOT,cleaverDot} from './damage-footprint.mjs';
import {applyOil} from './status-effects.mjs';
import {layFuelTrail,tickFuelTrails} from './fuel-trail.mjs';
import {sound} from './audio-events.mjs';
import {emitFX,muzzleFX} from './combat-vfx.mjs';
import {recordDamage,freezeFromWeapon} from './telemetry.mjs';
import {combatPoint} from './road-combat-geometry.mjs';
import {hitProps} from './pickups.mjs';
import {createRailWave,advanceRailWave,waveContains} from './rail-wave.mjs';
import {weaponStats} from './weapon-data.mjs';
const TAU=Math.PI*2;
export function visual(s,x,z,radius,kind,life=.25){if(s.effects.length<200)s.effects.push({x,z,radius,kind,life,total:life})}
export function damageEnemy(e,damage,x,z,impulse=0,s=null,id=null){if(e.hp<=0)return false;const before=e.hp;e.hp-=damage*(1-Math.min(.8,e.armor||0));noteDamage(e,before);if(s)recordDamage(s,id,before,e.hp);const dx=e.x-x,dz=e.z-z,d=Math.hypot(dx,dz);if(d>1e-6&&impulse>0){const resistance=e.kind==='boss'?.9:e.kind==='elite'?.65:e.kind==='truck'?.4:0;const k=impulse*(1-resistance);e.kx=(e.kx||0)+dx/d*k;e.kz=(e.kz||0)+dz/d*k}return true}
export function tickShield(s,dt){const w=s.weapons.find(w=>w.id==='aegis')||s.weapons.find(w=>w.id==='shield');if(!w){s.shield=0;s.shieldTimer=0;return}const v=weaponStats(w.id,w.rank,s.stats);if(!s.shieldInitialized){s.shield=v.count;s.shieldInitialized=true;s.shieldTimer=v.interval}if(s.shield>=v.count){s.shieldTimer=v.interval;return}s.shieldTimer-=dt;if(s.shieldTimer<=0){s.shield++;s.shieldTimer=v.interval;s.shieldFeedback={kind:'restore',time:s.time};sound(s,'shield-restore');}}
export function activateSpecial(s,grid,w,v,kind,nearest){
 const p=s.p,forward=Math.PI/2-p.yaw,id=w.mechanicId||w.id;
 if(id==='nitro-wrath'&&w.id==='nitro-wrath')return true;
 if(id==='chain-gang'){linkGang(s,grid,w,v);return true}
 if(id==='black-ice'){layBlackIce(s,w,v,forward);return true}
 if(kind==='rail'){s.railWaves??=[];if(s.railWaves.length<24)s.railWaves.push(createRailWave(s,v,w.id,forward,(w.mechanicId||w.id)==='dead-rail'));return true}
 if(kind==='repulsor'&&(w.mechanicId||w.id)==='shock-front'){s.shockFronts??=[];if(s.shockFronts.length<24)s.shockFronts.push({x:p.x,z:p.z,radius:0,max:v.radius,speed:v.frontSpeed,damage:v.damage,impulse:v.frontImpulse,source:w.id,hits:new Set()});return true}
 if(['boost-arc','repulsor','harpoon'].includes(kind)){const candidates=[...grid.near(p.x,p.z,v.radius)].filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<=v.radius);if(kind==='harpoon'){candidates.sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z));for(const e of candidates.slice(0,v.count)){const dx=p.x-e.x,dz=p.z-e.z,d=Math.hypot(dx,dz)||1;damageEnemy(e,v.damage,p.x,p.z,0,s,w.id);if(e.hp>0){const k=e.crate?4:16;e.kx=(e.kx||0)+dx/d*k;e.kz=(e.kz||0)+dz/d*k}emitFX(s,kind,p.x,p.z,{shape:'beam',angle:Math.atan2(-dz,-dx),radius:d,life:.38,width:.22})}return true}for(const e of candidates){const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz)||.001,dot=(dx*Math.cos(forward)+dz*Math.sin(forward))/d,cross=Math.abs(dx*Math.sin(forward)-dz*Math.cos(forward));if(kind==='boost-arc'&&dot<BOOST_DOT)continue;damageEnemy(e,v.damage,p.x,p.z,kind==='repulsor'?22:kind==='boost-arc'?10:0,s,w.id)}if(kind==='boost-arc')emitFX(s,kind,p.x,p.z,{shape:'beam',angle:forward,radius:v.radius,life:.2,width:.65});else{visual(s,p.x,p.z,v.radius,kind,.3);emitFX(s,kind,p.x,p.z,{shape:'burst',radius:v.radius,life:.3})}return true}
 if(kind==='oil'){for(let i=0;i<v.count&&s.zones.length<150;i++){const a=forward+Math.PI+(i-(v.count-1)/2)*.4,q=combatPoint(s,p.x+Math.cos(a)*3,p.z+Math.sin(a)*3);s.zones.push({...q,source:w.id,kind:'oil',radius:v.radius,damage:v.damage,life:v.life,total:v.life,timer:0})}return true}
 if(kind==='cleaver'){for(const prop of s.propGrid.near(p.x,p.z,v.radius+1)){const dx=prop.x-p.x,dz=prop.z-p.z,d=Math.hypot(dx,dz),dot=d<1e-6?1:(dx*Math.cos(forward)+dz*Math.sin(forward))/d;if(d<=v.radius+1&&(Math.abs(dot)<=cleaverDot(v.count)))prop.hp=Math.max(0,prop.hp-v.damage)}let kills=0;const blood=(w.mechanicId||w.id)==='bloodsteel',charged=blood&&(w.bloodCharge||0)>=v.chargeThreshold;let recovered=false;for(const e of grid.near(p.x,p.z,v.radius)){const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);const dot=d<1e-6?1:(dx*Math.cos(forward)+dz*Math.sin(forward))/d;if(d<=v.radius&&(Math.abs(dot)<=cleaverDot(v.count))){if(damageEnemy(e,v.damage,p.x,p.z,5,s,w.id)){if(e.hp<=0&&!e.crate)kills++;if(charged&&!recovered){recovered=releaseRepairBlade(s,w,v,e);}}}}emitFX(s,'cleaver',p.x,p.z,{shape:'arc',angle:forward,radius:v.radius,life:.2,half:Math.asin(cleaverDot(v.count))});if(blood)w.bloodCharge=Math.min(v.chargeThreshold,(recovered?0:w.bloodCharge||0)+kills);return true}
 if(kind==='cryo'&&(w.mechanicId||w.id)==='absolute-zero'){leaveColdCorridor(s,w,v,forward);return true}
 if(kind==='cryo'){const a=w.beamAngle??forward;w.beamAngle=a+TAU/12;for(const e of grid.near(p.x,p.z,v.radius)){const dx=e.x-p.x,dz=e.z-p.z,d=Math.hypot(dx,dz);if(d<=v.radius&&(d<1e-6||(dx*Math.cos(a)+dz*Math.sin(a))/d>=CRYO_DOT)){const resistance=e.kind==='elite'?.65:e.crate||e.kind==='boss'?.35:1;freezeFromWeapon(s,w.id,e,v.life*resistance)}}emitFX(s,'cryo',p.x,p.z,{shape:'beam',angle:a,radius:v.radius,life:.22,width:.35});return true}
 if(kind==='fuel'){layFuelTrail(s,w,v);return true}
 if(kind==='mortar'&&(w.mechanicId||w.id)==='demolition'){if(!nearest)return true;const count=Math.min(12,Math.max(3,v.count)),d=Math.hypot(nearest.x-p.x,nearest.z-p.z),flight=Math.max(.4,Math.min(1.5,d/v.speed));muzzleFX(s,kind,Math.atan2(nearest.z-p.z,nearest.x-p.x),w.id);for(let i=0;i<count&&s.zones.length<150;i++){const a=i*2.399963,r=i===0?0:v.radius*.65*Math.sqrt(i/(count-1)),life=flight+i*.12,q=combatPoint(s,nearest.x+Math.cos(a)*r,nearest.z+Math.sin(a)*r);s.zones.push({...q,source:w.id,kind:'mortar',radius:v.radius*.65,damage:v.damage*.55,life,total:life,timer:0,startX:p.x,startZ:p.z,guide:nearest,offsetX:Math.cos(a)*r,offsetZ:Math.sin(a)*r})}return true}
 if(kind==='mortar'){const a=nearest?Math.atan2(nearest.z-p.z,nearest.x-p.x):forward;muzzleFX(s,kind,a,w.id);for(let i=0;i<v.count;i++){if(s.zones.length>=150)break;const a=forward+i*TAU/v.count,trail=forward+Math.PI+(i-(v.count-1)/2)*.35,dx=nearest?nearest.x-p.x:Math.cos(a)*8,dz=nearest?nearest.z-p.z:Math.sin(a)*8,d=Math.hypot(dx,dz)||1;let x=kind==='mortar'?p.x+dx/d*Math.min(24,d)+Math.cos(a)*i*2:p.x+Math.cos(trail)*(2+i*1.5),z=kind==='mortar'?p.z+dz/d*Math.min(24,d)+Math.sin(a)*i*2:p.z+Math.sin(trail)*(2+i*1.5);const safe=combatPoint(s,x,z);x=safe.x;z=safe.z;s.zones.push({x,z,source:w.id,radius:v.radius,damage:v.damage,kind,life:kind==='fuel'?v.life:Math.max(.25,Math.min(1.5,d/v.speed)),timer:0,total:kind==='mortar'?Math.max(.25,Math.min(1.5,d/v.speed)):v.life,startX:p.x,startZ:p.z})}return true}
 return false
}
function tickRailWaves(s,grid,dt){
 for(const w of s.railWaves||[]){
  advanceRailWave(s,w,dt,at=>{
   for(const e of grid.near(at.x,at.z,at.width*1.15+.5))if(e.hp>0&&!at.hits.has(e)&&waveContains(at,e)){at.hits.add(e);damageEnemy(e,at.damage,at.x,at.z,3,s,at.source)}
  });
  emitFX(s,w.straight?'rail':'dead-rail',w.x,w.z,{shape:'chevron',angle:Math.atan2(w.dz,w.dx),radius:w.width,life:.09,width:.5,refreshKey:w});
 }
 s.railWaves=(s.railWaves||[]).filter(w=>w.remaining>1e-6);
}
function tickShockFronts(s,grid,dt){
 for(const w of s.shockFronts||[]){
  const old=w.radius;w.radius=Math.min(w.max,old+w.speed*dt);
  for(const e of grid.near(w.x,w.z,w.radius+.5)){
   const distance=Math.hypot(e.x-w.x,e.z-w.z);
   if(e.hp>0&&!w.hits.has(e)&&distance>=Math.max(0,old-.5)&&distance<=w.radius+.5){w.hits.add(e);damageEnemy(e,w.damage,w.x,w.z,w.impulse,s,w.source)}
  }
  emitFX(s,'shock-front',w.x,w.z,{shape:'front',radius:w.radius,life:.045,refreshKey:w});
 }
 s.shockFronts=(s.shockFronts||[]).filter(w=>w.radius<w.max);
}
export function tickZones(s,grid,dt){const aegis=s.weapons.find(w=>w.id==='aegis'),blocks=s.aegisBlocks||0;s.aegisBlocks=0;if(aegis&&blocks){const v=weaponStats(aegis.id,aegis.rank,s.stats),p=s.p;for(const e of grid.near(p.x,p.z,v.counterRadius??6))if(Math.hypot(e.x-p.x,e.z-p.z)<=(v.counterRadius??6))damageEnemy(e,(v.counterDamage??4)*blocks,p.x,p.z,8,s,aegis.id);emitFX(s,'pulse',p.x,p.z,{shape:'burst',radius:v.counterRadius??6,life:.25})}const barrier=s.aegisBarrier;if(!aegis||s.engine==='off'||s.engine==='cranking'||barrier?.until<=(s.evolutionClock||0))s.aegisBarrier=null;else if(barrier)emitFX(s,'aegis-barrier',s.p.x,s.p.z,{shape:'barrier',angle:Math.atan2(barrier.dz,barrier.dx),half:barrier.half,radius:2.6,life:.06,refreshKey:barrier});tickEvolvedSystems(s,grid,dt);tickFinisherSystems(s,grid,dt);tickCompositeEffects(s,grid,dt);tickChainGroups(s,dt);tickRailWaves(s,grid,dt);tickShockFronts(s,grid,dt);tickFuelTrails(s,grid,dt,damageEnemy);for(const z of s.zones){z.life-=dt;if(z.kind==='mortar'){if(z.guide&&z.guide.hp>0&&z.life>.18){const q=combatPoint(s,z.guide.x+z.offsetX,z.guide.z+z.offsetZ,.01,z);const dx=q.x-z.x,dz=q.z-z.z,d=Math.hypot(dx,dz),step=Math.min(d,12*dt);if(d>0){const next=combatPoint(s,z.x+dx/d*step,z.z+dz/d*step,.01,z);z.x=next.x;z.z=next.z}}if(z.life<=0){hitProps(s,z.x,z.z,z.radius,z.damage);for(const e of grid.near(z.x,z.z,z.radius))if(Math.hypot(e.x-z.x,e.z-z.z)<=z.radius)damageEnemy(e,z.damage,z.x,z.z,8,s,z.source);sound(s,'explosion',z.x,z.z,{radius:z.radius});visual(s,z.x,z.z,z.radius,'rocket',.35);emitFX(s,'rocket',z.x,z.z,{shape:'burst',radius:z.radius,life:.35})}continue}if(z.life<=0)continue;if(z.kind==='black-ice'){tickBlackIce(s,grid,z,dt);continue}if(z.kind==='reactor'){for(const e of grid.near(z.x,z.z,z.radius))if(e.hp>0&&!z.hits.has(e)&&Math.hypot(e.x-z.x,e.z-z.z)<=z.radius){z.hits.add(e);damageEnemy(e,z.damage,z.x,z.z,0,s,z.source)}continue}z.timer-=dt;if(z.timer<=0){z.timer+=.5;hitProps(s,z.x,z.z,z.radius,z.damage);for(const e of grid.near(z.x,z.z,z.radius))if(Math.hypot(e.x-z.x,e.z-z.z)<=z.radius){damageEnemy(e,z.damage,z.x,z.z,0,s,z.source);if(z.kind==='oil')applyOil(e,z.source)}}}s.zones=s.zones.filter(z=>z.life>0)}
