import assert from 'node:assert/strict';
import {createRoadCamera,updateRoadCamera,roadCameraLocal,roadCameraWorld,roadCameraScreen,roadCameraPick,roadCameraPose,roadCameraIntent,AUTHORED_CAMERA_ANGLE} from './road-camera.mjs';
import {directionFromFrame} from './vehicle-drive.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,JSON.stringify({a,b}));
for(const angle of [AUTHORED_CAMERA_ANGLE,0,1.2,Math.PI]){
 const c=createRoadCamera({x:31,z:-47},{angle}),p={x:46,z:-28};
 const [u,v]=roadCameraLocal(c,p.x,p.z),world=roadCameraWorld(c,u,v);
 near(world.x,p.x);near(world.z,p.z);
 for(const [width,height,scale] of [[1280,720,12],[390,844,5],[1920,1080,20]]){
  const [x,y]=roadCameraScreen(c,p,width,height,scale),q=roadCameraPick(c,x,y,width,height,scale);
  near(q.x,p.x);near(q.z,p.z);
  const up=roadCameraWorld(c,0,5),right=roadCameraWorld(c,5,0);
  const [ux,uy]=roadCameraScreen(c,up,width,height,scale),[rx,ry]=roadCameraScreen(c,right,width,height,scale);
  near(ux,width/2);near(uy,height/2-5*scale);near(rx,width/2+5*scale);near(ry,height/2);
  const intent=roadCameraIntent(c,{x:c.x,z:c.z},up);near(intent.x,0);near(intent.y,1);
 }
 const pose=roadCameraPose(c),forward=directionFromFrame(0,1,angle);
 near(pose.position.y,c.distance);near(pose.target.x-pose.position.x,forward.x*c.distance);near(pose.target.z-pose.position.z,forward.z*c.distance);
}
const p={x:0,z:0,yaw:Math.PI/2,velocity:100},c=createRoadCamera(p);
updateRoadCamera(c,p,1,{distance:40});assert.ok(c.x>4.9&&c.x<=5);near(c.z,0);assert.ok(c.distance>29&&c.distance<40);near(c.angle,AUTHORED_CAMERA_ANGLE);
const a=createRoadCamera(p),b=createRoadCamera(p);
updateRoadCamera(a,p,1,{distance:40});for(let i=0;i<60;i++)updateRoadCamera(b,p,1/60,{distance:40});near(a.x,b.x);near(a.z,b.z);near(a.distance,b.distance);
const stopped={x:0,z:0,yaw:0,velocity:0};updateRoadCamera(c,stopped,2);assert.ok(Math.abs(c.x)<.001);
console.log('Authored camera projection, input orientation, pose and smoothing fixtures passed');

import {roadSpawnView,roadSpawnVisible,createRoadSpawnCandidates,roadSpawnPosition} from './road-spawn.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
// Projection checks include a known perspective frustum, not just spawn self-validation.
const sv=roadSpawnView(createRoadCamera({x:0,z:0},{angle:0,distance:33}),1280,720,'3d');
assert.ok(roadSpawnVisible(sv,roadCameraWorld(sv,0,0),1,0));
assert.ok(!roadSpawnVisible(sv,roadCameraWorld(sv,100,0),1,0));
assert.ok(roadSpawnVisible(sv,roadCameraWorld(sv,0,20),1,0));
const spawnResults=[];
let seed=9231;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),points=createRoadSpawnCandidates(road),nodes=road.map.graph.nodes;
 let accepted=0,unavailable=0,maxDistance=0;
 for(const mode of ['2d','3d'])for(const [width,height] of [[1280,720],[390,844],[1920,1080]])for(const fraction of [0,.25,.5,.75]){
  const player=nodes[Math.floor((nodes.length-1)*fraction)],camera=createRoadCamera(player,{distance:33}),view=roadSpawnView(camera,width,height,mode),occupied=[];
  for(let i=0;i<12;i++){
   const margin=vehicleClearance({kind:i%3===0?'truck':'car',size:.72}),p=roadSpawnPosition(road,points,view,player,margin,{random,occupied});
   if(!p){unavailable++;continue}
   assert.ok(road.contains(p,margin));
   assert.ok(!roadSpawnVisible(view,p,margin,48));
   const distance=Math.hypot(p.x-player.x,p.z-player.z);
   assert.ok(distance>=18&&distance<=150);
   assert.ok(occupied.every(e=>Math.hypot(e.x-p.x,e.z-p.z)>margin+e.margin));
   occupied.push({...p,margin});accepted++;maxDistance=Math.max(maxDistance,distance);
  }
 }
 assert.ok(accepted>0,id+' no offscreen spawn candidates');
 spawnResults.push({id,candidates:points.length,accepted,unavailable,maxDistance});
}
console.log('Camera-relative authored spawn fixtures '+JSON.stringify(spawnResults));

