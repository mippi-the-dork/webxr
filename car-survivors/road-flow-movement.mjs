// FF7: continuous motion from shared fields, with retained graph fallback.
import {createHybridFlowGuidance} from './road-flow-hybrid.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
import {createRouteFollower,steerRoadEnemy} from './road-follow.mjs';
import {resolveSweptRoadDisplacement,sweepRoadBoundary} from './road-sweep.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {handling,approach} from './handling.mjs';
import {oilHandling} from './status-effects.mjs';
import {abilitySpeed,moveCommittedAbility} from './enemy-abilities.mjs';
import {pursuitSpeed} from './enemy-pursuit.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clear=(road,a,b,r)=>road.contains(b,r)&&(road.clearInteriorMotion?.(a,b,r)||!sweepRoadBoundary(road.boundary,a,b,r,road.boundaryIndex));
export function createFlowMovement(road,{radiusFor,lookAhead=3,directRange=12,fallbackBudget=8,arrival=.15,profile=false,clearanceShortcut=true}={}){
 if(typeof radiusFor!=='function'||!Number.isInteger(lookAhead)||lookAhead<1||!Number.isInteger(fallbackBudget)||fallbackBudget<1||!Number.isFinite(directRange)||directRange<0||!Number.isFinite(arrival)||arrival<=0)throw Error('Invalid flow movement settings');
 const records=new Map();let fields=null,hybrid=null,goal=null,revision=0;
 const timings={direct:0,local:0,movement:0,fallback:0,bookkeeping:0};let updates=0,certified=0,exactChecks=0;
 function setFields(next,player){fields=next;goal={x:player.x,z:player.z};hybrid=createHybridFlowGuidance(road,goal,fields);revision++}
 function localTarget(e,f,margin,player,record){
  const g=f.layer.grid,cell=g.cellAt(e);
  let i=cell,target=null;
  // Distance to the boundary is 1-Lipschitz. A conservative lower bound
  // at the containing cell center, minus the center offset, certifies an
  // entire segment inside the road if it exceeds footprint + travel.
  // Otherwise retain exactly the existing geometric checks.
  const center=cell>=0&&f.layer.clearance&&clearanceShortcut&&g.isOpen(cell)?g.center(cell):null;
  const lower=center?f.layer.clearance(cell)-dist(e,center):0;
  function safe(p){if(lower>margin+1e-6&&lower>margin+dist(e,p)+1e-6){certified++;return true}exactChecks++;return clear(road,e,p,margin)}
  const obstacleMode=!!road.solidObstacles?.length;
  if(obstacleMode&&record.waypoint&&record.waypointField===f){
   const p=record.waypoint;
   if(dist(e,p)>.08&&safe(p))return {target:p,terminal:false};
   record.waypoint=null;
  }
  function retain(p){if(obstacleMode){record.waypoint=p;record.waypointField=f}return {target:p,terminal:false}}
  if(!Number.isFinite(f.distance(i))){
   // Exact vehicle may fit where its conservative category does not.
   // Rejoin a nearby reachable cell through a verified continuous segment.
   const x=Math.floor(e.x/g.cellSize)-g.minX,z=Math.floor(e.z/g.cellSize)-g.minZ;
   let best=Infinity;
   for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
    const j=g.index(x+dx,z+dz);if(!Number.isFinite(f.distance(j)))continue;
    const p=g.center(j),d=dist(e,p);
    if(d<best&&safe(p)){best=d;i=j;target=p}
   }
   if(!target)return null;
   return retain(target);
  }
  if(f.status(i)==='destination'){
   const p=reachablePursuitTarget(road,e,player,margin);
   if(p&&dist(p,player)<=(obstacleMode?margin+.25:margin+g.cellSize))return {target:p,terminal:true};
   const center=g.center(i);
   if(safe(center)&&(!obstacleMode||dist(e,center)>.08))return retain(center);
   if(obstacleMode&&p&&dist(p,player)<=margin+g.cellSize)return {target:p,terminal:true};
   return null;
  }
  for(let step=0;step<lookAhead;step++){
   const j=f.nextCell(i);if(j<0||j===i)break;
   const p=g.center(j);if(!safe(p))break;
   target=p;i=j;
  }
  if(!target){const p=g.center(cell);if(dist(e,p)>arrival&&safe(p))target=p}
  return target?{...retain(target),lower}:null;
 }
 function move(e,target,terminal,dt,margin,lower=0){
  const h=e.handling||handling(null,e.kind),oil=oilHandling(e),length=dist(e,target);
  const speed=pursuitSpeed(e)*abilitySpeed(e)*oil.speed;
  const desired=terminal?Math.min(speed,Math.sqrt(60*h.braking*Math.max(0,length-arrival*.5))):speed;
  e.velocity=approach(e.velocity||0,desired,desired>(e.velocity||0)?20*h.acceleration:30*h.braking,dt);
  if(length<=1e-9)return;
  const travel=Math.min(length,e.velocity*dt),x=e.x,z=e.z;
  const end={x:x+(target.x-x)/length*travel,z:z+(target.z-z)/length*travel};
  // The same conservative cell certificate covers the shorter movement segment.
  const q=lower>margin+1e-6&&lower>margin+dist(e,end)+1e-6?{point:end,retention:1}:resolveSweptRoadDisplacement(road,e,end,{margin,impactRetention:.2});
  e.x=q.point.x;e.z=q.point.z;e.velocity*=q.retention;
  if(dist(e,{x,z})>1e-8){e.yaw=Math.atan2(e.x-x,e.z-z);e.headingReady=true}
 }
 function update(enemies,player,now,dt){
  if(!hybrid)throw Error('Flow fields not initialized');
  if(!Number.isFinite(now)||!Number.isFinite(dt)||dt<0)throw Error('Invalid movement clock');
  const begin=profile?performance.now():0;
  const active=enemies.filter(e=>e.hp>0&&!e.entry),live=new Set(active);
  for(const e of records.keys())if(!live.has(e))records.delete(e);
  const stats={direct:0,local:0,fallback:0,waiting:0,planned:0,frozen:0};
  if(profile)timings.bookkeeping+=performance.now()-begin;updates++;
  for(const e of active){
   let mark=profile?performance.now():0;
   if(e.frozen>0){stats.frozen++;continue}
   let r=records.get(e);if(!r){r={retryAt:-Infinity,follower:null,revision:-1};records.set(e,r)}
   const margin=vehicleClearance(e),radius=radiusFor(e),f=fields.get(radius);
   if(moveCommittedAbility(road,e,dt,margin)){r.follower=null;r.waypoint=null;continue}
   let q=null;
   if(profile){timings.bookkeeping+=performance.now()-mark;mark=performance.now()}
   if(e.formationTarget&&dist(e,e.formationTarget)<=14&&clear(road,e,e.formationTarget,margin)){q={target:e.formationTarget,terminal:true};r.waypoint=null;stats.local++}
   if(!q&&dist(e,player)<=directRange){
    const target=reachablePursuitTarget(road,e,player,margin);
    if(target&&dist(target,player)<=margin+.25){q={target,terminal:true};r.waypoint=null;stats.direct++}
   }
   if(profile){timings.direct+=performance.now()-mark;mark=performance.now()}
   if(!q&&f){q=localTarget(e,f,margin,player,r);if(q)stats.local++}
   if(profile){timings.local+=performance.now()-mark;mark=performance.now()}
   if(q){r.follower=null;r.retryAt=-Infinity;move(e,q.target,q.terminal,dt,margin,q.lower);if(profile)timings.movement+=performance.now()-mark;continue}
   if(r.revision!==revision){r.revision=revision;if(!r.follower)r.retryAt=-Infinity}
   if(!road.solidObstacles?.length&&!r.follower&&now>=r.retryAt&&stats.planned<fallbackBudget){
    const route=hybrid.fallbackRoute(e,radius);stats.planned++;
    r.follower=route?.complete?createRouteFollower(route):null;r.retryAt=now+.5;
   }
   if(r.follower){
    const result=steerRoadEnemy(e,r.follower,road,dt,{margin,simpleMovement:true,decisionInterval:.1,arrival:.25});
    stats.fallback++;if(result.arrived||result.blocked&&!result.contact){r.follower=null;r.retryAt=now+.25}
   }else{stats.waiting++;e.velocity=approach(e.velocity||0,0,30*(e.handling||handling(null,e.kind)).braking,dt)}
   if(profile)timings.fallback+=performance.now()-mark;
  }
  return stats;
 }
 return Object.freeze({setFields,update,forget:e=>records.delete(e),reset(){records.clear();updates=certified=exactChecks=0;for(const k of Object.keys(timings))timings[k]=0},profile:()=>({updates,totalMs:{...timings}}),stats:()=>({records:records.size,revision,certified,exactChecks,...hybrid?.stats()})});
}
