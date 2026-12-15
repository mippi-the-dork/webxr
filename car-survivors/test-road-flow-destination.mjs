import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {getRoadClearanceMap} from './road-clearance-grid.mjs';
import {createRoadChunkWindow} from './road-chunk-window.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
import {createRoadFlowField} from './road-flow-field.mjs';
import {createPlayerFlowSeeds,reachablePursuitTarget} from './road-flow-destination.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),map=getRoadClearanceMap(road),g=map.grid;
 let scenarios=0,maxGap=0,minimumCenterlineDistance=Infinity;
 // Find shoulder positions on actual boundary segments. The player's small
 // footprint is valid but the heavy enemy's exact destination is not.
 for(const s of road.boundary.segments){
  if(scenarios>=8)break;
  const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,len=Math.hypot(dx,dz);if(len<2)continue;
  const player={x:(s.a.x+s.b.x)/2-dz/len*.8,z:(s.a.z+s.b.z)/2+dx/len*.8};
  if(!road.contains(player,.6)||road.contains(player,3.25)||road.nearestCenterline(player).distance<8)continue;
  const window=createRoadChunkWindow(g).update(roadSpawnView(createRoadCamera(player),1280,720,'2d'),player);
  const layer=map.forRadius(3.25),d=createPlayerFlowSeeds(road,layer,window,player);
  assert.ok(d.seeds.length>0,id+' no shoulder seed');
  const f=createRoadFlowField(layer,window,d.seeds);assert.ok(f.complete&&f.settledCount>0);
  for(const t of d.targets){
   const start=g.center(t.cell);assert.ok(road.contains(t.point,3.25));assert.ok(!sweepRoadBoundary(road.boundary,start,t.point,3.25,road.boundaryIndex));
   assert.ok(t.gap<5.25);assert.ok(t.gap<road.nearestCenterline(player).distance);
   const exact=reachablePursuitTarget(road,t.point,player,.6);assert.ok(exact&&Math.hypot(exact.x-player.x,exact.z-player.z)<1e-6);
   maxGap=Math.max(maxGap,t.gap);minimumCenterlineDistance=Math.min(minimumCenterlineDistance,road.nearestCenterline(player).distance);
  }
  scenarios++;
 }
 assert.ok(scenarios>=4,id+' insufficient shoulder fixtures');
 results.push({id,scenarios,maxGap,minimumCenterlineDistance});
}
console.log('FF5 clearance-aware shoulder destinations '+JSON.stringify(results));
