// Authored road geometry is the sole authority for constrained combat placement.
import {advanceRicochet} from './road-ricochet.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
export function combatRoad(s){const road=s.roadSession?.road||s.roadRuntime;if(!road)throw Error('Combat requires authored road geometry');return road}
export function combatPoint(s,x,z,margin=.01,origin=s.p){
 const road=combatRoad(s);
 const target={x,z};if(road.contains(target,margin))return target;
 if(road.contains(origin,margin)){const q=reachablePursuitTarget(road,origin,target,margin);if(q)return q}
 // Callers normally have a valid player origin; keep a deterministic safe fallback.
 const node=road.map.graph.nodes.find(n=>road.contains(n,margin));
 if(!node)throw Error('No valid combat placement');return {x:node.x,z:node.z};
}
export function combatInside(s,x,z){return combatRoad(s).contains({x,z})}

// All projectile boundary decisions are owned by the combat geometry layer.
export function advanceCombatProjectile(s,b,dt){
 if(b.kind!=='ricochet')return {point:{x:b.x+b.vx*dt,z:b.z+b.vz*dt},vx:b.vx,vz:b.vz,contacts:[]};
 return advanceRicochet(combatRoad(s),b,dt);
}
