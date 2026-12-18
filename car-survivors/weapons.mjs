import {tickCompositeWeapon,applyCompositeProjectileHit} from './composite-combat.mjs';
import {releasePayback,beginSunburst,tickSunburst} from './evolution-finisher.mjs';
import {plantRearEmitter,tickRearEmitters,missileReservations,packTarget} from './evolution-traffic.mjs';
import {plantThunderNode,spendLifeReserve} from './evolved-systems.mjs';
import {noteActivation,noteCondition} from './weapon-feedback.mjs';
import {FUEL_CAP} from './fuel-trail.mjs';
import {advanceCombatProjectile,combatRoad,combatPoint} from './road-combat-geometry.mjs';
import {MINE_TRIGGER} from './damage-footprint.mjs';
import {tickFuelEmitter} from './fuel-trail.mjs';
import {orbitPoint} from './deployable-art.mjs';
import {specialTrigger,activateNew} from './new-combat.mjs';
import {sound} from './audio-events.mjs';
import {emitFX,muzzleFX} from './combat-vfx.mjs';
import {muzzleOrigin} from './weapon-art.mjs';
import {WEAPON_SCALE} from './driving.mjs';
import {hitProps} from './pickups.mjs';
import {activateSpecial,damageEnemy} from './combat-effects.mjs';
import {allWeapons,weaponStats} from './weapon-data.mjs';
export {weapons,allWeapons,rankDescription} from './weapon-data.mjs';
export function tickWeapons(s,grid,nearest,best,dt){
 const p=s.p;
 if(nearest?.hp<=0){nearest=null;best=Infinity}for(const e of grid.near(p.x,p.z,32)){const d=Math.hypot(e.x-p.x,e.z-p.z);if(e.hp>0&&d<best){nearest=e;best=d}}
 for(const equipped of s.weapons){if(tickCompositeWeapon(s,grid,equipped,dt,shot))continue;const def=allWeapons.find(d=>d.id===equipped.id);
 if(!def.advanced&&['gun','rocket','saw','ricochet','scatter','seeker'].includes(def.behavior)&&nearest&&best<=(def.behavior==='scatter'?22:32)){
  const goal=Math.atan2(nearest.z-p.z,nearest.x-p.x),a=equipped.visualAim??goal,error=Math.atan2(Math.sin(goal-a),Math.cos(goal-a));
  equipped.visualAim=a+Math.max(-9*dt,Math.min(9*dt,error));
 }
 const attacks=[{w:equipped,v:weaponStats(equipped.id,equipped.rank,s.stats),kind:def.behavior}];for(const {w,v,kind} of attacks){let recovery=v.interval;if(w.id==='payback'){releasePayback(s,grid,w,v,dt,shot);continue}if((w.mechanicId||w.id)==='nitro-wrath'&&w.id==='nitro-wrath'){noteCondition(equipped,w,'wrath',v.wrathThreshold,s);continue}if(v.barrels){w.rotorPhase=((w.rotorPhase??(Math.PI/2-p.yaw))+v.rotation*dt)%(Math.PI*2)}if((w.mechanicId||w.id)==='life-circuit')spendLifeReserve(s,w,v);if(kind==='shield')continue;if(kind==='fuel'){w.fuelAudio=Math.max(0,(w.fuelAudio||0)-dt);const {emitted,ignited}=tickFuelEmitter(s,w,v,dt);noteCondition(equipped,w,'fuel',v.fuelChargeDistance,s);if(ignited){noteActivation(equipped,w,s.time,0);emitFX(s,'fuel',p.x,p.z,{shape:'burst',radius:1.8,life:.3,priority:2});}if(ignited||(emitted&&w.fuelAudio<=0)){sound(s,'fuel',p.x,p.z,{weapon:equipped.id,mechanic:w.mechanicId||w.id,advanced:!!def.advanced,count:1,ignited});w.fuelAudio=1.2}continue}const trigger=specialTrigger(s,w,v,kind,dt);if(trigger!==null)noteCondition(equipped,w,kind,v.interval,s);if(trigger===false)continue;if(trigger===null){w.cooldown-=dt;if(w.cooldown>0)continue;if(w.reloading)w.reloading=false;if(w.id==='gun-nest'&&s.sentries?.some(q=>q.source===w.id&&q.life>0))continue;}
 if(!def.advanced&&['gun','rocket','saw','ricochet','radial','rear','broadside','seeker','scatter'].includes(kind)&&s.shots.length>=1000)continue;
 const aim=nearest?Math.atan2(nearest.z-p.z,nearest.x-p.x):Math.PI/2-p.yaw;
 if(kind==='boost-arc'&&!s.boosting)continue;if((w.mechanicId||w.id)==='demolition'&&(!nearest||best>24))continue;if(activateNew(s,grid,w,v,kind)){if(w.id==='gun-nest'){const active=s.sentries?.filter(q=>q.source===w.id&&q.life>0)||[];if(!active.length)continue;recovery=Math.max(...active.map(q=>q.life))+v.interval;}}else if(activateSpecial(s,grid,w,v,kind,nearest)){}else if(['gun','rocket','saw','ricochet'].includes(kind)){if(!nearest||best>32||s.shots.length>=1000)continue;const origin=def.advanced?s.p:baseLaunchOrigin(s,kind,aim,w.id,nearest);const launchAim=def.advanced?aim:Math.atan2(nearest.z-origin.z,nearest.x-origin.x);if(def.advanced)muzzleFX(s,kind,aim,w.id);else {w.visualAim=launchAim;emitFX(s,kind,origin.x,origin.z,{shape:'line',angle:launchAim,radius:kind==='rocket'||kind==='seeker'?1.5:1.1,life:.11,width:kind==='scatter'?.38:.23,muzzle:true,owner:w.id,y:origin.y});}const launch=(w.mechanicId||w.id)==='fortune'?{paid:new Set(),remaining:v.scrapCap}:null;for(let i=0;i<v.count;i++)shot(s,launchAim+(i-(v.count-1)/2)*.12,v,kind,w.id,origin,launch);if(v.magazine){w.volleys=(w.volleys||0)+1;if(w.volleys>=v.magazine){w.volleys=0;w.reloading=true;recovery=v.reload;sound(s,'gun-reload',p.x,p.z)}}}
 else if(kind==='radial'&&(w.mechanicId||w.id)==='sunburst'){if(!beginSunburst(s,w,v))continue;w.cooldown=recovery;noteActivation(equipped,w,s.time,recovery);continue;}else if(kind==='radial'){const a=(w.phase=(w.phase||0)+.37);for(let i=0;i<v.count;i++)shot(s,a+i*Math.PI*2/v.count,{...v,pierce:v.pierce+(s.stats.radialPierce||0)},kind,w.id);emitFX(s,kind,p.x,p.z,{shape:'burst',radius:3,life:.2})}else if(['rear','broadside'].includes(kind)){const forward=Math.PI/2-p.yaw,id=w.mechanicId||w.id;
 if(id==='iron-curtain'){
  if(s.shots.length+2*v.count>1000)continue;
  w.curtainRemaining??=v.curtainVolleys;
  for(const side of [-1,1]){const center=forward+side*Math.PI/2;muzzleFX(s,kind,center,w.id);for(let i=0;i<v.count;i++)shot(s,center+(i-(v.count-1)/2)*.11,v,kind,w.id)}
  if(--w.curtainRemaining>0)recovery=v.curtainSpacing;else{w.curtainRemaining=v.curtainVolleys;recovery=v.interval}
 }else{const center=kind==='rear'?forward+Math.PI:forward+((w.side=(w.side||1)*-1)*Math.PI/2);const origin=def.advanced?s.p:baseLaunchOrigin(s,kind,center,w.id);if(def.advanced)muzzleFX(s,kind,center,w.id);else emitFX(s,kind,origin.x,origin.z,{shape:'line',angle:center,radius:1.1,life:.1,width:.23,muzzle:true,owner:w.id,y:origin.y});for(let i=0;i<v.count;i++)shot(s,center+(i-(v.count-1)/2)*.16,v,kind,w.id,origin);if(id==='rear-reaper')plantRearEmitter(s,w,v,center)}}else if(kind==='seeker'){if(!nearest||best>32)continue;const origin=def.advanced?s.p:baseLaunchOrigin(s,kind,aim,w.id,nearest);const launchAim=def.advanced?aim:Math.atan2(nearest.z-origin.z,nearest.x-origin.x);if(def.advanced)muzzleFX(s,kind,aim,w.id);else {w.visualAim=launchAim;emitFX(s,kind,origin.x,origin.z,{shape:'line',angle:launchAim,radius:kind==='rocket'||kind==='seeker'?1.5:1.1,life:.11,width:kind==='scatter'?.38:.23,muzzle:true,owner:w.id,y:origin.y});}for(let i=0;i<v.count;i++)shot(s,launchAim+(i-(v.count-1)/2)*.2,v,kind,w.id,origin)}else if(kind==='scatter'){if(v.barrels){if(s.shots.length>=1000)continue;for(let barrel=0;barrel<v.barrels;barrel++){const angle=w.rotorPhase+barrel*Math.PI*2/v.barrels,origin=muzzleOrigin(s,kind,angle,w.id);emitFX(s,kind,origin.x,origin.z,{shape:'line',angle,radius:1.25,life:.09,width:.38,muzzle:true,owner:w.id,y:origin.y});for(let i=0;i<v.count;i++)shot(s,angle+(i-(v.count-1)/2)*.18,v,kind,w.id,origin)}}else{if(!nearest||best>22)continue;const origin=def.advanced?s.p:baseLaunchOrigin(s,kind,aim,w.id,nearest);const launchAim=def.advanced?aim:Math.atan2(nearest.z-origin.z,nearest.x-origin.x);if(def.advanced)muzzleFX(s,kind,aim,w.id);else {w.visualAim=launchAim;emitFX(s,kind,origin.x,origin.z,{shape:'line',angle:launchAim,radius:kind==='rocket'||kind==='seeker'?1.5:1.1,life:.11,width:kind==='scatter'?.38:.23,muzzle:true,owner:w.id,y:origin.y});}for(let i=0;i<v.count;i++)shot(s,launchAim+(i-(v.count-1)/2)*.22,v,kind,w.id,origin)}}
 else if(kind==='pulse'){let actual=0;blast(s,grid,p.x,p.z,v.radius,v.damage,kind,w.id,n=>actual+=n);if((w.mechanicId||w.id)==='life-circuit'){w.reserve=Math.min(v.recoveryCap,(w.reserve||0)+actual*v.recovery);spendLifeReserve(s,w,v)}}
 else if(kind==='mine'){if(s.mines.length>=150)continue;s.mines.push({x:p.x,z:p.z,life:v.life,arm:.4,damage:v.damage,radius:v.radius,source:w.id,linkRange:v.linkRange||0})}
 else if(kind==='drone'){const fortress=(w.mechanicId||w.id)==='fortress',intercepted=new Set();for(let i=0;i<v.count;i++){const q=orbitPoint(p,v,s.time,i);blast(s,grid,q.x,q.z,v.radius,v.damage,kind,w.id);if(fortress){let target=null,best=v.radius;for(const e of grid.near(q.x,q.z,v.radius)){const d=Math.hypot(e.x-q.x,e.z-q.z);if(e.hp>0&&!intercepted.has(e)&&d<best){target=e;best=d}}if(target){intercepted.add(target);damageEnemy(target,0,p.x,p.z,v.interceptImpulse??8,s,w.id);emitFX(s,'drone',q.x,q.z,{shape:'beam',angle:Math.atan2(target.z-q.z,target.x-q.x),radius:best,life:.15,width:.2})}}}}
 else if(kind==='tesla'){const network=['thunder','black-thunder'].includes(w.mechanicId||w.id),volleyHits=network?new Set():null;const pool=[...grid.near(p.x,p.z,30)].filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<=30);if(!pool.length)continue;for(let i=0;i<v.count&&pool.length;i++){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const e=pool.splice(s.seed%pool.length,1)[0];emitFX(s,'tesla',p.x,p.z,{shape:'beam',angle:Math.atan2(e.z-p.z,e.x-p.x),radius:Math.hypot(e.x-p.x,e.z-p.z),life:.16,width:.16});if(network)plantThunderNode(s,w,v,e);blast(s,grid,e.x,e.z,v.radius,v.damage,'tesla',w.id,null,volleyHits)}}
 sound(s,kind,p.x,p.z,{weapon:equipped.id,mechanic:w.mechanicId||w.id,advanced:!!def.advanced,composite:!!def.components,count:v.count*(v.barrels||1)});w.cooldown=recovery;noteActivation(equipped,w,s.time,trigger===null?recovery:0);if(trigger!==null)noteCondition(equipped,w,kind,v.interval,s);
 }}
}
function baseLaunchOrigin(s,kind,angle,id,target){
 const tip=muzzleOrigin(s,kind,angle,id),p=s.p;
 // Very close targets must not be skipped by a muzzle offset.
 if(target&&Math.hypot(target.x-p.x,target.z-p.z)<Math.hypot(tip.x-p.x,tip.z-p.z)+.65)return {...p,y:tip.y};
 if(!combatRoad(s).contains(tip,.01))return {...combatPoint(s,tip.x,tip.z,.01),y:tip.y};
 return tip;
}
function shot(s,a,v,kind,source,origin=s.p,launch=null){if(s.shots.length>=1000)return;s.shots.push({x:origin.x,z:origin.z,vx:Math.cos(a)*v.speed,vz:Math.sin(a)*v.speed,life:v.life,totalLife:v.life,launchY:origin.y,damage:v.damage,kind,source,radius:v.radius*WEAPON_SCALE,pierce:v.pierce,hits:new Set(),launch,tags:launch?new Set():null,splitDamage:v.splitDamage||0,patchLife:v.patchLife,patchRadius:v.patchRadius,dischargeRadius:v.dischargeRadius,bounceBudget:v.bounceBudget||0,pack:!!v.lockRange,lockRange:v.lockRange,retargets:v.retargets});return s.shots[s.shots.length-1]}
export function tickShots(s,grid,dt,inner,outer){tickRearEmitters(s,dt,shot);tickSunburst(s,dt,shot);const claims=missileReservations(s.shots),fragments=[];let splitOrigin=null;for(const b of s.shots){if(b.kind==='seeker'){let target=b.pack?packTarget(b,grid,claims):null,best=18;if(!b.pack)for(const e of grid.near(b.x,b.z,18)){const d=Math.hypot(e.x-b.x,e.z-b.z);if(e.hp>0&&d<best){target=e;best=d}}if(target){const a=Math.atan2(b.vz,b.vx),goal=Math.atan2(target.z-b.z,target.x-b.x),delta=Math.atan2(Math.sin(goal-a),Math.cos(goal-a)),next=a+Math.max(-5*dt,Math.min(5*dt,delta)),speed=Math.hypot(b.vx,b.vz);b.vx=Math.cos(next)*speed;b.vz=Math.sin(next)*speed}}if(b.kind==='saw'&&b.life<b.totalLife*.5){const dx=s.p.x-b.x,dz=s.p.z-b.z,d=Math.hypot(dx,dz);if(d<1){b.life=0;continue}const speed=Math.hypot(b.vx,b.vz);b.vx=dx/d*speed;b.vz=dz/d*speed;if(!b.returning){b.returning=true;b.hits.clear()}}
 b.life-=dt;
 const q=advanceCombatProjectile(s,b,dt);if(q.invalidStart){b.life=0;continue}Object.assign(b,q.point,{vx:q.vx,vz:q.vz});for(const hit of q.contacts){emitFX(s,'ricochet',hit.point.x,hit.point.z,{shape:'spark',angle:Math.atan2(hit.vz,hit.vx),radius:1.1,life:.14});sound(s,'projectile-impact',hit.point.x,hit.point.z,{impact:'light'});if(b.bounceBudget>0&&b.dischargeRadius&&s.zones.length<150){b.bounceBudget--;s.zones.push({...hit.point,kind:'reactor',source:b.source,radius:b.dischargeRadius,damage:b.damage*.65,life:.75,total:.75,hits:new Set()});emitFX(s,'tesla',hit.point.x,hit.point.z,{shape:'burst',radius:b.dischargeRadius,life:.6})}}
 const radius=(b.kind==='rocket'||b.kind==='seeker')?1.3:Math.max(.7,b.radius);
 if(s.propGrid){let struck=false;for(const p of s.propGrid.near(b.x,b.z,radius+1)){if(p.hp<=0||b.hits.has(p)||Math.hypot(p.x-b.x,p.z-b.z)>radius+1)continue;b.hits.add(p);if((b.kind==='rocket'||b.kind==='seeker')){rocketImpact(s,grid,b);b.life=0;struck=true;break}p.hp=Math.max(0,p.hp-b.damage);sound(s,'projectile-impact',b.x,b.z,{impact:b.kind==='saw'?'heavy':'light'});if(b.pierce<=0){b.life=0;struck=true;break}b.pierce--}if(struck)continue}
 for(const e of grid.near(b.x,b.z,radius)){if(e.hp<=0||b.hits.has(e)||Math.hypot(e.x-b.x,e.z-b.z)>=radius)continue;b.hits.add(e);if((b.kind==='rocket'||b.kind==='seeker')){rocketImpact(s,grid,b);b.life=0;break}if(b.launch&&!e.crate){if(!b.returning){b.tags.add(e);emitFX(s,'fortune',e.x,e.z,{shape:'burst',radius:1.2,life:.3})}else if(b.tags.has(e)&&!b.launch.paid.has(e)&&b.launch.remaining>0){b.launch.paid.add(e);b.launch.remaining--;s.scrap+=1;emitFX(s,'fortune',e.x,e.z,{shape:'spark',radius:1.8,life:.4})}}damageEnemy(e,b.damage,b.x-b.vx*.01,b.z-b.vz*.01,b.kind==='scatter'?3:1,s,b.source);if(b.crosswindPull)applyCompositeProjectileHit(s,b,e);if(b.splitDamage){const ratio=b.splitDamage;b.splitDamage=0;const angle=Math.atan2(b.vz,b.vx),speed=Math.hypot(b.vx,b.vz);for(const offset of [-.55,.55]){if(s.shots.length+fragments.length>=1000)break;const a=angle+offset;splitOrigin??={x:b.x,z:b.z};fragments.push({...b,vx:Math.cos(a)*speed,vz:Math.sin(a)*speed,damage:b.damage*ratio,life:.5,totalLife:.5,pierce:0,hits:new Set(b.hits)})}}emitFX(s,b.kind,b.x,b.z,{radius:.75,life:.13});sound(s,'projectile-impact',b.x,b.z,{impact:b.kind==='saw'?'heavy':'light'});if(b.pierce<=0){b.life=0;break}b.pierce--}
 }s.shots=s.shots.filter(b=>b.life>0);s.shots.push(...fragments);if(splitOrigin)sound(s,'gun-split',splitOrigin.x,splitOrigin.z)}
