import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {getRoadClearanceMap,createVehicleClearanceCategories} from './road-clearance-grid.mjs';
import {createRoadChunkWindow} from './road-chunk-window.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
import {createRoadFlowField} from './road-flow-field.mjs';
import {createPlayerFlowSeeds} from './road-flow-destination.mjs';
import {createFlowMovement} from './road-flow-movement.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const results=[],roster=Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE})),categories=createVehicleClearanceCategories(roster);
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),map=getRoadClearanceMap(road),g=map.grid;
 let player=null;
 for(const s of road.boundary.segments){const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,l=Math.hypot(dx,dz);if(l<8)continue;
  const p={x:(s.a.x+s.b.x)/2-dz/l*.8,z:(s.a.z+s.b.z)/2+dx/l*.8};
  if(road.contains(p,.6)&&!road.contains(p,3.25)&&road.nearestCenterline(p).distance>8){player=p;break}}
 assert.ok(player,id);
 const window=createRoadChunkWindow(g).update(roadSpawnView(createRoadCamera(player),1280,720,'2d'),player),fields=new Map();
 for(const radius of categories.radii){const layer=map.forRadius(radius),d=createPlayerFlowSeeds(road,layer,window,player);assert.ok(d.seeds.length);fields.set(radius,createRoadFlowField(layer,window,d.seeds))}
 const enemies=[];
 for(const kind of ['bike','car','truck','boss']){
  const d=enemyTypes[kind],e={kind,size:d.size*VEHICLE_SCALE,speed:d.speed,hp:100,velocity:0,yaw:0},f=fields.get(categories.radiusFor(e));
  let start=null,best=Infinity;
  for(let i=0;i<window.count;i++){const j=window.globalIndex(i),p=g.center(j),distance=Math.hypot(p.x-player.x,p.z-player.z),cost=f.distance(j);if(distance>=18&&distance<=28&&Number.isFinite(cost)&&cost<best){start=p;best=cost}}
  assert.ok(start,id+'/'+kind);enemies.push({...e,...start});
 }
 const reference=enemies.map(e=>({...e})),baseline=createFlowMovement(road,{radiusFor:categories.radiusFor,clearanceShortcut:false});baseline.setFields(fields,player);
 const nav=createFlowMovement(road,{radiusFor:categories.radiusFor});nav.setFields(fields,player);
 let local=0,direct=0;
 for(let i=0;i<1800;i++){const q=nav.update(enemies,player,i/60,1/60);local+=q.local;direct+=q.direct;assert.ok(q.planned<=8);const old=baseline.update(reference,player,i/60,1/60);assert.deepEqual(q,old);assert.deepEqual(enemies,reference);
  for(const e of enemies)assert.ok(road.contains(e,vehicleClearance(e))&&Number.isFinite(e.velocity)&&Number.isFinite(e.yaw),id+'/'+e.kind+'/'+i)}
 const gaps=enemies.map(e=>({kind:e.kind,gap:Math.hypot(e.x-player.x,e.z-player.z),radius:vehicleClearance(e)}));
 assert.ok(local>0&&direct>0,id);for(const e of gaps)assert.ok(e.gap<=e.radius+1,id+'/'+JSON.stringify(e));
 const {certified,exactChecks}=nav.stats();assert.ok(certified>0,id+' no certified checks');assert.equal(certified+exactChecks,baseline.stats().exactChecks);
 nav.forget(enemies[0]);assert.equal(nav.stats().records,3);nav.reset();assert.equal(nav.stats().records,0);
 results.push({id,local,direct,gaps,certified,exactChecks});
}
console.log('FF7 continuous flow movement '+JSON.stringify(results));
