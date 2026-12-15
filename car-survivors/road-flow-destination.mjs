// FF5: seed a local field near the actual player, never the road centerline.
// Terminal targets are continuous and use the agent's actual clearance.
import {sweepRoadBoundary} from './road-sweep.mjs';
function clear(road,a,b,r){return road.contains(a,r)&&road.contains(b,r)&&(road.clearInteriorMotion?.(a,b,r)||!sweepRoadBoundary(road.boundary,a,b,r,road.boundaryIndex))}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Starting at a certified reachable position, find the closest safe point
// along the segment toward the player. Do not cross an intervening island.
export function reachablePursuitTarget(road,start,player,radius){
 if(!Number.isFinite(radius)||radius<=0||!road.contains(start,radius))return null;
 if(clear(road,start,player,radius))return {x:player.x,z:player.z};
 const hit=sweepRoadBoundary(road.boundary,start,player,radius,road.boundaryIndex);
 const length=distance(start,player);if(length<1e-9)return {x:start.x,z:start.z};
 let lo=0,hi=hit?Math.max(0,hit.t-1e-6/length):1;
 // Validate the full segment; handle numerical disagreement at the boundary.
 if(clear(road,start,{x:start.x+(player.x-start.x)*hi,z:start.z+(player.z-start.z)*hi},radius))lo=hi;
 else for(let i=0;i<24;i++){const t=(lo+hi)/2,q={x:start.x+(player.x-start.x)*t,z:start.z+(player.z-start.z)*t};if(clear(road,start,q,radius))lo=t;else hi=t}
 return {x:start.x+(player.x-start.x)*lo,z:start.z+(player.z-start.z)*lo};
}
export function createPlayerFlowSeeds(road,layer,window,player,{searchRadius=12,maxSeeds=8,slack=1}={}){
 if(!player||![player.x,player.z,searchRadius,slack].every(Number.isFinite)||searchRadius<=0||slack<0||!Number.isInteger(maxSeeds)||maxSeeds<1)throw Error('Invalid flow destination settings');
 const g=layer.grid,r=layer.radius,step=g.cellSize,candidates=[];
 const x0=Math.max(window.x0,Math.floor((player.x-searchRadius)/step)-g.minX),x1=Math.min(window.x1-1,Math.floor((player.x+searchRadius)/step)-g.minX);
 const z0=Math.max(window.z0,Math.floor((player.z-searchRadius)/step)-g.minZ),z1=Math.min(window.z1-1,Math.floor((player.z+searchRadius)/step)-g.minZ);
 for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
  const cell=g.index(x,z);if(!layer.isOpen(cell)||!layer.linkMask(cell))continue;
  const center=g.center(cell),d=distance(center,player);if(d>searchRadius)continue;
  const target=reachablePursuitTarget(road,center,player,r);if(!target)continue;
  const gap=distance(target,player);
  // Require the terminal point to be on the player's side of nearby obstacles:
  // its residual gap must be compatible with footprint clearance, not a detour.
  if(gap>r+step)continue;
  candidates.push({cell,target,gap,cost:distance(center,target)+gap});
 }
 candidates.sort((a,b)=>a.gap-b.gap||a.cost-b.cost||a.cell-b.cell);
 if(!candidates.length)return Object.freeze({seeds:Object.freeze([]),targets:Object.freeze([]),reason:'no-local-destination'});
 const best=candidates[0].gap;
 const chosen=candidates.filter(c=>c.gap<=best+slack).slice(0,maxSeeds);
 return Object.freeze({seeds:Object.freeze(chosen.map(c=>Object.freeze({cell:c.cell,cost:c.cost}))),targets:Object.freeze(chosen.map(c=>Object.freeze({cell:c.cell,point:Object.freeze(c.target),gap:c.gap}))),reason:null});
}