import {recycleRoadEnemies} from './road-spawn.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
// Exercise relocation, identity preservation, exclusions and route reset on all maps.
const recycleResults=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),points=createRoadSpawnCandidates(road),nodes=road.map.graph.nodes;
 const player=nodes[0],view=roadSpawnView(createRoadCamera(player,{distance:33}),1280,720,'2d');
 const marginFor=e=>vehicleClearance(e);
 const far=nodes.filter(n=>Math.hypot(n.x-player.x,n.z-player.z)>110&&!roadSpawnVisible(view,n,2,100)&&road.contains(n,2));
 assert.ok(far.length>0,id+' missing distant fixture');
 const enemies=Array.from({length:20},(_,i)=>({...far[i%far.length],kind:'car',size:.72,hp:7,maxHP:10,speed:5,velocity:4,trafficId:i,xp:3,yaw:0,headingReady:true}));
 enemies[0].kind='boss';enemies[1].frozen=2;enemies[2].crate=true;enemies[3].entry={};enemies[4].recycledAt=9;
 const originals=enemies.map(e=>({...e})),nav=createNavigationScheduler(road);
 nav.update(enemies,player,0,0);
 const moved=[];
 const q=recycleRoadEnemies(road,points,view,player,enemies,10,{random,marginFor,budget:8,onRecycle:e=>{moved.push(e);nav.forget(e)}});
 assert.ok(q.moved>0&&q.moved<=8);assert.equal(moved.length,q.moved);
 for(let i=0;i<enemies.length;i++){
  const e=enemies[i],before=originals[i];
  for(const k of ['kind','hp','maxHP','speed','trafficId','xp'])assert.equal(e[k],before[k]);
  if(i<5)assert.ok(!moved.includes(e));
  if(moved.includes(e)){
   assert.equal(e.velocity,0);assert.equal(e.headingReady,false);assert.equal(e.recycledAt,10);
   assert.equal(nav.recordFor(e),undefined);
   assert.ok(road.contains(e,marginFor(e))&&!roadSpawnVisible(view,e,marginFor(e),48));
   assert.ok(Math.hypot(e.x-player.x,e.z-player.z)<=92);
  }
 }
 // Recycled agents must be eligible for a new route, not retain their old path.
 nav.update(enemies,player,1/60,0);
 for(const e of moved)assert.ok(nav.recordFor(e));
 const repeat=recycleRoadEnemies(road,points,view,player,moved,10.1,{random,marginFor});
 assert.equal(repeat.moved,0);
 recycleResults.push({id,moved:q.moved,unavailable:q.unavailable});
}
console.log('Camera-relative recycling fixtures '+JSON.stringify(recycleResults));

// Saturated preferred spawn band must expand without relaxing safety checks.
const fallbackView=roadSpawnView(createRoadCamera({x:0,z:0},{distance:33}),1280,720,'2d');
const fallbackPlayer={x:0,z:0},fallbackPoints=[roadCameraWorld(fallbackView,60,0),roadCameraWorld(fallbackView,100,0)];
const fallbackRoad={contains:()=>true};
const fallback=roadSpawnPosition(fallbackRoad,fallbackPoints,fallbackView,fallbackPlayer,1,{occupied:[{...fallbackPoints[0],margin:1}],random:()=>0});
assert.deepEqual(fallback,fallbackPoints[1]);
assert.equal(roadSpawnPosition(fallbackRoad,fallbackPoints,fallbackView,fallbackPlayer,1,{occupied:fallbackPoints.map(p=>({...p,margin:1})),random:()=>0}),null);
assert.equal(roadSpawnPosition(fallbackRoad,[fallbackPlayer],fallbackView,fallbackPlayer,1,{random:()=>0}),null);
console.log('Saturated offscreen spawn band fallback fixtures passed');
