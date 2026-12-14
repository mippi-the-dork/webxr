import {advanceVehicle,directionFromFrame,turnToward} from './vehicle-drive.mjs';
export {turnToward};
// Five broad lobes; offset curves use the centerline normal, not radial width.
export const amplitude=24,lobes=5,baseRadius=190;
export const shift=a=>amplitude*Math.sin(lobes*a);
export const slope=a=>amplitude*lobes*Math.cos(lobes*a);
export const radiusAt=(a,r=100)=>baseRadius+shift(a)+r-100;
export function normal(a){const q=radiusAt(a),d=slope(a),x=q*Math.cos(a)+d*Math.sin(a),z=q*Math.sin(a)-d*Math.cos(a),l=Math.hypot(x,z);return {x:x/l,z:z/l}}
export function trackPoint(a,r=100){const q=radiusAt(a),n=normal(a),d=r-100;return {x:q*Math.cos(a)+n.x*d,z:q*Math.sin(a)+n.z*d}}
export function trackCoords(x,z){let a=Math.atan2(z,x);for(let i=0;i<10;i++){const c=Math.cos(a),s=Math.sin(a),r=radiusAt(a),d=slope(a),dd=-amplitude*lobes*lobes*Math.sin(lobes*a),dx=r*c-x,dz=r*s-z,tx=d*c-r*s,tz=d*s+r*c,ax=(dd-r)*c-2*d*s,az=(dd-r)*s+2*d*c,den=tx*tx+tz*tz+dx*ax+dz*az;if(Math.abs(den)<1e-6)break;const step=Math.max(-.15,Math.min(.15,(dx*tx+dz*tz)/den));a-=step;if(Math.abs(step)<1e-9)break}const p=trackPoint(a),n=normal(a);return {a,r:100+(x-p.x)*n.x+(z-p.z)*n.z}}
export function trackOffset(x,z){return trackCoords(x,z).r}
export function inside(x,z,margin=0){const r=trackOffset(x,z);return r>=82+margin-1e-7&&r<=118-margin+1e-7}
export function constrain(x,z,margin=1){const q=trackCoords(x,z);if(q.r>=82+margin&&q.r<=118-margin)return {x,z};return trackPoint(q.a,Math.max(82+margin,Math.min(118-margin,q.r)))}
export function drive(p,tangent,radial,dt,speed){const n=Math.max(1,Math.hypot(tangent,radial)),a=Math.atan2(p.z,p.x),r=Math.hypot(p.x,p.z),dr=radial/n*speed*dt,da=tangent/n*speed*dt/Math.max(1,r),b=a+da;let x=(r+dr)*Math.cos(b),z=(r+dr)*Math.sin(b);if(!inside(x,z,1)){const q=constrain((r+dr)*Math.cos(a),(r+dr)*Math.sin(a));x=q.x;z=q.z;const rr=Math.hypot(x,z),xx=rr*Math.cos(b),zz=rr*Math.sin(b);if(inside(xx,zz,1)){x=xx;z=zz}}if(Math.hypot(x-p.x,z-p.z)>1e-7)p.yaw=Math.atan2(x-p.x,z-p.z);p.x=x;p.z=z}
export function driveVehicle(p,tangent,radial,dt,speed){const a=Math.atan2(p.z,p.x),d=directionFromFrame(tangent,radial,a);advanceVehicle(p,d.x,d.z,dt,speed,q=>inside(q.x,q.z,.7))}
export function pursue(p,a,r,dt,speed){const q=trackCoords(p.x,p.z),delta=Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a)),dr=r-q.r,scale=Math.hypot(radiusAt(q.a),slope(q.a)),arc=delta*scale,n=Math.max(1,Math.hypot(arc,dr));const v=trackPoint(q.a+arc/n*speed*dt/scale,Math.max(83,Math.min(117,q.r+dr/n*speed*dt)));if(Math.hypot(v.x-p.x,v.z-p.z)>1e-7)p.yaw=turnToward(p.yaw||0,Math.atan2(v.x-p.x,v.z-p.z),4.5*dt);p.x=v.x;p.z=v.z}
