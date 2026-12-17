// R5.7 local traffic: snapshot-based braking and bounded, swept separation.
import {SpatialGrid,NumericSpatialGrid} from './spatial.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {resolveSweptRoadDisplacement} from './road-sweep.mjs';
const movable=e=>e.hp>0&&!e.entry&&!(e.frozen>0)&&!(e.warning>0)&&!(e.chargeTime>0)&&!e.bossWindup;
export function createRoadTraffic(road,{spacing=1.15,correctionSpeed=3,lookAhead=5,pairwise=true,minPursuitScale=.7,numericGrid=true,pruneTrafficMath=true,deepOverlapBoost=0}={}){
 if(!Number.isFinite(deepOverlapBoost)||deepOverlapBoost<0||deepOverlapBoost>3||(!pairwise&&deepOverlapBoost))throw Error('Invalid deep overlap boost');
 if(![spacing,correctionSpeed,lookAhead].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid traffic settings');
 if(!Number.isFinite(minPursuitScale)||minPursuitScale<=0||minPursuitScale>1)throw Error('Invalid pursuit speed floor');
 const grid=numericGrid?new NumericSpatialGrid(5):new SpatialGrid(5),radii=new Map(),indices=new Map();
 const clearanceCache=new Map();
 let deep=new Float64Array(0),maxRadius=0,capacity=0,xs=new Float64Array(0),zs=new Float64Array(0),rs=new Float64Array(0),masses=new Float64Array(0),moves=new Uint8Array(0);
 function reserve(n){if(n<=capacity)return;capacity=Math.max(n,capacity*2,32);xs=new Float64Array(capacity);zs=new Float64Array(capacity);rs=new Float64Array(capacity);masses=new Float64Array(capacity);moves=new Uint8Array(capacity);deep=new Float64Array(capacity)}
 function clearance(e){const key=(e.chassisId||'')+'|'+e.kind+'|'+e.size;if(!clearanceCache.has(key))clearanceCache.set(key,vehicleClearance(e));return clearanceCache.get(key)}
 function prepare(enemies){
  const live=enemies.filter(e=>e.hp>0&&!e.entry);radii.clear();indices.clear();maxRadius=0;
  for(let i=0;i<live.length;i++){const e=live[i],r=clearance(e);radii.set(e,r);indices.set(e,i);maxRadius=Math.max(maxRadius,r)}
  grid.rebuild(live);return live;
 }
 function speedScale(e){
  if(!movable(e)||!radii.has(e))return 1;
  const r=radii.get(e),fx=Math.sin(e.yaw||0),fz=Math.cos(e.yaw||0);let scale=1;
  for(const other of grid.near(e.x,e.z,lookAhead+spacing*(r+maxRadius))){
   if(other===e)continue;
   const dx=other.x-e.x,dz=other.z-e.z,forward=dx*fx+dz*fz,lateral=Math.abs(dx*fz-dz*fx),gap=spacing*(r+radii.get(other));
   if(forward<=0||lateral>=gap*.8||forward>gap+lookAhead)continue;
   // Do not brake for neighbors moving away at our intended speed.
   if(pruneTrafficMath?(!(other.frozen>0)&&forward>=gap):true){
    const otherForward=(other.velocity||0)*Math.cos((other.yaw||0)-(e.yaw||0));
    if(!(other.frozen>0)&&otherForward>=(e.speed||5)&&forward>=gap)continue;
   }
   // Hostile vehicles retain pursuit pressure instead of queuing like civilian traffic.
   const t=Math.max(minPursuitScale,Math.min(1,(forward-gap)/lookAhead));
   scale=Math.min(scale,t);if(scale<=minPursuitScale)return minPursuitScale;
  }return scale;
 }
 // Select the less occupied passing corridor from a read-only traffic snapshot.
 // Called only for slowed vehicles and at the scheduler's decision frequency.
 function passingSide(e,preference=1){
  if(!movable(e)||!radii.has(e))return 0;
  const r=radii.get(e),fx=Math.sin(e.yaw||0),fz=Math.cos(e.yaw||0);
  let left=0,right=0,slower=false;
  for(const other of grid.near(e.x,e.z,lookAhead+spacing*(r+maxRadius)+3)){
   if(other===e)continue;
   const dx=other.x-e.x,dz=other.z-e.z,forward=dx*fx+dz*fz,lateral=dz*fx-dx*fz,gap=spacing*(r+radii.get(other));
   if(forward<-gap||forward>lookAhead+gap)continue;
   if(!pruneTrafficMath||(!slower&&forward>0&&Math.abs(lateral)<gap)){
    const speed=other.frozen>0?0:(other.velocity||0)*Math.cos((other.yaw||0)-(e.yaw||0));
    if(forward>0&&Math.abs(lateral)<gap&&speed<(e.speed||5)*.85)slower=true;
   }
   const weight=1/(1+Math.max(0,forward));
   left+=weight*Math.max(0,1-Math.abs(lateral+3)/(gap+1));
   right+=weight*Math.max(0,1-Math.abs(lateral-3)/(gap+1));
  }
  if(!slower)return 0;
  return Math.abs(left-right)<.08?(preference<0?-1:1):left<right?-1:1;
 }
 // Process each unordered overlap once, accumulating both mass-weighted corrections.
 function separatePairs(enemies,dt,{policyFor=null}={}){
  const live=prepare(enemies);reserve(live.length);xs.fill(0,0,live.length);zs.fill(0,0,live.length);if(deepOverlapBoost)deep.fill(0,0,live.length);
  for(let i=0;i<live.length;i++){const e=live[i];rs[i]=radii.get(e);masses[i]=e.mass||1;moves[i]=Number(movable(e))}
  let overlaps=0,blocked=0,corrected=0;
  const policies=policyFor?live.map(e=>policyFor(e)):null;
  let relaxed=0;
  for(let i=0;i<live.length;i++){
   const e=live[i],r=rs[i],moveE=moves[i];
   for(const other of grid.near(e.x,e.z,spacing*(r+maxRadius))){
    const j=indices.get(other);if(j<=i)continue;
    const moveOther=moves[j];if(!moveE&&!moveOther)continue;
    let dx=e.x-other.x,dz=e.z-other.z;const d2=dx*dx+dz*dz,min=spacing*(r+rs[j])*(policies?Math.max(policies[i].spacing,policies[j].spacing):1);
    if(d2>=min*min)continue;
    let d=Math.sqrt(d2);const depth=Math.min(1,Math.max(0,min-d));overlaps++;
    if(deepOverlapBoost){const severity=Math.max(0,1-d/((r+rs[j])*.5));deep[i]=Math.max(deep[i],severity);deep[j]=Math.max(deep[j],severity)}
    if(d<1e-8){dx=-1;dz=0;d=1}
    const x=dx/d*depth,z=dz/d*depth,ma=masses[i],mb=masses[j];
    if(moveE){const f=Math.min(2,mb/ma);xs[i]+=x*f;zs[i]+=z*f}
    if(moveOther){const f=Math.min(2,ma/mb);xs[j]-=x*f;zs[j]-=z*f}
   }
  }
  for(let i=0;i<live.length;i++){
   const x=xs[i],z=zs[i];if(!x&&!z)continue;const e=live[i],n=Math.max(1,Math.hypot(x,z));
   const rate=correctionSpeed*(1+(deepOverlapBoost?deepOverlapBoost*deep[i]:0))*(policies?policies[i].strength:1);
   if(policies&&policies[i].strength<1)relaxed++;
   const end={x:e.x+x/n*rate*dt,z:e.z+z/n*rate*dt};
   const q=resolveSweptRoadDisplacement(road,e,end,{margin:rs[i]});blocked+=Number(q.blocked);corrected++;e.x=q.point.x;e.z=q.point.z;
  }
  return {overlaps,corrected,blocked,...(policies?{relaxed}:{})};
 }
 function separate(enemies,dt,options){
  if(pairwise)return separatePairs(enemies,dt,options);
  if(options?.policyFor)throw Error('Adaptive separation requires pairwise traffic');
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
 return {prepare,speedScale,passingSide,separate};
}
