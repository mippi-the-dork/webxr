import {noteActivation} from './weapon-feedback.mjs';
import {sound} from './audio-events.mjs';
// Authored traffic-control evolutions. All physics impulses use the existing
// swept vehicle displacement path; persistent data is bounded and expires.
import {emitFX} from './combat-vfx.mjs';
import {damageEnemy} from './combat-effects.mjs';
import {weaponStats} from './weapon-data.mjs';
import {combatRoad} from './road-combat-geometry.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
import {applyOil} from './status-effects.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const resistance=e=>e.crate||['boss','warden','overlord'].includes(e.kind)?.25:e.kind==='elite'?.55:1;
const line=(s,kind,a,b,life=.2,width=.2)=>emitFX(s,kind,a.x,a.z,{shape:'line',angle:Math.atan2(b.z-a.z,b.x-a.x),radius:dist(a,b),life,width});
export function plantRearEmitter(s,w,v,angle){
 const p=s.p,prior=w.lastEmitter;
 if(prior&&dist(prior,p)<v.emitterSpacing)return false;
 if((p.velocity||0)<2)return false;
 const list=s.rearEmitters??=[];if(list.length>=24)return false;
 const q={x:p.x,z:p.z};w.lastEmitter=q;
 list.push({...q,angle,delay:v.emitterDelay,life:v.emitterDelay+.4,stats:{...v,damage:v.damage*.55,count:Math.max(1,Math.ceil(v.count/2))},source:w.id});
 emitFX(s,'rear-warning',q.x,q.z,{shape:'line',angle,radius:3,life:v.emitterDelay,width:.25});return true;
}
export function tickRearEmitters(s,dt,fire){
 for(const q of s.rearEmitters||[]){q.delay-=dt;if(q.delay>0)continue;
  for(let i=0;i<q.stats.count;i++)fire(s,q.angle+(i-(q.stats.count-1)/2)*.16,q.stats,'rear',q.source,q);
  emitFX(s,'rear',q.x,q.z,{shape:'line',angle:q.angle,radius:2,life:.18,width:.35});sound(s,'rear',q.x,q.z,{weapon:q.source,mechanic:'rear-reaper',advanced:true,count:q.stats.count});
 }
 s.rearEmitters=(s.rearEmitters||[]).filter(q=>q.delay>0);
}
export function tickNitroWrath(s,dt){
 const w=s.weapons.find(w=>w.id==='nitro-wrath');if(!w)return;
 const v=weaponStats(w.id,w.rank,s.stats);
 if(s.engine!=='off'&&s.engine!=='cranking'&&s.boosting&&(s.p.velocity||0)>=6){w.wrathCharge=Math.min(v.wrathCapacity,(w.wrathCharge||0)+dt);if((w.wrathCharge||0)>=v.wrathThreshold)emitFX(s,'boost-arc',s.p.x,s.p.z,{shape:'line',angle:Math.PI/2-s.p.yaw+Math.PI,radius:2,life:.1,width:.4})}
 else w.wrathCharge=Math.max(0,(w.wrathCharge||0)-dt*.4);
}
export function releaseNitroWrath(s,impact){
 const w=s.weapons.find(w=>w.id==='nitro-wrath');if(!w)return false;
 const v=weaponStats(w.id,w.rank,s.stats),charge=w.wrathCharge||0;
 if(charge<v.wrathThreshold)return false;
 w.wrathCharge=0;noteActivation(w,w,s.time,0);sound(s,'boost-arc',impact.x,impact.z,{weapon:w.id,mechanic:w.id,advanced:true,count:1});
 const dx=Math.sin(s.p.yaw),dz=Math.cos(s.p.yaw),a=Math.atan2(dz,dx),radius=v.radius;
 for(const e of s.enemies||[]){if(e===impact||e.hp<=0||e.entry)continue;const d=dist(impact,e);if(d<=radius&&(d<.001||((e.x-impact.x)*dx+(e.z-impact.z)*dz)/d>=Math.cos(v.wrathHalf)))damageEnemy(e,v.damage*(1+charge/v.wrathCapacity),impact.x,impact.z,10,s,w.id)}
 emitFX(s,'boost-arc',impact.x,impact.z,{shape:'beam',angle:a,radius,life:.35,width:.7});return true;
}
export function linkGang(s,grid,w,v){
 const p=s.p,candidates=[...grid.near(p.x,p.z,v.radius)].filter(e=>e.hp>0&&!e.entry&&dist(p,e)<=v.radius).sort((a,b)=>dist(p,b)-dist(p,a));
 const lead=candidates[0];if(!lead)return false;
 const members=[lead,...candidates.slice(1).filter(e=>dist(lead,e)<=v.tetherRange).sort((a,b)=>dist(lead,a)-dist(lead,b)).slice(0,v.count-1)];
 for(const e of members)damageEnemy(e,v.damage*.55,p.x,p.z,0,s,w.id);
 const groups=s.chainGroups??=[];if(groups.length>=8)groups.shift();
 groups.push({source:w.id,lead,members:members.filter(e=>e.hp>0).map(e=>({e,x:e.x,z:e.z})),life:v.tetherLife,strength:v.tetherStrength,range:v.tetherRange});
 return true;
}
export function layBlackIce(s,w,v,forward){
 if(s.zones.length>=150)return;
 // One continuous strip behind the vehicle, not three overlapping oil circles.
 const p=s.p,road=combatRoad(s),a=reachablePursuitTarget(road,p,{x:p.x-Math.cos(forward)*2,z:p.z-Math.sin(forward)*2},.01),b=a&&reachablePursuitTarget(road,a,{x:p.x-Math.cos(forward)*v.radius*1.7,z:p.z-Math.sin(forward)*v.radius*1.7},.01);if(!a||!b||dist(a,b)<.2)return;
 s.zones.push({kind:'black-ice',source:w.id,x:(a.x+b.x)/2,z:(a.z+b.z)/2,a,b,radius:v.iceWidth,life:v.life,total:v.life,cure:v.cureDelay,slip:v.slipStrength,damage:v.damage,timer:0,entered:new WeakSet()});
}
function segmentDistance(e,a,b){const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((e.x-a.x)*dx+(e.z-a.z)*dz)/Math.max(.0001,dx*dx+dz*dz)));return Math.hypot(e.x-a.x-dx*t,e.z-a.z-dz*t)}
export function tickBlackIce(s,grid,z,dt){if(z.burningUntil>(s.evolutionClock||0))return;
 z.cure-=dt;z.timer-=dt;const pulse=z.timer<=0;if(pulse){z.timer=.5;line(s,z.cure>0?'oil':'black-ice',z.a,z.b,.55,z.radius)}
 const length=dist(z.a,z.b);
 for(const e of grid.near(z.x,z.z,length/2+z.radius)){
  if(e.hp<=0||e.entry||segmentDistance(e,z.a,z.b)>z.radius*.5)continue;
  if(pulse&&((e.iceDamageAt??-Infinity)<=(s.evolutionClock||0))){damageEnemy(e,z.damage*.5,z.x,z.z,0,s,z.source);e.iceDamageAt=(s.evolutionClock||0)+.45}
  if(z.cure>0){applyOil(e,z.source);continue}
  if(z.entered.has(e)||(e.iceRecovery||0)>0)continue;
  z.entered.add(e);e.iceRecovery=1.25;
  const a=e.yaw||0,tx=Math.cos(a),tz=-Math.sin(a),side=((e.x-z.x)*tx+(e.z-z.z)*tz)>=0?1:-1;
  const force=z.slip*resistance(e);e.kx=(e.kx||0)+tx*side*force;e.kz=(e.kz||0)+tz*side*force;
  emitFX(s,'black-ice',e.x,e.z,{shape:'spark',radius:1,life:.3});
 }
}
export function tickChainGroups(s,dt){
 for(const g of s.chainGroups||[]){
  g.life-=dt;if(g.life<=0||g.lead.hp<=0||g.lead.entry||dist(g.lead,s.p)>g.range*3){g.life=0;continue}
  g.members=g.members.filter(m=>m.e.hp>0&&!m.e.entry&&dist(m.e,m)<Math.max(8,dt*40)&&dist(m.e,g.lead)<=g.range*1.5);
  if(!g.members.some(m=>m.e===g.lead)){g.life=0;continue}
  for(const m of g.members){
   const e=m.e,target=e===g.lead?s.p:g.lead,d=dist(e,target);
   if(d>1.5){const k=Math.min(18,g.strength)*resistance(e)*Math.min(1,dt*8);e.kx=Math.max(-30,Math.min(30,(e.kx||0)+(target.x-e.x)/d*k));e.kz=Math.max(-30,Math.min(30,(e.kz||0)+(target.z-e.z)/d*k))}
   if(e!==g.lead)line(s,'harpoon',e,g.lead,.08,.14);
   m.x=e.x;m.z=e.z;
  }
  line(s,'harpoon',s.p,g.lead,.08,.18);
 }
 s.chainGroups=(s.chainGroups||[]).filter(g=>g.life>0);
}
// Reservations are per equipped source, and are reconstructed from live
// missiles every step: expired/destroyed missiles cannot retain a claim.
export function missileReservations(shots){
 const claims=new Map();
 for(const b of shots)if(b.pack&&b.life>0&&b.target?.hp>0){let map=claims.get(b.source);if(!map)claims.set(b.source,map=new Map());map.set(b.target,(map.get(b.target)||0)+1)}
 return claims;
}
export function packTarget(b,grid,claims){
 let map=claims.get(b.source);if(!map)claims.set(b.source,map=new Map());
 const old=b.target;if(old?.hp>0&&!old.entry&&dist(b,old)<=b.lockRange)return old;
 if(old&&map.has(old))map.set(old,Math.max(0,map.get(old)-1));
 if(old){if(b.retargets<=0){b.target=null;b.exhausted=true;return null}b.retargets--}
 if(b.exhausted)return null;
 const candidates=[...grid.near(b.x,b.z,b.lockRange)].filter(e=>e.hp>0&&!e.entry&&dist(b,e)<=b.lockRange);
 candidates.sort((a,c)=>(map.get(a)||0)-(map.get(c)||0)||dist(b,a)-dist(b,c));
 b.target=candidates[0]||null;if(b.target)map.set(b.target,(map.get(b.target)||0)+1);
 return b.target;
}
