// Shared vehicle handling, independent of the road coordinate system.
import {resolveSweptRoadDisplacement} from './road-sweep.mjs';
import {chassis} from './chassis.mjs';
import {resolveRoadDisplacement} from './road-collision.mjs';
import {approach,handling} from './handling.mjs';
export function turnToward(a,b,max){const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+Math.max(-max,Math.min(max,d))}
export function directionFromFrame(x,y,angle){
 return {x:y*Math.cos(angle)-x*Math.sin(angle),z:y*Math.sin(angle)+x*Math.cos(angle)};
}
export function directionToFrame(x,z,angle){
 return {x:-x*Math.sin(angle)+z*Math.cos(angle),y:x*Math.cos(angle)+z*Math.sin(angle)};
}
export function targetIntent(p,target,angle){
 const d=directionToFrame(target.x-p.x,target.z-p.z,angle),n=Math.hypot(d.x,d.y);
 return n<.25?{x:0,y:0}:{x:d.x/Math.max(1,n),y:d.y/Math.max(1,n)};
}
// Preserve the original steering/acceleration contract. The caller owns collision.
export function advanceVehicle(p,x,z,dt,speed,accept){
 const h=p.handling||handling(p.chassisId,p.kind),v=p.driveStats||{},mag=Math.min(1,Math.hypot(x,z)),target=Math.atan2(x,z);
 p.yaw??=target;
 if(mag)p.yaw=turnToward(p.yaw,target,3.8*h.turning*(v.turning||1)*dt);
 const error=mag?Math.abs(Math.atan2(Math.sin(target-p.yaw),Math.cos(target-p.yaw))):0,desired=speed*h.topSpeed*mag*Math.pow(Math.max(0,Math.cos(error)),1/Math.max(.1,v.grip||1));
 p.velocity=approach(p.velocity||0,desired,desired>(p.velocity||0)?30*h.acceleration*(v.acceleration||1):46*h.braking*(v.braking||1),dt);
 const next={x:p.x+Math.sin(p.yaw)*p.velocity*dt,z:p.z+Math.cos(p.yaw)*p.velocity*dt};
 if(accept(next)){p.x=next.x;p.z=next.z}else p.velocity*=.25;
}
// Conservative body/wheel bounding circle, using existing visual size.
export function vehicleClearance(p){
 const c=chassis(p.chassisId,p.kind),scale=p.size??.72;
 return Math.max(.35,Math.hypot(Math.max(c.width/2,c.axleX+c.wheelWidth/2),Math.max(c.length/2,c.axleZ+c.wheelLength/2))*scale);
}
export function driveOnRoad(p,input,dt,speed,road,{angle=-Math.PI/2,margin=vehicleClearance(p)}={}){
 const d=directionFromFrame(input.x,input.y,angle);
 let contact;
 advanceVehicle(p,d.x,d.z,dt,speed,q=>{contact=(road.boundary?resolveSweptRoadDisplacement:resolveRoadDisplacement)(road,{x:p.x,z:p.z},q,{margin});q.x=contact.point.x;q.z=contact.point.z;return true});
 p.velocity*=contact.retention;
 return contact;
}
