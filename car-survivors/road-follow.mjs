import {sweepRoadBoundary,resolveSweptRoadDisplacement} from './road-sweep.mjs';
import {vehicleClearance,turnToward} from './vehicle-drive.mjs';
import {handling,approach} from './handling.mjs';
import {oilHandling} from './status-effects.mjs';
import {abilitySpeed} from './enemy-abilities.mjs';
import {pursuitSpeed} from './enemy-pursuit.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createRouteFollower(route){
 if(!route?.points?.length)return null;
 const points=route.points.map(p=>({...p})),lengths=[0];
 for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+dist(points[i-1],points[i]));
 return {points,lengths,cursor:0,arrived:false,decisionAge:Infinity,decisionValid:false,requiredWaypoint:route.requiredWaypoint??-1};
}
function clear(road,a,b,r){return road.contains(b,r)&&!sweepRoadBoundary(road.boundary,a,b,r,road.boundaryIndex)}
export function routeWaypoint(f,p,road,{margin=vehicleClearance(p),lookAhead=6,arrival=.65}={}){
 if(!f||!road.contains(p,margin))return null;
 const {points,lengths}=f,last=points.length-1;
 while(f.cursor<last&&dist(p,points[f.cursor])<=arrival)f.cursor++;
 if(f.cursor===last&&dist(p,points[last])<=arrival){f.arrived=true;return null}
 f.arrived=false;
 // Search only forward within the committed route. Never jump to a remote crossing.
 let chosen=null;
 for(let i=f.cursor;i<=last;i++){
  // Anchor lookahead to the physical vehicle, not the previously selected target.
  // Otherwise each decision can advance the cursor again while the vehicle is far behind.
  if(i>f.cursor&&f.requiredWaypoint>=f.cursor&&i>f.requiredWaypoint)break;
  if(i>f.cursor&&(lengths[i]-lengths[f.cursor]>lookAhead||dist(p,points[i])>lookAhead))break;
  if(clear(road,p,points[i],margin))chosen=i;
  else break;
 }
 if(chosen===null)return null;
 f.cursor=chosen;
 return points[chosen];
}
export function steerRoadEnemy(e,f,road,dt,{margin=vehicleClearance(e),lookAhead=Math.max(4,Math.min(12,(e.velocity||0)*.8+4)),arrival=.65,speedScale=1,decisionInterval=0,profile=null,trafficSide=0,reuseRouteDistance=true,simpleMovement=false}={}){
 const h=e.handling||handling(null,e.kind),oil=oilHandling(e);
 if(e.frozen>0||e.hp<=0)return {frozen:true};
 let mark=profile?performance.now():0;
 let target=null;
 if(f){f.decisionAge+=dt;const current=f.points[f.cursor];if(decisionInterval>0&&f.decisionAge<decisionInterval&&f.decisionValid&&!f.arrived&&current&&dist(e,current)>arrival)target=current;else{target=routeWaypoint(f,e,road,{margin,lookAhead,arrival});f.decisionAge=0;f.decisionValid=!!target}}

 if(profile)profile.waypoints+=performance.now()-mark;
 if(!target){e.velocity=approach(e.velocity||0,0,30*h.braking,dt);return {arrived:!!f?.arrived,blocked:!f?.arrived}}
 // Local congestion avoidance is a steering adjustment, not a new route or destination.
 const routeTarget=target;
 // Position is unchanged until the final swept movement. Reuse the distance
 // for congestion lookahead and braking, preserving the original formula.
 const routeDistance=reuseRouteDistance?dist(e,routeTarget):null;
 if(speedScale<.9&&trafficSide&&(routeDistance??dist(e,target))>2){
  const dx=target.x-e.x,dz=target.z-e.z,len=routeDistance??Math.hypot(dx,dz),offset=Math.min(3,Math.max(1,margin*1.5),len*.65);
  // Offset a local lookahead point, not a potentially distant direct-pursuit goal.
  const ahead=Math.min(len,6),x=e.x+dx/len*ahead,z=e.z+dz/len*ahead;
  for(const side of [trafficSide,-trafficSide]){
   const q={x:x-dz/len*offset*side,z:z+dx/len*offset*side};
   if(clear(road,e,q,margin)){target=q;break}
  }
 }
 const dx=target.x-e.x,dz=target.z-e.z;
 // Ordinary agents can translate directly along the desired direction.
 // Keep acceleration, braking, status effects and swept road collision.
 if(simpleMovement){
  const length=Math.hypot(dx,dz),remaining=(routeDistance??dist(e,routeTarget))+(f.lengths.at(-1)-f.lengths[f.cursor]);
  const desired=Math.min(pursuitSpeed(e)*abilitySpeed(e)*oil.speed*Math.max(0,Math.min(1,speedScale)),Math.sqrt(2*30*h.braking*Math.max(0,remaining-arrival*.5)));
  e.velocity=approach(e.velocity||0,desired,desired>(e.velocity||0)?20*h.acceleration:30*h.braking,dt);
  const travel=Math.min(length,e.velocity*dt),x=e.x,z=e.z;
  const end=length>0?{x:x+dx/length*travel,z:z+dz/length*travel}:{x,z};
  if(profile)mark=performance.now();
  const q=resolveSweptRoadDisplacement(road,e,end,{margin,impactRetention:.2});
  if(profile)profile.movementCollision+=performance.now()-mark;
  e.x=q.point.x;e.z=q.point.z;e.velocity*=q.retention;
  if(Math.hypot(e.x-x,e.z-z)>1e-8){e.yaw=Math.atan2(e.x-x,e.z-z);e.headingReady=true}
  if(q.blocked)f.decisionAge=Infinity;
  return {arrived:false,blocked:q.blocked,target,contact:q};
 }
 const yaw=Math.atan2(dx,dz);
 if(!e.headingReady){e.yaw=yaw;e.headingReady=true}
 e.yaw=turnToward(e.yaw,yaw,4.5*h.turning*oil.turn*dt);
 const error=Math.abs(Math.atan2(Math.sin(yaw-e.yaw),Math.cos(yaw-e.yaw)));
 const remaining=(routeDistance??dist(e,routeTarget))+(f.lengths.at(-1)-f.lengths[f.cursor]);
 const desired=Math.min(pursuitSpeed(e)*abilitySpeed(e)*oil.speed*Math.max(0,Math.min(1,speedScale))*Math.max(0,Math.cos(error)),Math.sqrt(2*30*h.braking*Math.max(0,remaining-arrival*.5)));
 e.velocity=approach(e.velocity||0,desired,desired>(e.velocity||0)?20*h.acceleration:30*h.braking,dt);
 const end={x:e.x+Math.sin(e.yaw)*e.velocity*dt,z:e.z+Math.cos(e.yaw)*e.velocity*dt};
 if(profile)mark=performance.now();
 const q=resolveSweptRoadDisplacement(road,e,end,{margin,impactRetention:.2});
 if(profile)profile.movementCollision+=performance.now()-mark;
 e.x=q.point.x;e.z=q.point.z;e.velocity*=q.retention;if(q.blocked&&f)f.decisionAge=Infinity;
 return {arrived:false,blocked:q.blocked,target,contact:q};
}
