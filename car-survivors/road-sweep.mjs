// Continuous swept circle against the authoritative road contour segments.
const dot=(a,b)=>a.x*b.x+a.z*b.z;
const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
const at=(a,d,t)=>({x:a.x+d.x*t,z:a.z+d.z*t});
export function sweepRoadBoundary(boundary,start,end,radius,index=null){
 if(!Number.isFinite(radius)||radius<=0||![start.x,start.z,end.x,end.z].every(Number.isFinite))throw Error('Invalid road sweep');
 const d=sub(end,start),A=dot(d,d);if(A<1e-20)return null;
 let best=null;
 function candidate(t,n,s){
  if(t<-1e-9||t>1+1e-9||dot(d,n)>=-1e-9)return;
  t=Math.max(0,Math.min(1,t));if(!best||t<best.t)best={t,point:at(start,d,t),normal:n,segment:s};
 }
 const candidates=index?index.query(Math.min(start.x,end.x)-radius,Math.min(start.z,end.z)-radius,Math.max(start.x,end.x)+radius,Math.max(start.z,end.z)+radius):boundary.segments;
 for(const s of candidates){
  if(Math.max(start.x,end.x)+radius<Math.min(s.a.x,s.b.x)||Math.min(start.x,end.x)-radius>Math.max(s.a.x,s.b.x)||Math.max(start.z,end.z)+radius<Math.min(s.a.z,s.b.z)||Math.min(start.z,end.z)-radius>Math.max(s.a.z,s.b.z))continue;
  const e=sub(s.b,s.a),l=Math.hypot(e.x,e.z);if(l<1e-12)continue;
  const u={x:e.x/l,z:e.z/l},n={x:-u.z,z:u.x},q=sub(start,s.a),vn=dot(d,n);
  if(vn<-1e-9){const t=(radius-dot(q,n))/vn,along=dot(sub(at(start,d,t),s.a),u);if(along>=-1e-8&&along<=l+1e-8)candidate(t,n,s)}
  for(const p of [s.a,s.b]){
   const v=sub(start,p),B=dot(v,d),C=dot(v,v)-radius*radius,D=B*B-A*C;
   if(D<0)continue;
   const t=(-B-Math.sqrt(D))/A;
   if(t<-1e-9||t>1+1e-9)continue;
   const normal=sub(at(start,d,t),p),m=Math.hypot(normal.x,normal.z);
   if(m>1e-12)candidate(t,{x:normal.x/m,z:normal.z/m},s);
  }
 }
 return best;
}
export function resolveSweptRoadDisplacement(road,start,end,{margin=.7,impactRetention=.25,maxContacts=8}={}){
 if(!Number.isFinite(margin)||margin<=0||!Number.isFinite(impactRetention)||impactRetention<0||impactRetention>1||!Number.isInteger(maxContacts)||maxContacts<1)throw Error('Invalid swept response settings');
 if(road.clearInteriorMotion?.(start,end,margin))return {point:{x:end.x,z:end.z},blocked:false,invalidStart:false,contacts:0,retention:1,normal:null};
 if(!road.contains(start,margin))return {point:{...start},blocked:true,invalidStart:true,contacts:0,retention:0};
 let p={...start},d=sub(end,start),contacts=0,retention=1,normal=null;
 for(let i=0;i<maxContacts;i++){
  const length=Math.hypot(d.x,d.z);if(length<1e-8)break;
  const target=at(p,d,1),hit=sweepRoadBoundary(road.boundary,p,target,margin,road.boundaryIndex);
  if(!hit){if(road.contains(target,margin)){p=target;break} // Conservative numerical fallback.
   let lo=0,hi=1;for(let j=0;j<24;j++){const t=(lo+hi)/2;if(road.contains(at(p,d,t),margin))lo=t;else hi=t}p=at(p,d,lo);contacts++;retention=0;break}
  contacts++;normal=hit.normal;
  const safeT=Math.max(0,hit.t-1e-6/length),safe=at(p,d,safeT);
  if(road.contains(safe,margin))p=safe;
  const into=dot(d,normal);
  retention=Math.min(retention,1-(1-impactRetention)*Math.max(0,-into/length));
  d={x:(d.x-Math.min(0,into)*normal.x)*(1-hit.t),z:(d.z-Math.min(0,into)*normal.z)*(1-hit.t)};
 }
 return {point:p,blocked:contacts>0,invalidStart:false,contacts,retention,normal};
}
