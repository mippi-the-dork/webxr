// Centerlines describe connectivity, not a compulsory driving lane.
import {sweepRoadBoundary} from './road-sweep.mjs';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function lateralPreference(id){
 // Low-discrepancy distribution, stable across replans; no random per-frame weaving.
 const n=Number.isFinite(id)?id:0;
 return ((.5+n*.6180339887498949)%1+1)%1*2-1;
}
export function spreadRoadRoute(road,route,preference,margin,{sampleStep=7,mergeDistance=18,departureDistance=10,roadFraction=.72,start=null,horizon=Infinity}={}){
 if(!route?.points?.length||route.points.length<2||Math.abs(preference)<1e-6)return route;
 const total=route.points.slice(1).reduce((sum,p,i)=>sum+distance(route.points[i],p),0);
 const center=[route.points[0]],arc=[0];
 outer:for(let i=1;i<route.points.length;i++){
  const a=route.points[i-1],b=route.points[i],len=distance(a,b);
  if(len<1e-8)continue;
  const n=Math.ceil(len/sampleStep);
  for(let j=1;j<=n;j++){center.push(j===n?b:{x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n});arc.push(arc.at(-1)+len/n);if(arc.at(-1)>horizon+sampleStep&&arc.at(-1)<total-1e-7)break outer}
 }
 const truncated=arc.at(-1)<total-1e-7,maxOffset=Math.max(0,road.map.graph.width/2-margin-1)*roadFraction*Math.max(-1,Math.min(1,preference));
 const clear=(a,b)=>road.contains(a,margin)&&road.contains(b,margin)&&!sweepRoadBoundary(road.boundary,a,b,margin,road.boundaryIndex);
 const origin=start&&road.contains(start,margin)?{x:start.x,z:start.z}:center[0];
 const points=[origin];
 // Preserve the existing lateral position on replans instead of pulling back to the centerline.
 const first=center[1],dx0=first?first.x-center[0].x:0,dz0=first?first.z-center[0].z:0,len0=Math.hypot(dx0,dz0);
 const initial=len0?((origin.z-center[0].z)*dx0-(origin.x-center[0].x)*dz0)/len0:0;
 for(let i=1;i<center.length-1;i++){
  const p=center[i],a=center[i-1],b=center[i+1],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  const blend=Math.min(1,arc[i]/departureDistance),offset=(initial*(1-blend)+maxOffset*blend)*Math.min(1,(total-arc[i])/mergeDistance);
  let chosen=null;
  if(len>1e-8)for(const fraction of [1,.5,0]){
   const q={x:p.x-dz/len*offset*fraction,z:p.z+dx/len*offset*fraction};
   // Preserve an escape to the next centerline point at tight bends.
   if(clear(points.at(-1),q)&&clear(q,b)){chosen=q;break}
  }
  if(!chosen){if(clear(points.at(-1),p))chosen=p;else return route}
  points.push(chosen);
 }
 if(truncated){if(points.length<2)return route;return {...route,points,truncated:true}}
 if(!clear(points.at(-1),center.at(-1)))return route;
 points.push(route.points.at(-1));
 return {...route,points};
}
