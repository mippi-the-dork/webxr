// Shared attack contracts: warning and collision ray geometry are identical.
import {combatRoad,combatPoint} from './road-combat-geometry.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
export const VOLLEY_OFFSETS=[0,-.19,.19],VOLLEY_SPEED=23,VOLLEY_LIFE=2.2,VOLLEY_HIT_RADIUS=1.1,VOLLEY_ROAD_RADIUS=.08;
export const bossDefs=Object.freeze({
 warden:Object.freeze({interval:7,range:32,delay:1.35,spacing:5.5,stagger:.55,radius:3.8,damage:28,recovery:1.4}),
 overlord:Object.freeze({interval:5.5,range:29,delay:.85,stagger:.32,damage:32,recovery:1.1}),
 boss:Object.freeze({interval:6,range:30,delay:1.15,radius:3.5,damage:48,spacing:5,followDelay:.9,followDamage:40,recovery:1.6})
});
export function bossWarningVisible(q){return bossWarningValid(q)&&(!q.telegraphDuration||q.life<=q.telegraphDuration+1e-8)}
export function bossWarningProgress(q){return Math.max(0,Math.min(1,1-q.life/(q.telegraphDuration||q.total)))}
export function bossWarningValid(q){return q.life>0&&q.owner?.hp>0&&!q.owner.frozen&&!q.owner.entry&&q.recycledAt===q.owner.recycledAt}
// Projectile center cannot traverse a road boundary or solid obstacle.
// The same clip is used at warning time and for each swept projectile step.
export function clipBossRay(road,origin,end){
 if(!road)return {end,blocked:false};
 if(!road.contains(origin,VOLLEY_ROAD_RADIUS))return {end:{x:origin.x,z:origin.z},blocked:true};
 if(road.clearInteriorMotion?.(origin,end,VOLLEY_ROAD_RADIUS))return {end,blocked:false};
 const hit=sweepRoadBoundary(road.boundary,origin,end,VOLLEY_ROAD_RADIUS,road.boundaryIndex);
 if(hit)return {end:hit.point,blocked:true};
 if(road.contains(end,VOLLEY_ROAD_RADIUS))return {end,blocked:false};
 // Numeric boundary disagreement: clip conservatively along the segment.
 let lo=0,hi=1;
 for(let i=0;i<20;i++){const t=(lo+hi)/2,p={x:origin.x+(end.x-origin.x)*t,z:origin.z+(end.z-origin.z)*t};if(road.contains(p,VOLLEY_ROAD_RADIUS))lo=t;else hi=t}
 return {end:{x:origin.x+(end.x-origin.x)*lo,z:origin.z+(end.z-origin.z)*lo},blocked:true};
}
export function volleyRay(road,origin,angle){
 const len=VOLLEY_SPEED*VOLLEY_LIFE;
 return clipBossRay(road,origin,{x:origin.x+Math.cos(angle)*len,z:origin.z+Math.sin(angle)*len}).end;
}
export function planBossAttack(s,e){
 const def=bossDefs[e.kind];if(!def)return [];
 const p=s.p,fx=Math.sin(p.yaw||0),fz=Math.cos(p.yaw||0),lead=Math.max(0,p.velocity||0)*.25;
 const road=combatRoad(s),target=combatPoint(s,p.x+fx*lead,p.z+fz*lead);
 const base={owner:e,recycledAt:e.recycledAt,damage:def.damage,recovery:def.recovery,pattern:e.kind};
 const make=(fields,delay)=>({...base,...fields,life:delay,total:delay});
 if(e.kind==='overlord'){
  const angle=Math.atan2(target.z-e.z,target.x-e.x);
  // Each barrel has its own immutable direction and deadline.
  return VOLLEY_OFFSETS.map((offset,i)=>make({kind:'volley',x:target.x,z:target.z,angle:angle+offset,sequence:i},def.delay+i*def.stagger));
 }
 if(e.kind==='warden'){
  // Walk the bombardment along the initial escape heading. Avoid duplicate
  // centers if a road ends; never retarget a disclosed warning.
  const out=[];
  for(let i=0;i<3;i++){
   const q=combatPoint(s,target.x+fx*i*def.spacing,target.z+fz*i*def.spacing);
   if(out.some(a=>Math.hypot(q.x-a.x,q.z-a.z)<def.radius))continue;
   out.push(make({kind:'artillery',...q,radius:def.radius,sequence:out.length},def.delay+out.length*def.stagger));
  }
  return out;
 }
 // Heavy Artillery brackets the predicted player line, leaving a center lane.
 // Use an ordinary single blast when a narrow road cannot support two distinct
 // legal centers; do not compress overlapping circles into an unavoidable trap.
 const arms=[-1,1].map(side=>({x:target.x+fz*def.spacing*side,z:target.z-fx*def.spacing*side}));
 const valid=arms.every(q=>road.contains(q,.08)&&Math.hypot(q.x-target.x,q.z-target.z)>def.radius+.8);
 const centers=valid?arms:[target];
 const plan=centers.map((q,i)=>make({kind:'artillery',...q,radius:def.radius,sequence:i},def.delay));
 if(valid)plan.push(make({kind:'artillery',...target,radius:def.radius,damage:def.followDamage,sequence:2,telegraphDuration:def.followDelay},def.delay+def.followDelay));
 return plan;
}
