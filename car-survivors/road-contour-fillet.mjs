// Optional second-stage rounding for curved approaches. Work on the actual
// union contour, not the sampled centerline. Keep road on the left.
import {extractRoadBoundaries} from './road-boundary.mjs';
const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
const add=(a,b)=>({x:a.x+b.x,z:a.z+b.z});
const mul=(a,k)=>({x:a.x*k,z:a.z*k});
const dot=(a,b)=>a.x*b.x+a.z*b.z;
const cross=(a,b)=>a.x*b.z-a.z*b.x;
const len=a=>Math.hypot(a.x,a.z);
const unit=a=>mul(a,1/len(a));
const dist=(a,b)=>len(sub(a,b));
const signedArea=p=>p.reduce((s,q,i)=>s+cross(q,p[(i+1)%p.length]),0)/2;
function signature(b){return [b.loops.filter(l=>l.kind==='exterior').length,b.loops.filter(l=>l.kind==='island').length].join(':')}
function reach(points,i,step,tolerance){
 const n=points.length,p=points[i],v=unit(sub(points[(i+step+n)%n],p));
 let d=0;
 for(let k=1;k<n;k++){
  const q=sub(points[(i+step*k+n*n)%n],p),projection=dot(q,v);
  if(projection<=d||Math.abs(cross(q,v))>tolerance)break;
  d=projection;
 }
 return {v,d};
}
// Generate conservative circular wedges at sharp reflex contour vertices
// near previously skipped junctions. Reserve half of each local tangent.
export function refineCurvedJunctions(graph,surface,{minimumTurn=Math.PI/6,minimumRadius=.25}={}){
 const initial=extractRoadBoundaries(surface);
 if(!initial.valid||!surface.skipped.length)return {surface,boundary:initial,added:0,rejected:0};
 const near=surface.skipped.map(s=>graph.nodes[s.node]),target=surface.width/2;
 const candidates=[];
 for(const loop of initial.loops){
  const p=loop.points;
  for(let i=0;i<p.length;i++){
   const c=p[i],j=near.reduce((best,n)=>!best||dist(n,c)<dist(best,c)?n:best,null);
   if(!j||dist(j,c)>surface.width*1.5)continue;
   const a=reach(p,i,-1,1e-6),b=reach(p,i,1,1e-6);
   if(!a.d||!b.d)continue;
   const incoming=mul(a.v,-1),turn=Math.atan2(cross(incoming,b.v),dot(incoming,b.v));
   if(turn>-minimumTurn||turn<=-Math.PI+1e-5)continue;
   const theta=Math.PI+turn,half=theta/2,tan=Math.tan(half);
   const r=Math.min(target,Math.min(a.d,b.d)*.5*tan);
   if(r<minimumRadius)continue;
   const t=r/tan,A=add(c,mul(a.v,t)),B=add(c,mul(b.v,t));
   const center=add(c,mul(unit(add(a.v,b.v)),r/Math.sin(half)));
   const start=Math.atan2(A.z-center.z,A.x-center.x);
   const end=Math.atan2(B.z-center.z,B.x-center.x);
   const sweep=Math.atan2(Math.sin(end-start),Math.cos(end-start));
   const maxStep=Math.min(Math.PI/12,2*Math.acos(Math.max(-1,1-surface.error/r)));
   const count=Math.max(2,Math.ceil(Math.abs(sweep)/maxStep));
   const arc=Array.from({length:count+1},(_,k)=>add(center,{x:r*Math.cos(start+sweep*k/count),z:r*Math.sin(start+sweep*k/count)}));
   arc[0]=A;arc[count]=B;
   const points=[c,...arc];if(signedArea(points)<0)points.reverse();
   candidates.push({kind:'fillet',points,radius:r,node:j.id});
  }
 }
 if(!candidates.length)return {surface,boundary:initial,added:0,rejected:0};
 const refined={...surface,polygons:[...surface.polygons,...candidates],contourFillets:candidates};
 const boundary=extractRoadBoundaries(refined);
 // Never accept an open contour or changed number of components/islands.
 if(!boundary.valid||signature(boundary)!==signature(initial))return {surface,boundary:initial,added:0,rejected:candidates.length};
 return {surface:refined,boundary,added:candidates.length,rejected:0};
}
