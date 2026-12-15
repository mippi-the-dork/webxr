import {combatRoad} from './road-combat-geometry.mjs';
import {advanceRicochet} from './road-ricochet.mjs';
import {MINE_TRIGGER} from './damage-footprint.mjs';
import {layFuelTrail} from './fuel-trail.mjs';
import {orbitPoint} from './deployable-art.mjs';
import {specialTrigger,activateNew} from './new-combat.mjs';
import {sound} from './audio-events.mjs';
import {emitFX,muzzleFX} from './combat-vfx.mjs';
import {healFromWeapon} from './telemetry.mjs';
import {WEAPON_SCALE} from './driving.mjs';
import {trackOffset,normal,constrain} from './track.mjs';
import {hitProps} from './pickups.mjs';
import {activateSpecial,damageEnemy} from './combat-effects.mjs';
import {allWeapons,weaponStats,componentStats} from './weapon-data.mjs';
export {weapons,allWeapons,rankDescription} from './weapon-data.mjs';
export function tickWeapons(s,grid,nearest,best,dt){
 const p=s.p;
 if(nearest?.hp<=0){nearest=null;best=Infinity}for(const e of grid.near(p.x,p.z,32)){const d=Math.hypot(e.x-p.x,e.z-p.z);if(e.hp>0&&d<best){nearest=e;best=d}}
 for(const equipped of s.weapons){const def=allWeapons.find(d=>d.id===equipped.id),parts=componentStats(equipped.id,equipped.rank,s.stats);const attacks=parts.length?parts.map(part=>{equipped.componentState??={};const w=equipped.componentState[part.id]??={id:equipped.id,cooldown:0};return {w,v:part.stats,kind:part.behavior}}):[{w:equipped,v:weaponStats(equipped.id,equipped.rank,s.stats),kind:def.behavior}];for(const {w,v,kind} of attacks){if(kind==='shield')continue;if(kind==='fuel'){w.fuelAudio=Math.max(0,(w.fuelAudio||0)-dt);const emitted=layFuelTrail(s,w,v);if(emitted&&w.fuelAudio<=0){sound(s,'fuel',p.x,p.z,{weapon:equipped.id,advanced:!!def.advanced,count:1});w.fuelAudio=1.2}continue}const trigger=specialTrigger(s,w,v,kind,dt);if(trigger===false)continue;if(trigger===null){w.cooldown-=dt;if(w.cooldown>0)continue;}
 const aim=nearest?Math.atan2(nearest.z-p.z,nearest.x-p.x):Math.PI/2-p.yaw;
 if(kind==='boost-arc'&&!s.boosting)continue;if(activateNew(s,grid,w,v,kind)){}else if(activateSpecial(s,grid,w,v,kind,nearest)){}else if(['gun','rocket','saw','ricochet'].includes(kind)){if(!nearest||best>32)continue;muzzleFX(s,kind,aim,w.id);for(let i=0;i<v.count;i++)shot(s,aim+(i-(v.count-1)/2)*.12,v,kind,w.id)}
 else if(kind==='radial'){const a=(w.phase=(w.phase||0)+.37);for(let i=0;i<v.count;i++)shot(s,a+i*Math.PI*2/v.count,{...v,pierce:v.pierce+(s.stats.radialPierce||0)},kind,w.id);emitFX(s,kind,p.x,p.z,{shape:'burst',radius:3,life:.2})}else if(['rear','broadside'].includes(kind)){const forward=Math.PI/2-p.yaw,center=kind==='rear'?forward+Math.PI:forward+((w.side=(w.side||1)*-1)*Math.PI/2);muzzleFX(s,kind,center,w.id);for(let i=0;i<v.count;i++)shot(s,center+(i-(v.count-1)/2)*.16,v,kind,w.id)}else if(kind==='seeker'){if(!nearest||best>32)continue;muzzleFX(s,kind,aim,w.id);for(let i=0;i<v.count;i++)shot(s,aim+(i-(v.count-1)/2)*.2,v,kind,w.id)}else if(kind==='scatter'){if(!nearest||best>22)continue;muzzleFX(s,kind,aim,w.id);for(let i=0;i<v.count;i++)shot(s,aim+(i-(v.count-1)/2)*.22,v,kind,w.id)}
 else if(kind==='pulse'){blast(s,grid,p.x,p.z,v.radius,v.damage,kind,w.id);if(w.id==='life-circuit')healFromWeapon(s,w.id,1)}
 else if(kind==='mine'){if(s.mines.length<150)s.mines.push({x:p.x,z:p.z,life:v.life,arm:.4,damage:v.damage,radius:v.radius,source:w.id})}
 else if(kind==='drone'){for(let i=0;i<v.count;i++){const q=orbitPoint(p,v,s.time,i);blast(s,grid,q.x,q.z,v.radius,v.damage,kind,w.id)}}
 else if(kind==='tesla'){const pool=[...grid.near(p.x,p.z,30)].filter(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<=30);if(!pool.length)continue;for(let i=0;i<v.count&&pool.length;i++){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const e=pool.splice(s.seed%pool.length,1)[0];emitFX(s,'tesla',p.x,p.z,{shape:'beam',angle:Math.atan2(e.z-p.z,e.x-p.x),radius:Math.hypot(e.x-p.x,e.z-p.z),life:.16,width:.16});blast(s,grid,e.x,e.z,v.radius,v.damage,'tesla',w.id)}}
 sound(s,kind,p.x,p.z,{weapon:equipped.id,advanced:!!def.advanced,composite:!!def.components,count:v.count});w.cooldown=v.interval;
 }}
}
function shot(s,a,v,kind,source){if(s.shots.length>=1000)return;s.shots.push({x:s.p.x,z:s.p.z,vx:Math.cos(a)*v.speed,vz:Math.sin(a)*v.speed,life:v.life,totalLife:v.life,damage:v.damage,kind,source,radius:v.radius*WEAPON_SCALE,pierce:v.pierce,hits:new Set()})}
export function tickShots(s,grid,dt,inner,outer){for(const b of s.shots){if(b.kind==='seeker'){let target=null,best=18;for(const e of grid.near(b.x,b.z,18)){const d=Math.hypot(e.x-b.x,e.z-b.z);if(e.hp>0&&d<best){target=e;best=d}}if(target){const a=Math.atan2(b.vz,b.vx),goal=Math.atan2(target.z-b.z,target.x-b.x),delta=Math.atan2(Math.sin(goal-a),Math.cos(goal-a)),next=a+Math.max(-5*dt,Math.min(5*dt,delta)),speed=Math.hypot(b.vx,b.vz);b.vx=Math.cos(next)*speed;b.vz=Math.sin(next)*speed}}if(b.kind==='saw'&&b.life<b.totalLife*.5){const dx=s.p.x-b.x,dz=s.p.z-b.z,d=Math.hypot(dx,dz);if(d<1){b.life=0;continue}const speed=Math.hypot(b.vx,b.vz);b.vx=dx/d*speed;b.vz=dz/d*speed;if(!b.returning){b.returning=true;b.hits.clear()}}
 b.life-=dt;
 if(b.kind==='ricochet'&&combatRoad(s)){const q=advanceRicochet(combatRoad(s),b,dt);if(q.invalidStart){b.life=0;continue}Object.assign(b,q.point,{vx:q.vx,vz:q.vz});for(const hit of q.contacts){emitFX(s,'ricochet',hit.point.x,hit.point.z,{shape:'spark',angle:Math.atan2(hit.vz,hit.vx),radius:1.1,life:.14});sound(s,'projectile-impact',hit.point.x,hit.point.z,{impact:'light'})}}
 else {b.x+=b.vx*dt;b.z+=b.vz*dt;
 if(b.kind==='ricochet'){const r=trackOffset(b.x,b.z);if(r<inner||r>outer){const n=normal(Math.atan2(b.z,b.x),r<inner?inner:outer),nx=n.x,nz=n.z,d=b.vx*nx+b.vz*nz;if((r<inner&&d<0)||(r>outer&&d>0)){b.vx-=2*d*nx;b.vz-=2*d*nz;emitFX(s,'ricochet',b.x,b.z,{shape:'spark',angle:Math.atan2(b.vz,b.vx),radius:1.1,life:.14});sound(s,'projectile-impact',b.x,b.z,{impact:'light'})}Object.assign(b,constrain(b.x,b.z,.01))}}}
 const radius=(b.kind==='rocket'||b.kind==='seeker')?1.3:Math.max(.7,b.radius);
 if(s.propGrid){let struck=false;for(const p of s.propGrid.near(b.x,b.z,radius+1)){if(p.hp<=0||b.hits.has(p)||Math.hypot(p.x-b.x,p.z-b.z)>radius+1)continue;b.hits.add(p);if((b.kind==='rocket'||b.kind==='seeker')){blast(s,grid,b.x,b.z,b.radius,b.damage,'rocket',b.source);b.life=0;struck=true;break}p.hp=Math.max(0,p.hp-b.damage);sound(s,'projectile-impact',b.x,b.z,{impact:b.kind==='saw'?'heavy':'light'});if(b.pierce<=0){b.life=0;struck=true;break}b.pierce--}if(struck)continue}
 for(const e of grid.near(b.x,b.z,radius)){if(e.hp<=0||b.hits.has(e)||Math.hypot(e.x-b.x,e.z-b.z)>=radius)continue;b.hits.add(e);if((b.kind==='rocket'||b.kind==='seeker')){blast(s,grid,b.x,b.z,b.radius,b.damage,'rocket',b.source);b.life=0;break}damageEnemy(e,b.damage,b.x-b.vx*.01,b.z-b.vz*.01,b.kind==='scatter'?3:1,s,b.source);emitFX(s,b.kind,b.x,b.z,{radius:.75,life:.13});sound(s,'projectile-impact',b.x,b.z,{impact:b.kind==='saw'?'heavy':'light'});if(b.pierce<=0){b.life=0;break}b.pierce--}
 }s.shots=s.shots.filter(b=>b.life>0)}
