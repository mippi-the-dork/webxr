import assert from 'node:assert/strict';
import {createRouteFollower,routeWaypoint,steerRoadEnemy} from './road-follow.mjs';
import {createDestinationField} from './road-routing.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {enemyTypes} from './director.mjs';
const P=(x,z)=>({x,z});
const open={contains:()=>true,boundary:{segments:[]}};
let f=createRouteFollower({points:[P(0,0),P(1,0),P(2,0),P(3,0),P(10,0)]});
assert.deepEqual(routeWaypoint(f,P(0,0),open,{margin:1,lookAhead:4}),P(3,0));assert.equal(f.cursor,3);
assert.deepEqual(routeWaypoint(f,P(3,0),open,{margin:1,lookAhead:4}),P(10,0));
assert.equal(routeWaypoint(f,P(10,0),open,{margin:1}),null);assert.ok(f.arrived);
// Repeated decisions without movement must not march the target down the road.
const stationary=createRouteFollower({points:Array.from({length:30},(_,i)=>P(i,0))});
for(let i=0;i<20;i++){const target=routeWaypoint(stationary,P(0,0),open,{margin:1,lookAhead:6});assert.ok(target.x<=6);}
assert.equal(stationary.cursor,6);
const wall={contains:()=>true,boundary:{segments:[{a:P(5,-5),b:P(5,5)}]}};
f=createRouteFollower({points:[P(0,0),P(2,0),P(10,0)]});assert.deepEqual(routeWaypoint(f,P(0,0),wall,{margin:1,lookAhead:20}),P(2,0));
// Required behavioral waypoint cannot be bypassed even with unlimited lookahead.
const required=createRouteFollower({points:[P(0,0),P(5,2),P(10,0)],requiredWaypoint:1});
assert.deepEqual(routeWaypoint(required,P(0,0),open,{margin:1,lookAhead:50}),P(5,2));
assert.deepEqual(routeWaypoint(required,P(4,1.5),open,{margin:1,lookAhead:50}),P(5,2));
assert.deepEqual(routeWaypoint(required,P(5,2),open,{margin:1,lookAhead:50}),P(10,0));
// Failed clearance must not become a valid cached target on the next frame.
const blockedRoad={contains:p=>p.x<5,boundary:{segments:[]}};
const blocked=createRouteFollower({points:[P(0,0),P(10,0)]});
const blockedCar={...P(0,0),kind:'car',hp:10,size:.72,speed:5,velocity:0};
for(let i=0;i<3;i++){
 const q=steerRoadEnemy(blockedCar,blocked,blockedRoad,1/60,{decisionInterval:.1});
 assert.ok(q.blocked&&!q.contact);assert.equal(blocked.decisionValid,false);assert.equal(blockedCar.x,0);
}
console.log('Required waypoint and invalid cache fixtures passed');
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,goal=nodes[Math.floor(nodes.length/2)],field=createDestinationField(road.map.graph,goal);
 let frames=0,arrived=0,contacts=0;
 for(const [kind,d] of Object.entries(enemyTypes)){
  const origin=nodes.find(n=>Math.hypot(n.x-goal.x,n.z-goal.z)>20),route=field.routeFrom(origin),f=createRouteFollower(route),e={x:origin.x,z:origin.z,kind,speed:d.speed,size:d.size*VEHICLE_SCALE,hp:100,velocity:0};
  const margin=vehicleClearance(e),limit=Math.ceil((route.length/Math.max(1,d.speed)*3+20)*60);
  for(let i=0;i<limit;i++){const prev=f.cursor,q=steerRoadEnemy(e,f,road,1/60);frames++;contacts+=Number(!!q.contact?.blocked);assert.ok(road.contains(e,margin),id+'/'+kind);assert.ok(f.cursor>=prev&&Number.isFinite(e.velocity));if(q.arrived){arrived++;break}}
  assert.ok(f.arrived,id+'/'+kind+' did not reach goal at cursor '+f.cursor+'/'+f.points.length);
 }
 results.push({id,arrived,frames,contacts});
}
console.log('Road follower and enemy steering fixtures passed '+JSON.stringify(results));

// L10.4: direction-driven movement retains acceleration and swept clearance.
// Start facing away: a normal agent should advance without waiting to turn.
const directAgent={x:0,z:0,kind:'car',hp:10,size:.72,speed:5,velocity:5,yaw:-Math.PI/2,headingReady:true};
const directFollower=createRouteFollower({points:[P(0,0),P(30,0)]});
const directResult=steerRoadEnemy(directAgent,directFollower,open,1/60,{simpleMovement:true});
assert.ok(directAgent.x>0&&Math.abs(directAgent.z)<1e-9);
assert.ok(Math.abs(directAgent.yaw-Math.PI/2)<1e-9);
assert.ok(!directResult.blocked);
const simpleResults=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,goal=nodes[Math.floor(nodes.length/2)],field=createDestinationField(road.map.graph,goal);
 let frames=0,arrived=0;
 for(const kind of ['car','bike','truck']){
  const d=enemyTypes[kind],origin=nodes.find(n=>Math.hypot(n.x-goal.x,n.z-goal.z)>20),route=field.routeFrom(origin),f=createRouteFollower(route);
  const e={x:origin.x,z:origin.z,kind,speed:d.speed,size:d.size*VEHICLE_SCALE,hp:100,velocity:0};
  const margin=vehicleClearance(e),limit=Math.ceil((route.length/Math.max(1,d.speed)*3+20)*60);
  for(let i=0;i<limit;i++){
   const x=e.x,z=e.z,q=steerRoadEnemy(e,f,road,1/60,{simpleMovement:true,decisionInterval:.1});
   frames++;assert.ok(road.contains(e,margin)&&Number.isFinite(e.velocity),id+'/'+kind);
   if(Math.hypot(e.x-x,e.z-z)>1e-8)assert.ok(Math.abs(e.yaw-Math.atan2(e.x-x,e.z-z))<1e-9);
   if(q.arrived){arrived++;break}
  }
  assert.ok(f.arrived,id+'/'+kind+' simple follower failed');
 }
 simpleResults.push({id,arrived,frames});
}
console.log('Directional movement and automatic facing fixtures '+JSON.stringify(simpleResults));

import {smoothEnemyVisualYaw} from './road-visual-yaw.mjs';
assert.equal(smoothEnemyVisualYaw(undefined,1,1/60),1);
assert.equal(smoothEnemyVisualYaw(1,2,0),1);
assert.ok(smoothEnemyVisualYaw(Math.PI-.05,-Math.PI+.05,1/60)>Math.PI-.05);
let visual=0;
for(let i=0;i<60;i++){
 const next=smoothEnemyVisualYaw(visual,Math.PI,1/60);
 assert.ok(Math.abs(next-visual)<=12/60+1e-9);
 visual=next;
}
assert.ok(Math.abs(visual-Math.PI)<.001);
console.log('Render-only enemy yaw smoothing fixtures passed');
