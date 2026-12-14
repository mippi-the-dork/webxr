// Ricochet motion on authored road boundaries; preserve speed and remaining time.
import {sweepRoadBoundary} from './road-sweep.mjs';
export function advanceRicochet(road,shot,dt,{margin=.01,maxBounces=12}={}){
 if(!Number.isFinite(dt)||dt<0||!Number.isFinite(margin)||margin<=0||!Number.isInteger(maxBounces)||maxBounces<1)throw Error('Invalid ricochet settings');
 let p={x:shot.x,z:shot.z},vx=shot.vx,vz=shot.vz,time=dt;
 const contacts=[],segments=[];
 if(!road.contains(p,margin))return {point:p,vx,vz,contacts,segments,invalidStart:true,truncated:false};
 while(time>1e-10&&contacts.length<maxBounces){
  const end={x:p.x+vx*time,z:p.z+vz*time},speed=Math.hypot(vx,vz);
  if(speed<1e-10){time=0;break}
  const hit=sweepRoadBoundary(road.boundary,p,end,margin,road.boundaryIndex);
  if(!hit){if(!road.contains(end,margin))return {point:p,vx,vz,contacts,segments,invalidStart:false,truncated:true};segments.push({a:p,b:end});p=end;time=0;break}
  const safeT=Math.max(0,hit.t-1e-6/(speed*time)),safe={x:p.x+vx*time*safeT,z:p.z+vz*time*safeT};
  if(!road.contains(safe,margin))return {point:p,vx,vz,contacts,segments,invalidStart:false,truncated:true};
  segments.push({a:p,b:safe});p=safe;
  const d=vx*hit.normal.x+vz*hit.normal.z;
  vx-=2*d*hit.normal.x;vz-=2*d*hit.normal.z;
  contacts.push({point:hit.point,normal:hit.normal,vx,vz});
  time*=1-hit.t;
 }
 return {point:p,vx,vz,contacts,segments,invalidStart:false,truncated:time>1e-10};
}
