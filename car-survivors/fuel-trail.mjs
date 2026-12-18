// Paired tire tracks emitted by distance. Overlapping patches cannot multiply contact DPS for the same weapon.
import {combatRoad,combatPoint} from './road-combat-geometry.mjs';
import {chassis} from './chassis.mjs';
export const FUEL_SOURCE_CAP=2400,FUEL_CAP=FUEL_SOURCE_CAP*3,FUEL_VISUAL_CAP=640;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function layFuelTrail(s,w,v){
 const p=s.p,now={x:p.x,z:p.z,yaw:p.yaw||0},prev=w.fuelPose;w.fuelPose=now;if(!prev)return false;
 const dx=now.x-prev.x,dz=now.z-prev.z,d=Math.hypot(dx,dz);if(d<.00001)return false;if(d>8){w.fuelCarry=0;return false}
 const spacing=clamp(.6*v.interval/1.4,.28,.7),carry=Math.min(spacing,w.fuelCarry||0);let emitted=false;
 s.fuelTrails??=[];let sourceCount=s.fuelTrails.reduce((n,q)=>n+Number(q.source===w.id),0);for(let at=spacing-carry;at<=d+1e-8;at+=spacing){const t=at/d,a=prev.yaw+Math.atan2(Math.sin(now.yaw-prev.yaw),Math.cos(now.yaw-prev.yaw))*t,co=Math.cos(a),si=Math.sin(a),size=p.size||.72,c=chassis(p.chassisId),axle=c.family==='bike'?.12:c.axleX||c.width*.42,rear=c.axleZ;
 for(const side of [-1,1]){const x=prev.x+dx*t+side*co*axle*size-si*rear*size,z=prev.z+dz*t-side*si*axle*size-co*rear*size,q=combatPoint(s,x,z,.3);if(sourceCount>=FUEL_SOURCE_CAP){const oldest=s.fuelTrails.findIndex(q=>q.source===w.id);if(oldest>=0)s.fuelTrails.splice(oldest,1);sourceCount--}if(s.fuelTrails.length>=FUEL_CAP)s.fuelTrails.shift();sourceCount++;s.fuelTrails.push({...q,source:w.id,life:v.life,total:v.life,radius:Math.max(.28,v.radius),damage:v.damage,burnDamage:v.burnDamage,burnDuration:v.burnDuration,drift:(w.mechanicId||w.id)==='furnace'?{x:-si*2+side*co*.65,z:-co*2-side*si*.65}:null});emitted=true}}
 w.fuelCarry=(carry+d)%spacing;return emitted;
}
// Weapon-level ignition cycle. The lower-level trail emitter remains a pure
// spatial sampler used by fixtures and existing coordinated effects.
export function tickFuelEmitter(s,w,v,dt){
 const p=s.p,now={x:p.x,z:p.z,yaw:p.yaw||0},prev=w.fuelCyclePose;
 w.fuelCyclePose=now;
 const distance=prev?Math.hypot(now.x-prev.x,now.z-prev.z):0;
 const valid=distance<=8?distance:0;
 if(w.fuelActive>0){
  const emitted=layFuelTrail(s,w,v);
  w.fuelActive=Math.max(0,w.fuelActive-dt);
  if(!w.fuelActive){w.fuelPose=null;w.fuelCarry=0;}
  return {emitted,ignited:false};
 }
 w.fuelCharge=Math.min(v.fuelChargeDistance,(w.fuelCharge||0)+valid);
 if(w.fuelCharge+1e-8<v.fuelChargeDistance)return {emitted:false,ignited:false};
 // Begin the wake at ignition, never backfill the distance used to charge it.
 w.fuelCharge=0;w.fuelActive=v.fuelActiveDuration;w.fuelPose=now;w.fuelCarry=0;
 return {emitted:false,ignited:true};
}
export function resetFuelEmitters(s){for(const w of s.weapons){w.fuelPose=null;w.fuelCyclePose=null;w.fuelCarry=0;w.fuelActive=0;for(const c of Object.values(w.componentState||{})){c.fuelPose=null;c.fuelCarry=0}}}
export function trailRadius(q){const initial=q.initialRadius??.28;return initial+(q.radius-initial)*clamp(1-q.life/q.total,0,1)}
export function tickFuelTrails(s,grid,dt,damage){
 const trails=s.fuelTrails||[],touch=new Map();if(!trails.length&&!s.enemies?.some(e=>e.burning))return;
 for(const q of trails){q.life-=dt;if(q.life<=0)continue;if(q.drift){const next={x:q.x+q.drift.x*dt,z:q.z+q.drift.z*dt},road=combatRoad(s);if(road.contains(next,.3)){q.x=next.x;q.z=next.z}else q.drift=null}const r=trailRadius(q);for(const e of grid.near(q.x,q.z,r+1.2)){const dx=e.x-q.x,dz=e.z-q.z,reach=r+(e.size||.72)*.45;if(e.hp<=0||dx*dx+dz*dz>reach*reach)continue;let bySource=touch.get(e);if(!bySource)touch.set(e,bySource=new Map());const old=bySource.get(q.source);if(!old||old.damage<q.damage)bySource.set(q.source,q)}}
 for(const e of s.enemies||[]){if(e.hp<=0)continue;let b=e.burning;if(b){const elapsed=Math.min(dt,b.life);damage(e,b.dps*elapsed,e.x,e.z,0,s,b.source);b.life-=dt;if(b.life<=0)delete e.burning}
 for(const q of touch.get(e)?.values()||[]){damage(e,q.damage*dt,e.x,e.z,0,s,q.source);b=e.burning;if(!b||q.burnDamage>=b.dps)e.burning={source:q.source,dps:q.burnDamage,life:Math.max(b?.life||0,q.burnDuration)}}
 }s.fuelTrails=trails.filter(q=>q.life>0);
}
// Cull by distance and preserve the newest patches; rendering never removes simulation patches.
export function selectFuelVisualTrails(s){const out=[],list=s.fuelTrails||[];for(let i=list.length-1;i>=0&&out.length<FUEL_VISUAL_CAP;i--){const q=list[i],dx=q.x-s.p.x,dz=q.z-s.p.z;if(q.life>0&&dx*dx+dz*dz<65*65)out.push(q)}return out}
export function fuelVisuals(s,selected=selectFuelVisualTrails(s)){const out=[];for(const e of s.enemies||[])if(e.burning&&e.hp>0&&Math.hypot(e.x-s.p.x,e.z-s.p.z)<65){const r=(e.size||.72)*.8;for(const side of [-1,1])out.push({x:e.x+side*r*.35,z:e.z,y:.55+r*.25,size:r*(.85+.15*Math.sin(s.time*19+side)),alpha:.85,color:0xff782d})}for(const q of selected){const r=trailRadius(q),age=1-q.life/q.total,t=.5+.5*Math.sin(s.time*17+q.x*3+q.z*4);out.push({x:q.x,z:q.z,y:.12+r*.3,size:r*(.85+.2*t),alpha:Math.min(1,q.life/.35)*(.75+.25*t),color:age>.7?0xff6427:0xffb052})}return out}
export function trailLights(s,count=3,selected=selectFuelVisualTrails(s)){return selected.filter(q=>trailRadius(q)>.45).sort((a,b)=>(a.x-s.p.x)**2+(a.z-s.p.z)**2-((b.x-s.p.x)**2+(b.z-s.p.z)**2)).slice(0,count)}

export function fuelFootprints(s,selected=selectFuelVisualTrails(s)){return selected.map(q=>({x:q.x,z:q.z,r:trailRadius(q),alpha:Math.min(1,q.life/.35)}))}
