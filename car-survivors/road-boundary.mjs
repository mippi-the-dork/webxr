// Boundary extraction for the union of R3 sampled polygons.
// Split each edge at intersections, discard covered portions, orient road-left.
const cross=(a,b)=>a.x*b.z-a.z*b.x;
const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
const dot=(a,b)=>a.x*b.x+a.z*b.z;
const at=(a,d,t)=>({x:a.x+d.x*t,z:a.z+d.z*t});
const clamp=t=>Math.max(0,Math.min(1,t));
function bounds(p){return {x0:Math.min(...p.map(q=>q.x)),x1:Math.max(...p.map(q=>q.x)),z0:Math.min(...p.map(q=>q.z)),z1:Math.max(...p.map(q=>q.z))}}
const overlaps=(a,b,e)=>a.x0<=b.x1+e&&b.x0<=a.x1+e&&a.z0<=b.z1+e&&b.z0<=a.z1+e;
function contains(p,q){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[j],b=p[i];if((a.z>q.z)!==(b.z>q.z)&&q.x<(b.x-a.x)*(q.z-a.z)/(b.z-a.z)+a.x)inside=!inside}return inside}
export function extractRoadBoundaries(surface,{epsilon=1e-6}={}){
 if(!Number.isFinite(epsilon)||epsilon<=0)throw Error('Invalid boundary tolerance');
 const polys=surface.polygons.map(p=>({p:p.points,b:bounds(p.points)}));
 const edges=[];
 for(let owner=0;owner<polys.length;owner++){const p=polys[owner].p;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],d=sub(b,a),len=Math.hypot(d.x,d.z);if(len>epsilon)edges.push({a,b,d,len,owner,box:bounds([a,b]),cuts:[0,1]})}}
 // Sweep along x to limit comparisons to overlapping edge bounds.
 edges.sort((a,b)=>a.box.x0-b.box.x0);
 for(let i=0;i<edges.length;i++){const a=edges[i];for(let j=i+1;j<edges.length&&edges[j].box.x0<=a.box.x1+epsilon;j++){const b=edges[j];if(a.owner===b.owner||!overlaps(a.box,b.box,epsilon))continue;const q=sub(b.a,a.a),den=cross(a.d,b.d);
 if(Math.abs(den)>epsilon*a.len*b.len){const t=cross(q,b.d)/den,u=cross(q,a.d)/den;if(t>=-epsilon/a.len&&t<=1+epsilon/a.len&&u>=-epsilon/b.len&&u<=1+epsilon/b.len){a.cuts.push(clamp(t));b.cuts.push(clamp(u))}}
 else if(Math.abs(cross(q,a.d))/a.len<=epsilon){for(const p of [b.a,b.b]){const t=dot(sub(p,a.a),a.d)/(a.len*a.len);if(t>0&&t<1)a.cuts.push(t)}for(const p of [a.a,a.b]){const t=dot(sub(p,b.a),b.d)/(b.len*b.len);if(t>0&&t<1)b.cuts.push(t)}}}}
 const key=p=>Math.round(p.x/epsilon)+','+Math.round(p.z/epsilon);
 const unique=new Map();
 for(const e of edges){const cuts=e.cuts.sort((a,b)=>a-b),near=polys.filter(p=>overlaps(p.b,e.box,epsilon*8));for(let i=1;i<cuts.length;i++){const t=cuts[i-1],u=cuts[i];if((u-t)*e.len<=epsilon)continue;const a=at(e.a,e.d,t),b=at(e.a,e.d,u),m=at(e.a,e.d,(t+u)/2),offset=Math.min(epsilon*4,(u-t)*e.len/8),n={x:-e.d.z/e.len*offset,z:e.d.x/e.len*offset};const left=near.some(p=>contains(p.p,at(m,n,1))),right=near.some(p=>contains(p.p,at(m,n,-1)));if(left===right)continue;const start=left?a:b,end=left?b:a,k=key(start)+'>'+key(end);if(!unique.has(k)&&key(start)!==key(end))unique.set(k,{a:start,b:end})}}
 const segments=[...unique.values()],out=new Map(),used=new Set(),loops=[],open=[];
 segments.forEach((s,i)=>{const k=key(s.a);if(!out.has(k))out.set(k,[]);out.get(k).push(i)});
 for(let i=0;i<segments.length;i++){if(used.has(i))continue;let at=i;const points=[],start=key(segments[i].a);let closed=false;while(at!==undefined&&!used.has(at)){used.add(at);const s=segments[at];points.push(s.a);const k=key(s.b);if(k===start){closed=true;break}const choices=(out.get(k)||[]).filter(j=>!used.has(j));if(!choices.length){points.push(s.b);break}const v=sub(s.b,s.a);at=choices.sort((a,b)=>{const angle=j=>{const w=sub(segments[j].b,segments[j].a);return Math.atan2(cross(v,w),dot(v,w))};return angle(b)-angle(a)})[0]}
 if(closed&&points.length>=3){const area=points.reduce((sum,p,i)=>sum+cross(p,points[(i+1)%points.length]),0)/2;loops.push({points,area,kind:area>0?'exterior':'island'})}else open.push(points)}
 return {segments,loops,open,valid:open.length===0&&loops.length>0};
}
export function nearestRoadBoundary(boundary,p){let best=null;for(const s of boundary.segments){const d=sub(s.b,s.a),t=clamp(dot(sub(p,s.a),d)/dot(d,d)),point=at(s.a,d,t),distance=Math.hypot(p.x-point.x,p.z-point.z);if(!best||distance<best.distance)best={point,distance,normal:{x:-d.z/Math.hypot(d.x,d.z),z:d.x/Math.hypot(d.x,d.z)}}}return best}
