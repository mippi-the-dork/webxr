// Map-independent road graph foundation. Inputs are sampled world-space centerlines.
// SVG parsing and live simulation integration are deliberately separate.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const cross=(a,b)=>a.x*b.z-a.z*b.x;
const sub=(a,b)=>({x:a.x-b.x,z:a.z-b.z});
const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const clamp=t=>Math.max(0,Math.min(1,t));
function project(p,a,b){const d=sub(b,a),n=d.x*d.x+d.z*d.z,t=n?clamp(((p.x-a.x)*d.x+(p.z-a.z)*d.z)/n):0;return {t,point:lerp(a,b,t)}}
export function buildRoadGraph(paths,{width=36,tolerance=.05}={}){
 if(!Number.isFinite(width)||width<=0||!Number.isFinite(tolerance)||tolerance<=0)throw Error('Invalid road dimensions');
 const segments=[];
 for(const path of paths){if(!Array.isArray(path.points)||path.points.length<2)throw Error('Road requires two points');const points=path.points;if(points.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.z)))throw Error('Invalid road coordinate');for(let i=0;i<points.length-1+(path.closed?1:0);i++){const a=points[i],b=points[(i+1)%points.length];if(dist(a,b)>1e-8)segments.push({a,b,cuts:[0,1],source:path.id})}}
 // Split ground-level crossings and snap endpoints to intersected centerlines.
 for(let i=0;i<segments.length;i++)for(let j=i+1;j<segments.length;j++){
 const A=segments[i],B=segments[j],u=sub(A.b,A.a),v=sub(B.b,B.a),d=sub(B.a,A.a),den=cross(u,v);
 if(Math.abs(den)>1e-10){const t=cross(d,v)/den,k=cross(d,u)/den;if(t>=0&&t<=1&&k>=0&&k<=1){A.cuts.push(t);B.cuts.push(k)}}
 for(const p of [A.a,A.b]){const q=project(p,B.a,B.b);if(dist(p,q.point)<=tolerance)B.cuts.push(q.t)}
 for(const p of [B.a,B.b]){const q=project(p,A.a,A.b);if(dist(p,q.point)<=tolerance)A.cuts.push(q.t)}
 }
 const nodes=[],edges=[],pairs=new Set();
 function node(p){const old=nodes.find(n=>dist(n,p)<=tolerance);if(old)return old.id;const id=nodes.length;nodes.push({...p,id,edges:[]});return id}
 for(const s of segments){const cuts=[...new Set(s.cuts)].sort((a,b)=>a-b);for(let i=1;i<cuts.length;i++){const a=node(lerp(s.a,s.b,cuts[i-1])),b=node(lerp(s.a,s.b,cuts[i]));if(a===b)continue;const key=[a,b].sort((x,y)=>x-y).join(':');if(pairs.has(key))continue;pairs.add(key);const id=edges.length;edges.push({id,a,b,length:dist(nodes[a],nodes[b]),source:s.source});nodes[a].edges.push(id);nodes[b].edges.push(id)}}
 return {width,nodes,edges};
}
export function nearestRoad(graph,p){let best=null;for(const e of graph.edges){const q=project(p,graph.nodes[e.a],graph.nodes[e.b]),distance=dist(p,q.point);if(!best||distance<best.distance)best={edge:e.id,t:q.t,point:q.point,distance}}return best}
export function roadContains(graph,p,margin=0){const q=nearestRoad(graph,p);return !!q&&q.distance<=graph.width/2-margin}
export function shortestRoadRoute(graph,start,goal){if(!graph.nodes[start]||!graph.nodes[goal])return null;const d=graph.nodes.map(()=>Infinity),prev=new Map(),open=new Set(graph.nodes.map(n=>n.id));d[start]=0;while(open.size){let at=-1;for(const i of open)if(at<0||d[i]<d[at])at=i;if(!Number.isFinite(d[at]))break;open.delete(at);if(at===goal){const nodes=[at],edges=[];while(at!==start){const q=prev.get(at);edges.unshift(q.edge);at=q.from;nodes.unshift(at)}return {nodes,edges,length:d[goal]}}for(const id of graph.nodes[at].edges){const e=graph.edges[id],next=e.a===at?e.b:e.a,nd=d[at]+e.length;if(nd<d[next]){d[next]=nd;prev.set(next,{from:at,edge:id})}}}return null}
export function scaleRoadPaths(paths,strokeWidth,worldWidth=36){if(!Number.isFinite(strokeWidth)||strokeWidth<=0||!Number.isFinite(worldWidth)||worldWidth<=0)throw Error('Invalid SVG stroke width');const k=worldWidth/strokeWidth;return paths.map(p=>({...p,points:p.points.map(q=>({x:q.x*k,z:q.z*k}))}))}
