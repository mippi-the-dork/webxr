// Mechanical geometry constants shared with the presentation layer.
export const RAIL_HALF_WIDTH=1.1,CRYO_DOT=.94,BOOST_DOT=.55,MINE_TRIGGER=1.6;
export const cleaverDot=count=>count>=2?.85:.65;
export function railContains(dx,dz,a,r){const d=Math.hypot(dx,dz);return d<=r&&dx*Math.cos(a)+dz*Math.sin(a)>0&&Math.abs(dx*Math.sin(a)-dz*Math.cos(a))<=RAIL_HALF_WIDTH}
export function circleSegments(x,z,r,color,alpha=.4,n=24){const out=[];for(let i=0;i<n;i++){const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;out.push({x1:x+Math.cos(a)*r,z1:z+Math.sin(a)*r,x2:x+Math.cos(b)*r,z2:z+Math.sin(b)*r,color,alpha,width:.055})}return out}
export function attackBoundary(e){const {x,z,radius:r}=e,a=e.angle||0,alpha=Math.max(0,Math.min(.45,e.life/(e.total||.25)*.45)),out=[],c=e.kind==='cryo'?0xa8eaff:e.kind==='rail'?0xe9efff:e.kind==='cleaver'?0xf4e6bc:0xe3c497;
 const line=(x1,z1,x2,z2)=>out.push({x1,z1,x2,z2,color:c,alpha,width:.055});
 const pt=(a,d)=>[x+Math.cos(a)*d,z+Math.sin(a)*d];
 if(e.muzzle||!(r>0))return out;
 if(e.kind==='rail'&&e.shape==='beam'){const w=Math.min(RAIL_HALF_WIDTH,r),d=Math.sqrt(Math.max(0,r*r-w*w)),left=pt(a+Math.PI/2,w),right=pt(a-Math.PI/2,w),end=pt(a,d),L=[end[0]+left[0]-x,end[1]+left[1]-z],R=[end[0]+right[0]-x,end[1]+right[1]-z];line(...left,...L);line(...right,...R);const half=Math.asin(w/r);for(let j=0;j<6;j++)line(...pt(a-half+2*half*j/6,r),...pt(a-half+2*half*(j+1)/6,r));return out}
 if(e.kind==='cleaver'&&e.shape==='arc'||['cryo','boost-arc'].includes(e.kind)&&e.shape==='beam'){const centers=e.kind==='cleaver'?[a-Math.PI/2,a+Math.PI/2]:[a],half=e.kind==='cleaver'?(e.half??Math.asin(.65)):Math.acos(e.kind==='cryo'?CRYO_DOT:BOOST_DOT);for(const b of centers){line(x,z,...pt(b-half,r));line(x,z,...pt(b+half,r));for(let j=0;j<8;j++)line(...pt(b-half+2*half*j/8,r),...pt(b-half+2*half*(j+1)/8,r))}return out}
 if(e.shape==='burst'&&['rocket','pulse','drone','tesla','repulsor','charge','revenge','distance','vortex'].includes(e.kind))return circleSegments(x,z,r,c,alpha,24);
 return out;
}
