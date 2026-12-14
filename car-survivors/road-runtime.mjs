// Static authored-road runtime. Cached CPU geometry is shared by renderers and
// future simulation adapters. GPU resources remain owned by each renderer.
import {createSurfaceIndex} from './road-surface-index.mjs';
import {createBoundaryIndex} from './road-boundary-index.mjs';
import {authoredRoadMap} from './authored-roads.mjs';
import {buildRoadSurface,surfaceContains} from './road-surface.mjs';
import {refineCurvedJunctions} from './road-contour-fillet.mjs';
import {triangulateRoadBoundary,roadMeshBuffers} from './road-mesh.mjs';
import {roadDressing} from './road-dressing.mjs';
import {nearestRoad,shortestRoadRoute} from './road-graph.mjs';
import {nearestRoadBoundary} from './road-boundary.mjs';
const freeze=(v)=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){for(const q of Object.values(v))freeze(q);Object.freeze(v)}return v};
function build(id){
 const map=authoredRoadMap(id);if(!map)return null;
 const refined=refineCurvedJunctions(map.graph,buildRoadSurface(map.graph));
 const mesh=triangulateRoadBoundary(refined.boundary);
 const points=refined.boundary.loops.flatMap(l=>l.points),xs=points.map(p=>p.x),zs=points.map(p=>p.z);
 const bounds={x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
 const dressing=roadDressing(map,refined.boundary);
 const data=freeze({id,map,...refined,mesh,bounds,dressing});
 const {surface,boundary}=data;
 const boundaryIndex=createBoundaryIndex(boundary),surfaceIndex=createSurfaceIndex(surface);
 const boundaryDistance=(p,margin)=>boundaryIndex.query(p.x-margin,p.z-margin,p.x+margin,p.z+margin).some(s=>{const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,l=dx*dx+dz*dz,t=l?Math.max(0,Math.min(1,((p.x-s.a.x)*dx+(p.z-s.a.z)*dz)/l)):0;return Math.hypot(p.x-s.a.x-t*dx,p.z-s.a.z-t*dz)<margin});
 return Object.freeze({...data,boundaryIndex,
  contains(p,margin=0){if(!Number.isFinite(margin)||margin<0)throw Error('Invalid clearance');if(!Number.isFinite(p.x)||!Number.isFinite(p.z)||p.x<bounds.x0||p.x>bounds.x1||p.z<bounds.z0||p.z>bounds.z1)return false;return surfaceIndex.contains(p)&&(margin===0||!boundaryDistance(p,margin))},
  // A valid start with clearance greater than the displacement certifies the whole sweep.
  clearInteriorMotion(start,end,margin){const distance=Math.hypot(end.x-start.x,end.z-start.z);return Number.isFinite(distance)&&Number.isFinite(margin)&&margin>0&&surfaceIndex.contains(start)&&!boundaryDistance(start,margin+distance+1e-6)},
  nearestBoundary(p){return nearestRoadBoundary(boundary,p)},
  nearestCenterline(p){return nearestRoad(map.graph,p)},
  route(start,goal){return shortestRoadRoute(map.graph,start,goal)},
  meshBuffers(options){return roadMeshBuffers(mesh,options)}
 });
}
export function createRoadRuntimeCache(){
 const cache=new Map();let builds=0,hits=0;
 return Object.freeze({
  get(id){if(cache.has(id)){hits++;return cache.get(id)}const data=build(id);if(data){cache.set(id,data);builds++}return data},
  release(id){return cache.delete(id)},
  clear(){cache.clear()},
  stats(){return {entries:cache.size,builds,hits}}
 });
}
export const roadRuntimeCache=createRoadRuntimeCache();
