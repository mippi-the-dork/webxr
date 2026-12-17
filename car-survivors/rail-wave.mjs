// A wave follows the authored centerline graph, choosing the most forward
// outgoing edge at each junction. Stable edge IDs break directional ties.
import {combatRoad} from './road-combat-geometry.mjs';
import {resolveSweptRoadDisplacement} from './road-sweep.mjs';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
export const RAIL_WAVE_MARGIN=.15,RAIL_WAVE_THICKNESS=.5;
export function createRailWave(s,v,source,forward,followRoad=true){
 if(!followRoad)return {x:s.p.x,z:s.p.z,dx:Math.cos(forward),dz:Math.sin(forward),remaining:v.radius,speed:v.waveSpeed,width:v.waveWidth,damage:v.damage,source,hits:new Set(),straight:true};
 const road=combatRoad(s), graph=road.map.graph,p=s.p,q=road.nearestCenterline(p),edge=graph.edges[q.edge],a=graph.nodes[edge.a],b=graph.nodes[edge.b];
 const dx=Math.cos(forward),dz=Math.sin(forward),sign=((b.x-a.x)*dx+(b.z-a.z)*dz)>=0?1:-1;
 const t=Math.max(0,Math.min(1,q.t+sign*5/edge.length)),join=point(a,b,t);
 return {x:p.x,z:p.z,dx,dz,remaining:v.radius,speed:v.waveSpeed,width:v.waveWidth,damage:v.damage,source,hits:new Set(),edge:edge.id,node:sign>0?edge.b:edge.a,join};
}
function chooseNext(graph,w){
 const node=graph.nodes[w.node];let best=null,score=-Infinity;
 for(const id of node.edges){
  if(id===w.edge)continue;
  const edge=graph.edges[id],next=graph.nodes[edge.a===node.id?edge.b:edge.a],d=distance(node,next);
  if(d<1e-8)continue;
  const alignment=((next.x-node.x)*w.dx+(next.z-node.z)*w.dz)/d;
  if(alignment>score+1e-9||(Math.abs(alignment-score)<1e-9&&id<best?.edge)){score=alignment;best={edge:id,node:next.id}}
 }
 if(!best)return false;
 Object.assign(w,best);return true;
}
export function chevronEnds(x,z,dx,dz,width){
 return [{x:x-dx*width*.45-dz*width,z:z-dz*width*.45+dx*width},{x:x-dx*width*.45+dz*width,z:z-dz*width*.45-dx*width}];
}
function segmentDistance(p,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
 return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
}
export function waveContains(w,p){
 return chevronEnds(w.x,w.z,w.dx,w.dz,w.width).some(end=>segmentDistance(p,w,end)<=RAIL_WAVE_THICKNESS);
}
export function advanceRailWave(s,w,dt,onStep){
 const road=combatRoad(s),graph=road.map.graph;
 let budget=Math.min(w.remaining,w.speed*dt);
 if(w.straight){for(let i=0;i<256&&budget>1e-6;i++){const step=Math.min(.35,budget),end={x:w.x+w.dx*step,z:w.z+w.dz*step};const result=resolveSweptRoadDisplacement(road,w,end,{margin:RAIL_WAVE_MARGIN});if(result.blocked||result.invalidStart){w.remaining=0;break}Object.assign(w,result.point);w.remaining-=step;budget-=step;onStep(w)}return;}
 // Each iteration either consumes travel or advances a graph edge. The bound
 // also protects against degenerate geometry and abnormally large frame steps.
 for(let i=0;i<256&&budget>1e-6;i++){
  const target=w.join||graph.nodes[w.node],d=distance(w,target);
  if(d<1e-6){if(w.join){w.join=null;const edge=graph.edges[w.edge],a=graph.nodes[edge.a],b=graph.nodes[edge.b],sign=w.node===edge.b?1:-1;w.dx=(b.x-a.x)/edge.length*sign;w.dz=(b.z-a.z)/edge.length*sign;continue}if(!chooseNext(graph,w)){w.remaining=0;break}continue}
  const step=Math.min(.35,budget,d),dx=(target.x-w.x)/d,dz=(target.z-w.z)/d;
  const end={x:w.x+dx*step,z:w.z+dz*step};
  const result=resolveSweptRoadDisplacement(road,w,end,{margin:RAIL_WAVE_MARGIN});
  const moved=distance(w,result.point);
  if(moved<step*.5){w.remaining=0;break}
  w.dx=dx;w.dz=dz;w.x=result.point.x;w.z=result.point.z;
  w.remaining=Math.max(0,w.remaining-step);budget-=step;onStep(w);
 }
}
