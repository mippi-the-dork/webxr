import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {getRoadClearanceMap} from './road-clearance-grid.mjs';
import {createRoadChunkWindow} from './road-chunk-window.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
import {createRoadFlowField} from './road-flow-field.mjs';
import {createPlayerFlowSeeds} from './road-flow-destination.mjs';
import {createHybridFlowGuidance} from './road-flow-hybrid.mjs';
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),map=getRoadClearanceMap(road),g=map.grid,player=road.map.graph.nodes[0],radius=2;
 const window=createRoadChunkWindow(g).update(roadSpawnView(createRoadCamera(player),1280,720,'2d'),player);
 const layer=map.forRadius(radius),seeds=createPlayerFlowSeeds(road,layer,window,player);
 assert.ok(seeds.seeds.length);
 const field=createRoadFlowField(layer,window,seeds.seeds),hybrid=createHybridFlowGuidance(road,player,new Map([[radius,field]]));
 let local=0,remote=0,disconnected=0,handoffs=0,misses=0;
 for(let i=0;i<g.count;i++){
  if(!layer.isOpen(i))continue;
  const p=g.center(i),state=field.status(i);
  if(state==='reachable'||state==='destination'){
   if(local>=12)continue;local++;assert.equal(hybrid.sample(p,radius).kind,'local');assert.equal(hybrid.fallbackRoute(p,radius),null);continue;
  }
  if(state==='outside'){if(remote>=12)continue;remote++}
  else if(state==='unreachable'){if(disconnected>=12)continue;disconnected++}
  else continue;
  const q=hybrid.sample(p,radius);assert.equal(q.kind,'fallback');assert.equal(q.reason,state);
  const route=hybrid.fallbackRoute(p,radius);
  if(!route?.handoff){misses++;continue}
  handoffs++;assert.ok(route.complete);assert.ok(field.status(route.handoff.cell)==='reachable'||field.status(route.handoff.cell)==='destination');
  assert.ok(road.contains(route.handoff.point,radius));assert.deepEqual(route.points.at(-1),route.handoff.point);
 }
 assert.ok(local>0&&remote>0);assert.equal(hybrid.stats().graphBuilds,1);assert.equal(hybrid.stats().graphQueries,remote+disconnected);
 assert.ok(handoffs>0,id+' no fallback handoffs');
 results.push({id,local,remote,disconnected,handoffs,misses,...hybrid.stats()});
}
console.log('FF6 hybrid local and graph guidance '+JSON.stringify(results));
