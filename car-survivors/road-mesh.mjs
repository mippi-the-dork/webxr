// Deterministic scanline triangulation of oriented road contours.
// Each vertical slab is decomposed into non-overlapping trapezoids.
// Even-odd pairing preserves holes and multiple disjoint components.
// Coordinates remain double precision until renderer upload.
const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
export function triangulateRoadBoundary(boundary,{epsilon=1e-9}={}){
 if(!boundary.valid||boundary.open.length)throw Error('Cannot triangulate open road contours');
 if(!Number.isFinite(epsilon)||epsilon<=0)throw Error('Invalid mesh tolerance');
 const edges=[],xs=[];
 for(const loop of boundary.loops){
  for(let i=0;i<loop.points.length;i++){
   const a=loop.points[i],b=loop.points[(i+1)%loop.points.length];
   if(!Number.isFinite(a.x)||!Number.isFinite(a.z))throw Error('Nonfinite road vertex');
   xs.push(a.x);
   if(a.x!==b.x){const l=a.x<b.x?a:b,r=a.x<b.x?b:a;edges.push({l,r,slope:(r.z-l.z)/(r.x-l.x)})}
  }
 }
 const cuts=[...new Set(xs)].sort((a,b)=>a-b);
 edges.sort((a,b)=>a.l.x-b.l.x);
 const vertices=[],indices=[],lookup=new Map();let area=0,cursor=0,active=[];
 const height=(e,x)=>e.l.z+(x-e.l.x)*e.slope;
 const vertex=p=>{const key=p.x+','+p.z;let i=lookup.get(key);if(i===undefined){i=vertices.length;vertices.push(p);lookup.set(key,i)}return i};
 // Positive y normal in world x/y/z requires clockwise x/z winding.
 function triangle(a,b,c){
  const k=cross(a,b,c);
  if(Math.abs(k)<=epsilon)return;
  area+=Math.abs(k)/2;
  if(k>0)[b,c]=[c,b];
  indices.push(vertex(a),vertex(b),vertex(c));
 }
 for(let i=1;i<cuts.length;i++){
  const left=cuts[i-1],right=cuts[i],mid=left+(right-left)/2;
  if(right-left<=epsilon)continue;
  while(cursor<edges.length&&edges[cursor].l.x<mid)active.push(edges[cursor++]);
  active=active.filter(e=>e.r.x>mid);
  const hits=active.map(e=>({e,z:height(e,mid)})).sort((a,b)=>a.z-b.z);
  if(hits.length%2)throw Error('Odd road contour crossing count at x='+mid);
  for(let j=0;j<hits.length;j+=2){
   const lo=hits[j].e,hi=hits[j+1].e;
   const a={x:left,z:height(lo,left)},b={x:right,z:height(lo,right)},c={x:right,z:height(hi,right)},d={x:left,z:height(hi,left)};
   if(a.z>d.z+epsilon||b.z>c.z+epsilon)throw Error('Crossed road mesh boundaries');
   triangle(a,b,c);triangle(a,c,d);
  }
 }
 const expectedArea=boundary.loops.reduce((sum,l)=>sum+l.area,0);
 if(!(expectedArea>0)||Math.abs(area-expectedArea)>Math.max(1e-5,expectedArea*1e-7))throw Error('Road mesh area mismatch: '+area+' vs '+expectedArea);
 return {vertices,indices,area,expectedArea,triangleCount:indices.length/3};
}
// Renderer-ready attributes without a dependency on Three.js or the DOM.
export function roadMeshBuffers(mesh,{y=0,uvScale=36}={}){
 if(!Number.isFinite(y)||!Number.isFinite(uvScale)||uvScale<=0)throw Error('Invalid mesh buffer settings');
 const positions=new Float32Array(mesh.vertices.length*3),normals=new Float32Array(positions.length),uvs=new Float32Array(mesh.vertices.length*2);
 for(let i=0;i<mesh.vertices.length;i++){const p=mesh.vertices[i];positions.set([p.x,y,p.z],i*3);normals[i*3+1]=1;uvs.set([p.x/uvScale,p.z/uvScale],i*2)}
 return {positions,normals,uvs,indices:Uint32Array.from(mesh.indices)};
}
