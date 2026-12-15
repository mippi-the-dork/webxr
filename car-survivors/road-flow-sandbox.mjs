// FF8 experimental sandbox adapter. FF9 will replace synchronous refreshes
// with budgeted incremental field generation.
import {getRoadClearanceMap,createVehicleClearanceCategories} from './road-clearance-grid.mjs';
import {createRoadChunkWindow} from './road-chunk-window.mjs';
import {createRoadFlowField} from './road-flow-field.mjs';
import {createPlayerFlowSeeds} from './road-flow-destination.mjs';
import {createFlowMovement} from './road-flow-movement.mjs';
import {createRoadTraffic} from './road-traffic.mjs';
export function createSandboxFlowNavigation(road,roster,{viewFor,trafficEnabled=true}={}){
 const clearance=getRoadClearanceMap(road),categories=createVehicleClearanceCategories(roster),chunks=createRoadChunkWindow(clearance.grid);
 const layers=categories.radii.map(r=>clearance.forRadius(r));
 const movement=createFlowMovement(road,{radiusFor:categories.radiusFor}),traffic=trafficEnabled?createRoadTraffic(road,{spacing:1.05,correctionSpeed:8,deepOverlapBoost:1}):null;
 let fields=new Map(),window=null,lastGoal=null,lastBuild=-Infinity,builds=0,buildMs=0,peakBuildMs=0,plans=0,latest=null;
 function update(enemies,player,now,dt){
  const next=chunks.update(viewFor(),player);
  if(!window||next!==window||(now-lastBuild>=.25&&Math.hypot(player.x-lastGoal.x,player.z-lastGoal.z)>=2)){
   const start=performance.now(),fresh=new Map();
   for(const layer of layers){const d=createPlayerFlowSeeds(road,layer,next,player);if(d.seeds.length)fresh.set(layer.radius,createRoadFlowField(layer,next,d.seeds))}
   fields=fresh;window=next;lastGoal={x:player.x,z:player.z};lastBuild=now;movement.setFields(fields,player);builds++;buildMs=performance.now()-start;peakBuildMs=Math.max(peakBuildMs,buildMs);
  }
  const q=movement.update(enemies,player,now,dt);plans+=q.planned;latest=q;
  const separated=traffic?traffic.separate(enemies.filter(e=>e.hp>0&&!e.entry),dt):{overlaps:0,corrected:0,blocked:0};
  return {...q,traffic:separated,queued:q.waiting};
 }
 return Object.freeze({update,forget:e=>movement.forget(e),invalidate:e=>movement.forget(e),recordFor:()=>null,reset(){movement.reset();chunks.reset();fields=new Map();window=null;lastGoal=null;lastBuild=-Infinity;builds=buildMs=peakBuildMs=plans=0;latest=null},stats:()=>({plans,builds,buildMs,peakBuildMs,activeCells:window?.count??0,fieldCount:fields.size,...movement.stats()}),debug:()=>({fields,window,latest})});
}