export function blast(s,grid,x,z,radius,damage,kind,source){if(s.propGrid)hitProps(s,x,z,radius,damage);for(const e of grid.near(x,z,radius))if(e.hp>0&&Math.hypot(e.x-x,e.z-z)<=radius)damageEnemy(e,damage,x,z,kind==='rocket'?6:0,s,source);if(s.effects.length<200)s.effects.push({x,z,radius,kind,life:.22,total:.22});if(kind==='rocket'){sound(s,'explosion',x,z,{radius});emitFX(s,'rocket',x,z,{shape:'burst',radius,life:.3})}else if(['pulse','drone'].includes(kind))emitFX(s,kind,x,z,{shape:'burst',radius,life:.22})}
export function tickTraps(s,grid,dt){for(const m of s.mines){m.life-=dt;m.arm-=dt;if(m.life<=0||m.arm>0)continue;for(const e of grid.near(m.x,m.z,MINE_TRIGGER)){if(e.hp>0&&Math.hypot(e.x-m.x,e.z-m.z)<MINE_TRIGGER){blast(s,grid,m.x,m.z,m.radius,m.damage,'rocket',m.source);m.life=0;break}}}s.mines=s.mines.filter(m=>m.life>0);for(const e of s.effects)e.life-=dt;s.effects=s.effects.filter(e=>e.life>0)}
