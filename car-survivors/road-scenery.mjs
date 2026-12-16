// Shared visual-only placement, independent of gameplay RNG.
// A boundary distance certificate keeps entire decorative footprints off the road.
import {sceneryDefinitions} from './scenery.mjs';
import {surfaceDefinitions} from './surface.mjs';
import {createRoadSpawnCandidates} from './road-spawn.mjs';
const cache=new WeakMap();
export function authoredScenery(road){
 if(cache.has(road))return cache.get(road);
 const source=sceneryDefinitions(road.id),buildings=[],trees=[],lamps=[],benches=[],patches=[],used=[];
 const segments=road.boundary.segments.filter(s=>!road.solidObstacles?.some(o=>Math.hypot(s.a.x-o.x,s.a.z-o.z)<=o.radius+.01));
 const length=segments.map(s=>Math.hypot(s.b.x-s.a.x,s.b.z-s.a.z)),total=length.reduce((a,b)=>a+b,0);
 function at(distance){let i=0;while(i<segments.length-1&&distance>length[i])distance-=length[i++];const s=segments[i],l=length[i],t=distance/l;return {x:s.a.x+(s.b.x-s.a.x)*t,z:s.a.z+(s.b.z-s.a.z)*t,nx:(s.b.z-s.a.z)/l,nz:-(s.b.x-s.a.x)/l}}
 function place(list,out,radius,offset){
  for(let i=0;i<list.length;i++){
   const item=list[i],r=radius(item);
   for(let attempt=0;attempt<8;attempt++){
    const p=at(((i+.5+attempt*.173)/list.length*total)%total),d=r+offset+attempt*2;
    const q={x:p.x+p.nx*d,z:p.z+p.nz*d};
    if(road.contains(q)||road.nearestBoundary(q).distance<r+1||used.some(a=>Math.hypot(a.x-q.x,a.z-q.z)<a.r+r+1))continue;
    used.push({...q,r});out.push({...item,...q,yaw:Math.atan2(p.nx,p.nz),footprint:r});break;
   }
  }
 }
 place(source.buildings,buildings,b=>Math.hypot(b.width,b.depth)/2,4);
 place(source.trees,trees,t=>t.width*.65,2);
 place(source.lamps,lamps,()=>1,1.5);
 place(source.benches,benches,()=>1,2);
 const candidates=createRoadSpawnCandidates(road,{step:4,layout:'regular'}),surface=surfaceDefinitions(road.id);
 for(let i=0;i<surface.length;i++){const q=surface[i],p=candidates[Math.floor((i+.5)*candidates.length/surface.length)];if(p&&road.contains(p,Math.hypot(q.w,q.l)/2))patches.push({...q,...p})}
 const result={buildings,trees,lamps,benches,patches};cache.set(road,result);return result;
}
