// Exact polygon-union containment with a static cell broad phase.
// Same narrow phase and tolerances as surfaceContains, with precomputed edges.
export function createSurfaceIndex(surface,cellSize=18){
 const cells=new Map(),cell=v=>Math.floor(v/cellSize),key=(x,z)=>x+','+z;
 for(const poly of surface.polygons){
  const points=poly.points,edges=points.map((a,i)=>{const b=points[(i+1)%points.length],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);return {x:a.x,z:a.z,bx:b.x,bz:b.z,dx,dz,l,l2:l*l}});
  const xs=points.map(p=>p.x),zs=points.map(p=>p.z),pad=1e-5;
  const p={edges,convex:poly.kind==='road',x0:Math.min(...xs)-pad,x1:Math.max(...xs)+pad,z0:Math.min(...zs)-pad,z1:Math.max(...zs)+pad};
  for(let x=cell(p.x0);x<=cell(p.x1);x++)for(let z=cell(p.z0);z<=cell(p.z1);z++){const k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)}
 }
 function contains(q){
  for(const p of cells.get(key(cell(q.x),cell(q.z)))||[]){
   if(q.x<p.x0||q.x>p.x1||q.z<p.z0||q.z>p.z1)continue;
   if(p.convex){let inside=true;for(const e of p.edges)if(e.dx*(q.z-e.z)-e.dz*(q.x-e.x)<-1e-7*e.l){inside=false;break}if(inside)return true}
   else{let inside=false;for(const e of p.edges){const x=q.x-e.x,z=q.z-e.z,dot=x*e.dx+z*e.dz;if(e.l>0&&Math.abs(e.dx*z-e.dz*x)<=1e-7*e.l&&dot>=-1e-7&&dot<=e.l2+1e-7)return true;if((e.z>q.z)!==(e.bz>q.z)&&q.x<e.dx*(q.z-e.z)/e.dz+e.x)inside=!inside}if(inside)return true}
  }return false;
 }
 return Object.freeze({contains});
}
