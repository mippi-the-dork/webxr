// R5.7 local traffic: snapshot-based braking and bounded, swept separation.
import {SpatialGrid} from './spatial.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {resolveSweptRoadDisplacement} from './road-sweep.mjs';
const movable=e=>e.hp>0&&!e.entry&&!(e.frozen>0);
export function createRoadTraffic(road,{spacing=1.15,correctionSpeed=3,lookAhead=5}={}){
 if(![spacing,correctionSpeed,lookAhead].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid traffic settings');
 const grid=new SpatialGrid(5),radii=new Map(),indices=new Map();
 const clearanceCache=new Map();
 let maxRadius=0;
 function clearance(e){const key=(e.chassisId||'')+'|'+e.kind+'|'+e.size;if(!clearanceCache.has(key))clearanceCache.set(key,vehicleClearance(e));return clearanceCache.get(key)}
 function prepare(enemies){
  const live=enemies.filter(e=>e.hp>0&&!e.entry);radii.clear();indices.clear();maxRadius=0;
  for(let i=0;i<live.length;i++){const e=live[i],r=clearance(e);radii.set(e,r);indices.set(e,i);maxRadius=Math.max(maxRadius,r)}
  grid.rebuild(live);return live;
 }
 function speedScale(e){
  if(!movable(e)||!radii.has(e))return 1;
  const r=radii.get(e),fx=Math.sin(e.yaw||0),fz=Math.cos(e.yaw||0);let scale=1;
  for(const other of grid.near(e.x,e.z,lookAhead+r+maxRadius)){
   if(other===e)continue;
   const dx=other.x-e.x,dz=other.z-e.z,forward=dx*fx+dz*fz,lateral=Math.abs(dx*fz-dz*fx),gap=spacing*(r+radii.get(other));
   if(forward<=0||lateral>=gap||forward>gap+lookAhead)continue;
   // A little crawl pressure prevents permanent mutual braking.
   const t=Math.max(.2,Math.min(1,(forward-gap)/lookAhead));
   scale=Math.min(scale,t);if(scale<=.2)return .2;
  }return scale;
 }
 function separate(enemies,dt){
  const live=prepare(enemies),corrections=[];let overlaps=0,blocked=0;
  for(const e of live){if(!movable(e))continue;const r=radii.get(e);let x=0,z=0;
   for(const other of grid.near(e.x,e.z,spacing*(r+maxRadius))){
    if(e===other)continue;
    let dx=e.x-other.x,dz=e.z-other.z,d2=dx*dx+dz*dz;const min=spacing*(r+radii.get(other));
    if(d2>=min*min)continue;let d=Math.sqrt(d2),depth=min-d;
    if(indices.get(e)<indices.get(other)||!movable(other))overlaps++;
    if(d<1e-8){dx=indices.get(e)<indices.get(other)?-1:1;dz=0;d=1}
    const force=Math.min(1,Math.max(0,depth))*Math.min(2,(other.mass||1)/(e.mass||1));
    x+=dx/d*force;z+=dz/d*force;
   }
   const n=Math.max(1,Math.hypot(x,z));if(!x&&!z)continue;
   const end={x:e.x+x/n*correctionSpeed*dt,z:e.z+z/n*correctionSpeed*dt};
   const q=resolveSweptRoadDisplacement(road,e,end,{margin:r});blocked+=Number(q.blocked);corrections.push([e,q.point]);
  }
  for(const [e,p] of corrections){e.x=p.x;e.z=p.z}
  return {overlaps,corrected:corrections.length,blocked};
 }
 return {prepare,speedScale,separate};
}
