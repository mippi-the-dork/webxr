// Road-aware combat placement; keep the legacy ring contract for legacy runs.
import {legacyCombatPoint,legacyCombatInside,advanceLegacyRicochet} from './legacy-combat-geometry.mjs';
import {advanceRicochet} from './road-ricochet.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
export const combatRoad=s=>s.roadSession?.road||s.roadRuntime;
export function combatPoint(s,x,z,margin=.01,origin=s.p){
 const road=combatRoad(s);if(!road)return legacyCombatPoint(x,z,margin);
 const target={x,z};if(road.contains(target,margin))return target;
 if(road.contains(origin,margin)){const q=reachablePursuitTarget(road,origin,target,margin);if(q)return q}
 // Callers normally have a valid player origin; keep a deterministic safe fallback.
 const node=road.map.graph.nodes.find(n=>road.contains(n,margin));
 if(!node)throw Error('No valid combat placement');return {x:node.x,z:node.z};
}
export function combatInside(s,x,z){const road=combatRoad(s);return road?road.contains({x,z}):legacyCombatInside(x,z)}

// All projectile boundary decisions are owned by the combat geometry layer.
export function advanceCombatProjectile(s,b,dt,inner=82,outer=118){
 if(b.kind!=='ricochet')return {point:{x:b.x+b.vx*dt,z:b.z+b.vz*dt},vx:b.vx,vz:b.vz,contacts:[]};
 const road=combatRoad(s);return road?advanceRicochet(road,b,dt):advanceLegacyRicochet(b,dt,inner,outer);
}
