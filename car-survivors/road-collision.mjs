// Authored-road collision response. Local bounded steps prevent crossing
// narrow islands between endpoint checks; exact swept contact is R4.3.
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const dot=(a,b)=>a.x*b.x+a.z*b.z;
const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
export function resolveRoadDisplacement(road,start,end,{margin=.7,maxStep=.5,impactRetention=.25}={}){
 if(![margin,maxStep,impactRetention,start.x,start.z,end.x,end.z].every(Number.isFinite)||margin<=0||maxStep<=0||impactRetention<0||impactRetention>1)throw Error('Invalid road collision settings');
 if(!road.contains(start,margin))return {point:{...start},blocked:true,invalidStart:true,contacts:0,retention:0};
 const delta=sub(end,start),length=Math.hypot(delta.x,delta.z);
 const steps=Math.max(1,Math.ceil(length/Math.min(maxStep,margin*.5)));
 if(steps>4096)throw Error('Road displacement exceeds local collision budget');
 const step={x:delta.x/steps,z:delta.z/steps};
 let p={...start},contacts=0,retention=1,normal=null;
 for(let i=0;i<steps;i++){
  const q={x:p.x+step.x,z:p.z+step.z};
  if(road.contains(q,margin)){p=q;continue}
  let lo=0,hi=1;
  for(let k=0;k<16;k++){const t=(lo+hi)/2;if(road.contains(lerp(p,q,t),margin))lo=t;else hi=t}
  p=lerp(p,q,lo);const hit=road.nearestBoundary(p);contacts++;
  if(!hit){retention=0;break}
  normal=hit.normal;
  const into=dot(step,normal),magnitude=Math.hypot(step.x,step.z);
  if(magnitude>0)retention=Math.min(retention,1-(1-impactRetention)*Math.max(0,-into/magnitude));
  // Remove only the outward component of the remaining displacement.
  const slide={x:(step.x-Math.min(0,into)*normal.x)*(1-lo),z:(step.z-Math.min(0,into)*normal.z)*(1-lo)};
  const next={x:p.x+slide.x,z:p.z+slide.z};
  if(road.contains(next,margin))p=next;
  else if(Math.hypot(slide.x,slide.z)>1e-8){let a=0,b=1;for(let k=0;k<16;k++){const t=(a+b)/2;if(road.contains(lerp(p,next,t),margin))a=t;else b=t}p=lerp(p,next,a)}
 }
 return {point:p,blocked:contacts>0,invalidStart:false,contacts,retention,normal};
}
