// Shared visual layout for authored roads. No change to collision or centerlines.
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function outsideIntervals(a,b,junctions,radius){
 const dx=b.x-a.x,dz=b.z-a.z,A=dx*dx+dz*dz;
 if(A<1e-12)return [];
 const cuts=[];
 for(const p of junctions){const x=a.x-p.x,z=a.z-p.z,B=2*(x*dx+z*dz),C=x*x+z*z-radius*radius,D=B*B-4*A*C;if(D<=0)continue;const lo=Math.max(0,(-B-Math.sqrt(D))/(2*A)),hi=Math.min(1,(-B+Math.sqrt(D))/(2*A));if(hi>lo)cuts.push([lo,hi])}
 cuts.sort((a,b)=>a[0]-b[0]);const out=[];let at=0;for(const [lo,hi] of cuts){if(lo>at)out.push([at,lo]);at=Math.max(at,hi)}if(at<1)out.push([at,1]);return out;
}
export function roadDressing(map,boundary,{dash=6,gap=5,markWidth=.38,curbWidth=.85,junctionClearance=map.graph.width*.85}={}){
 if(![dash,gap,markWidth,curbWidth,junctionClearance].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid road dressing dimensions');
 const junctions=map.graph.nodes.filter(n=>n.edges.length>=3),markings=[];
 for(const path of map.paths){let traveled=0;const pts=path.points,n=pts.length;
 for(let i=0;i<n-1+(path.closed?1:0);i++){const a=pts[i],b=pts[(i+1)%n],length=distance(a,b);if(length<1e-8)continue;
 for(const [lo,hi] of outsideIntervals(a,b,junctions,junctionClearance)){let at=traveled+lo*length,end=traveled+hi*length;while(at<end-1e-8){const phase=((at%(dash+gap))+(dash+gap))%(dash+gap),visible=phase<dash-1e-8,remaining=visible?dash-phase:dash+gap-phase,next=Math.min(end,at+Math.max(remaining,1e-8));if(visible&&next-at>1e-5)markings.push({a:lerp(a,b,(at-traveled)/length),b:lerp(a,b,(next-traveled)/length),width:markWidth});at=next}}
 traveled+=length}}
 // Centered thin curb strips on the authoritative boundary; visual only.
 // Miter joins are clamped to avoid long spikes at tight corners.
 const curbs=boundary.loops.map(loop=>{const p=loop.points,n=p.length,inner=[],outer=[];
 for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],l=distance(a,b),r=distance(b,c);const u={x:-(b.z-a.z)/l,z:(b.x-a.x)/l},v={x:-(c.z-b.z)/r,z:(c.x-b.x)/r},sum={x:u.x+v.x,z:u.z+v.z},m=Math.hypot(sum.x,sum.z),dir=m>1e-8?{x:sum.x/m,z:sum.z/m}:v,amount=Math.min(curbWidth,curbWidth*.5/Math.max(.25,dir.x*v.x+dir.z*v.z));inner.push({x:b.x+dir.x*amount,z:b.z+dir.z*amount});outer.push({x:b.x-dir.x*amount,z:b.z-dir.z*amount})}
 return {kind:loop.kind,inner,outer};});
 return {curbs,markings,junctions,curbWidth,markWidth,junctionClearance};
}
