// FF6: classify local flow availability and share graph guidance for remote agents.
// A locally unreachable cell is not proof of global disconnection.
import {createDestinationField} from './road-routing.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function createHybridFlowGuidance(road,player,fields){
 if(!player||![player.x,player.z].every(Number.isFinite)||!(fields instanceof Map))throw Error('Invalid hybrid guidance settings');
 const goal={x:player.x,z:player.z};
 let graphField=null,graphBuilds=0,graphQueries=0;
 function sample(position,radius){
  const f=fields.get(radius);
  if(!f)return {kind:'fallback',reason:'missing-field'};
  const cell=f.layer.grid.cellAt(position),status=f.status(cell);
  if(status==='reachable'||status==='destination')return {kind:'local',cell,status,direction:f.direction(cell)};
  return {kind:'fallback',cell,reason:status};
 }
 // Deliberately use graph guidance only when local surface guidance is absent.
 // Cache the shared graph field, not individual agent routes. The movement
 // adapter will own fallback route retention and transition to the local field.
 function fallbackRoute(position,radius){
  const q=sample(position,radius);
  if(q.kind==='local')return null;
  if(!graphField){graphField=createDestinationField(road.map.graph,goal);graphBuilds++}
  graphQueries++;
  const route=graphField?.routeFrom(position);
  if(!route)return null;
  // Do not tell an agent to stop at the graph's projected player location.
  // Truncate at the first clearance-valid point with reachable local guidance.
  const f=fields.get(radius),g=f?.layer.grid,points=[{x:position.x,z:position.z}];
  let handoff=null;
  for(let i=0;i<route.points.length;i++){
   const a=i?route.points[i-1]:position,b=route.points[i],length=dist(a,b);
   const steps=Math.max(1,Math.ceil(length/(g?.cellSize??2)));
   for(let k=1;k<=steps;k++){
    const t=k/steps,p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
    if(!road.contains(p,radius))continue;
    const cell=g?.cellAt(p),state=f?.status(cell);
    if(state!=='reachable'&&state!=='destination')continue;
    const center=g.center(cell);
    if(!road.clearInteriorMotion?.(p,center,radius)&&sweepRoadBoundary(road.boundary,p,center,radius,road.boundaryIndex))continue;
    // Include only the exact terminal sample; ordinary graph waypoints
    // remain coarse. Existing swept movement validates physical travel.
    points.push(p);handoff={cell,point:p};break;
   }
   if(handoff)break;
   if(dist(points.at(-1),b)>1e-8)points.push({...b});
  }
  // A route with no handoff is explicitly marked; it is not an arrival.
  return {points,handoff,complete:!!handoff,reason:q.reason};
 }
 return Object.freeze({sample,fallbackRoute,stats:()=>({graphBuilds,graphQueries})});
}
