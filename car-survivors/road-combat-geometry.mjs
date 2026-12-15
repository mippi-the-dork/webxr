// Road-aware combat placement; keep the legacy ring contract for legacy runs.
import {constrain,inside} from './track.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
export const combatRoad=s=>s.roadSession?.road||s.roadRuntime;
export function combatPoint(s,x,z,margin=.01,origin=s.p){
 const road=combatRoad(s);if(!road)return constrain(x,z,margin);
 const target={x,z};if(road.contains(target,margin))return target;
 if(road.contains(origin,margin)){const q=reachablePursuitTarget(road,origin,target,margin);if(q)return q}
 // Callers normally have a valid player origin; keep a deterministic safe fallback.
 const node=road.map.graph.nodes.find(n=>road.contains(n,margin));
 if(!node)throw Error('No valid combat placement');return {x:node.x,z:node.z};
}
export function combatInside(s,x,z){const road=combatRoad(s);return road?road.contains({x,z}):inside(x,z,0)}
