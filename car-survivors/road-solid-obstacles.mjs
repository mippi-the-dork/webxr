// Static solid obstacles are conservative polygonal holes in the navigable surface.
// The original mesh and dressing remain intact; only collision/navigation changes.
import {createBoundaryIndex} from './road-boundary-index.mjs';
import {nearestRoadBoundary} from './road-boundary.mjs';
import {getRoadClearanceMap} from './road-clearance-grid.mjs';
const sides=24;
export function withSolidRoadObstacles(road,obstacles){
 const solids=obstacles.filter(o=>o.kind!=='pothole').map(o=>Object.freeze({x:o.x,z:o.z,radius:o.radius/Math.cos(Math.PI/sides)}));
 if(!solids.length)return road;
 for(let i=0;i<solids.length;i++){const o=solids[i];if(!road.contains(o,o.radius+.01)||solids.slice(0,i).some(q=>Math.hypot(q.x-o.x,q.z-o.z)<=q.radius+o.radius))throw Error('Invalid solid road obstacle placement')}
 const loops=solids.map(o=>{const points=Array.from({length:sides},(_,i)=>Object.freeze({x:o.x+Math.cos(-i*2*Math.PI/sides)*o.radius,z:o.z+Math.sin(-i*2*Math.PI/sides)*o.radius}));return Object.freeze({points:Object.freeze(points),kind:'island',area:-sides*o.radius*o.radius*Math.sin(2*Math.PI/sides)/2})});
 const segments=loops.flatMap(l=>l.points.map((a,i)=>Object.freeze({a,b:l.points[(i+1)%sides]})));
 const boundary=Object.freeze({...road.boundary,loops:Object.freeze([...road.boundary.loops,...loops]),segments:Object.freeze([...road.boundary.segments,...segments])}),boundaryIndex=createBoundaryIndex(boundary);
 function contains(p,margin=0){
 if(!road.contains(p,margin))return false;
 for(let i=0;i<solids.length;i++){
  const o=solids[i];if(Math.hypot(p.x-o.x,p.z-o.z)>o.radius+margin)continue;
  const points=loops[i].points;let inside=true,best=Infinity;
  for(let j=0;j<points.length;j++){const a=points[j],b=points[(j+1)%points.length],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/l));if(dx*(p.z-a.z)-dz*(p.x-a.x)>0)inside=false;best=Math.min(best,Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz))}
  if(inside||best<margin)return false;
 }
 return true;
}
 function clearInteriorMotion(a,b,margin){const d=Math.hypot(a.x-b.x,a.z-b.z);return road.clearInteriorMotion(a,b,margin)&&solids.every(o=>Math.hypot(a.x-o.x,a.z-o.z)>o.radius+margin+d+1e-6)}
 return Object.freeze({...road,boundary,boundaryIndex,contains,clearInteriorMotion,nearestBoundary:p=>nearestRoadBoundary(boundary,p),solidObstacles:Object.freeze(solids)});
}
// Verify the largest navigation class remains connected, including the start.
export function connectedObstacleRoad(road,start,radius=3.25){
 const layer=getRoadClearanceMap(road).forRadius(radius),g=layer.grid;
 let root=g.cellAt(start);
 if(!layer.isOpen(root)){let best=Infinity;root=-1;for(let i=0;i<g.count;i++)if(layer.isOpen(i)){const p=g.center(i),d=Math.hypot(p.x-start.x,p.z-start.z);if(d<best){best=d;root=i}}}
 if(root<0)return false;
 const seen=new Uint8Array(g.count),queue=[root];seen[root]=1;
 for(let head=0;head<queue.length;head++)for(let d=0;d<8;d++){const j=layer.neighbor(queue[head],d);if(j>=0&&!seen[j]){seen[j]=1;queue.push(j)}}
 return queue.length===layer.openCount;
}