function rocketImpact(s,grid,b){
 blast(s,grid,b.x,b.z,b.radius,b.damage,'rocket',b.source);
 if(!b.patchLife||!combatRoad(s).contains(b))return;
 const list=s.fuelTrails??=[];if(list.length>=FUEL_CAP)return;
 // Same source contact damage does not stack; fuel effects share the existing
 // burn ledger and render budgets. Impacts are not projected across the map.
 list.push({x:b.x,z:b.z,source:b.source,life:b.patchLife,total:b.patchLife,radius:b.patchRadius,initialRadius:b.patchRadius*.45,damage:b.damage*.25,burnDamage:b.damage*.18,burnDuration:2});
}
export function blast(s,grid,x,z,radius,damage,kind,source,onDamage=null,hitLedger=null){let hits=0;if(s.propGrid)hitProps(s,x,z,radius,damage);for(const e of grid.near(x,z,radius))if(e.hp>0&&!hitLedger?.has(e)&&Math.hypot(e.x-x,e.z-z)<=radius){hitLedger?.add(e);const before=e.hp;if(damageEnemy(e,damage,x,z,kind==='rocket'?6:0,s,source)){hits++;if(onDamage)onDamage(before-Math.max(0,e.hp));}}if(s.effects.length<200)s.effects.push({x,z,radius,kind,life:.22,total:.22});if(kind==='rocket'){sound(s,'explosion',x,z,{radius});emitFX(s,'rocket',x,z,{shape:'burst',radius,life:.3})}else if(['pulse','drone'].includes(kind))emitFX(s,kind,x,z,{shape:'burst',radius,life:.22});return hits}
export function tickTraps(s,grid,dt){
 for(const m of s.mines){m.life-=dt;m.arm-=dt;if(m.chainDelay!==undefined)m.chainDelay-=dt}
 const armed=s.mines.filter(m=>m.life>0&&m.arm<=0);
 const detonating=armed.filter(m=>m.chainDelay!==undefined?m.chainDelay<=0:[...grid.near(m.x,m.z,MINE_TRIGGER)].some(e=>e.hp>0&&Math.hypot(e.x-m.x,e.z-m.z)<MINE_TRIGGER));
 for(const m of detonating){
  if(m.life<=0)continue;blast(s,grid,m.x,m.z,m.radius,m.damage,'rocket',m.source);m.life=0;
  if(m.linkRange)for(const other of armed){
   if(other.life<=0||other===m||other.source!==m.source||!other.linkRange||other.chainDelay!==undefined)continue;
   const dx=other.x-m.x,dz=other.z-m.z,d=Math.hypot(dx,dz);
   if(d>Math.min(m.linkRange,other.linkRange))continue;
   other.chainDelay=.12;
   emitFX(s,'chain',m.x,m.z,{shape:'beam',angle:Math.atan2(dz,dx),radius:d,life:.18,width:.13});
  }
 }
 s.mines=s.mines.filter(m=>m.life>0);for(const e of s.effects)e.life-=dt;s.effects=s.effects.filter(e=>e.life>0)
}
