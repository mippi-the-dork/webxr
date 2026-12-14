// R3 surface primitives. Coordinates are world-space x/z.
// Each polygon is CCW; their union is the authoritative sampled surface.
const TAU=Math.PI*2;
const P=(x,z)=>({x,z});
const add=(a,b)=>P(a.x+b.x,a.z+b.z);
const mul=(a,k)=>P(a.x*k,a.z*k);
const cross=(a,b)=>a.x*b.z-a.z*b.x;
const sub=(a,b)=>P(a.x-b.x,a.z-b.z);
const unit=a=>mul(a,1/Math.hypot(a.x,a.z));
const dir=a=>P(Math.cos(a),Math.sin(a));
const area=p=>p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0)/2;
const ccw=p=>area(p)<0?p.reverse():p;
function arc(c,r,start,sweep,error){
 const step=Math.min(Math.PI/8,2*Math.acos(Math.max(-1,1-error/r)));
 const n=Math.max(1,Math.ceil(Math.abs(sweep)/Math.max(step,1e-5)));
 return Array.from({length:n+1},(_,i)=>add(c,mul(dir(start+sweep*i/n),r)));
}
function capsule(a,b,h,error){
 const angle=Math.atan2(b.z-a.z,b.x-a.x);
 return ccw([...arc(b,h,angle-Math.PI/2,Math.PI,error),...arc(a,h,angle+Math.PI/2,Math.PI,error)]);
}
function inside(poly,p){
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],d=sub(b,a),q=sub(p,a);
  if(cross(d,q)<-1e-7*Math.hypot(d.x,d.z))return false;
 }
 return true;
}
// Fillet wedges are concave: use ray parity with explicit boundary inclusion.
function inPolygon(poly,p){
 let result=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[j],b=poly[i],d=sub(b,a),q=sub(p,a),len=Math.hypot(d.x,d.z);
  if(len>0&&Math.abs(cross(d,q))<=1e-7*len&&q.x*d.x+q.z*d.z>=-1e-7&&q.x*d.x+q.z*d.z<=len*len+1e-7)return true;
  if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)result=!result;
 }
 return result;
}
// Follow nearly collinear degree-two samples without treating them as junctions.
function tangentReach(graph,node,edgeId,error){
 const first=graph.edges[edgeId],next=graph.nodes[first.a===node.id?first.b:first.a],v=sub(next,node),length=Math.hypot(v.x,v.z);
 if(length<1e-8)return 0;
 const u=mul(v,1/length);let reach=length,previous=edgeId,current=next;
 const visited=new Set([node.id,current.id]);
 while(current.edges.length===2){
  const id=current.edges.find(id=>id!==previous),edge=graph.edges[id],other=graph.nodes[edge.a===current.id?edge.b:edge.a];
  if(visited.has(other.id))break;
  const offset=sub(other,node),along=offset.x*u.x+offset.z*u.z;
  if(along<=reach||Math.abs(cross(u,offset))>error)break;
  reach=along;previous=id;current=other;visited.add(current.id);
 }
 return reach;
}
export function buildRoadSurface(graph,{filletRatio=.5,error=.05}={}){
 if(!Number.isFinite(graph.width)||graph.width<=0||!Number.isFinite(error)||error<=0||!Number.isFinite(filletRatio)||filletRatio<0)throw Error('Invalid road surface settings');
 const h=graph.width/2, polygons=[], fillets=[], skipped=[];
 for(const e of graph.edges){
  const a=graph.nodes[e.a],b=graph.nodes[e.b];
  if(Math.hypot(b.x-a.x,b.z-a.z)>1e-8)polygons.push({kind:'road',points:capsule(a,b,h,error)});
 }
 for(const n of graph.nodes){
  // Degree-two nodes represent ordinary sampled curves, not junctions.
  if(n.edges.length<3||filletRatio===0)continue;
  const arms=n.edges.map(id=>{
   const e=graph.edges[id],other=graph.nodes[e.a===n.id?e.b:e.a],delta=sub(other,n);
   return {angle:Math.atan2(delta.z,delta.x),length:tangentReach(graph,n,id,error)};
  }).sort((a,b)=>a.angle-b.angle);
  for(let i=0;i<arms.length;i++){
   const a=arms[i],b=arms[(i+1)%arms.length],gap=(b.angle-a.angle+TAU)%TAU;
   if(gap<1e-5||gap>=Math.PI-1e-5)continue;
   const half=gap/2,tan=Math.tan(half);
   // Limit tangent reach to half the adjacent graph edges, reserving space
   // for neighboring junctions. Short sampled segments can suppress fillets.
   const available=Math.min(a.length,b.length)/2;
   const r=Math.min(graph.width*filletRatio,available*tan-h);
   if(r<=1e-5){skipped.push({node:n.id,gap,reason:'insufficient tangent reach'});continue;}
   const bis=a.angle+half,corner=add(n,mul(dir(bis),h/Math.sin(half)));
   const c=add(n,mul(dir(bis),(h+r)/Math.sin(half)));
   const start=a.angle-Math.PI/2,end=b.angle+Math.PI/2;
   const sweep=gap-Math.PI;
   const curve=arc(c,r,start,sweep,error);
   const points=ccw([corner,...curve]);
   polygons.push({kind:'fillet',points});
   fillets.push({node:n.id,radius:r,requestedRadius:graph.width*filletRatio,center:c,points:curve});
  }
 }
 return {width:graph.width,error,polygons,fillets,skipped};
}
export function surfaceContains(surface,p){
 return surface.polygons.some(s=>s.kind==='road'?inside(s.points,p):inPolygon(s.points,p));
}
