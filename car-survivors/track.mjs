export const amplitude=23,lobes=5;
export const shift=a=>amplitude*Math.sin(lobes*a);
export const slope=a=>amplitude*lobes*Math.cos(lobes*a);
export const radiusAt=(a,r=100)=>r+shift(a);
export function trackPoint(a,r=100){const q=radiusAt(a,r);return {x:q*Math.cos(a),z:q*Math.sin(a)}}
export function trackOffset(x,z){return Math.hypot(x,z)-shift(Math.atan2(z,x))}
export function inside(x,z,margin=0){const r=trackOffset(x,z);return r>=82+margin-1e-8&&r<=118-margin+1e-8}
export function constrain(x,z,margin=1){const a=Math.atan2(z,x),r=Math.max(82+margin,Math.min(118-margin,trackOffset(x,z)));return trackPoint(a,r)}
export function normal(a,r){const q=radiusAt(a,r),d=slope(a),x=q*Math.cos(a)+d*Math.sin(a),z=q*Math.sin(a)-d*Math.cos(a),l=Math.hypot(x,z);return {x:x/l,z:z/l}}
export function drive(p,tangent,radial,dt,speed){const n=Math.max(1,Math.hypot(tangent,radial)),a=Math.atan2(p.z,p.x),r=Math.hypot(p.x,p.z),dr=radial/n*speed*dt,da=tangent/n*speed*dt/Math.max(1,r),b=a+da;let x=(r+dr)*Math.cos(b),z=(r+dr)*Math.sin(b);if(!inside(x,z,1)){const q=constrain((r+dr)*Math.cos(a),(r+dr)*Math.sin(a));x=q.x;z=q.z;const rr=Math.hypot(x,z),xx=rr*Math.cos(b),zz=rr*Math.sin(b);if(inside(xx,zz,1)){x=xx;z=zz}}if(Math.hypot(x-p.x,z-p.z)>1e-7)p.yaw=Math.atan2(x-p.x,z-p.z);p.x=x;p.z=z}
export function pursue(p,a,r,dt,speed){const b=Math.atan2(p.z,p.x),q=trackOffset(p.x,p.z),delta=Math.atan2(Math.sin(a-b),Math.cos(a-b)),dr=r-q,scale=Math.hypot(radiusAt(b,q),slope(b)),arc=delta*scale,n=Math.max(1,Math.hypot(arc,dr));const v=trackPoint(b+arc/n*speed*dt/scale,Math.max(83,Math.min(117,q+dr/n*speed*dt)));if(Math.hypot(v.x-p.x,v.z-p.z)>1e-7)p.yaw=Math.atan2(v.x-p.x,v.z-p.z);p.x=v.x;p.z=v.z}
