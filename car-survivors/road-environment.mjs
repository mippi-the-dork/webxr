// Deterministic placement on authored road geometry. No gameplay RNG consumed.
// Solid obstacle placement is conservative and validated against navigation.
import {createRoadSpawnCandidates} from './road-spawn.mjs';
import {makeHazards} from './stage-hazards.mjs';
import {makeRoadObstacles} from './road-obstacles.mjs';
import {makeProps} from './pickups.mjs';
export function makeAuthoredEnvironment(road,start,{solids=false}={}){
 const candidates=createRoadSpawnCandidates(road,{step:5,layout:'regular'}),used=[];
 function place(item,margin,spacing){
  let best=null,score=-Infinity;
  for(const p of candidates){
   if(!road.contains(p,margin)||Math.hypot(p.x-start.x,p.z-start.z)<18+margin)continue;
   let nearest=Math.hypot(p.x-start.x,p.z-start.z)-18;
   for(const q of used)nearest=Math.min(nearest,Math.hypot(p.x-q.x,p.z-q.z)-q.margin);
   if(nearest<margin+spacing)continue;
   if(nearest>score){best=p;score=nearest}
  }
  if(!best)return null;
  used.push({...best,margin});return {...item,...best};
 }
 const hazards=makeHazards(road.id).map(h=>place(h,h.radius,4)).filter(Boolean);
 const obstacles=makeRoadObstacles(road.id).filter(o=>o.kind==='pothole').map(o=>place(o,o.radius,4)).filter(Boolean);
 // Retain the existing prop count where geometry permits it; prioritize coverage
 // over forcing placements that overlap or obstruct the initial start.
 const solidObstacles=solids?makeRoadObstacles(road.id).filter(o=>o.kind!=='pothole').map(o=>place(o,o.radius/Math.cos(Math.PI/24)+.05,8)).filter(Boolean):[];
 const props=makeProps().map(p=>place(p,1,3)).filter(Boolean);
 return {hazards,obstacles:[...obstacles,...solidObstacles],props};
}
