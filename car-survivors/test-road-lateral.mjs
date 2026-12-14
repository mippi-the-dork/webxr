import assert from 'node:assert/strict';
import {lateralPreference,spreadRoadRoute} from './road-lateral.mjs';
import {createRouteFollower,steerRoadEnemy} from './road-follow.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {createDestinationField} from './road-routing.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
const P=(x,z)=>({x,z}),straight={map:{graph:{width:36}},contains:(p,r)=>Math.abs(p.z)<=18-r,boundary:{segments:[]}};
const base={points:[P(0,0),P(100,0)]},left=spreadRoadRoute(straight,base,-1,1),right=spreadRoadRoute(straight,base,1,1);
assert.deepEqual(left.points[0],base.points[0]);assert.deepEqual(right.points.at(-1),base.points.at(-1));
assert.ok(Math.min(...left.points.map(p=>p.z))<-10);assert.ok(Math.max(...right.points.map(p=>p.z))>10);
const start=P(0,9),replanned=spreadRoadRoute(straight,base,1,1,{start});assert.deepEqual(replanned.points[0],start);assert.ok(replanned.points[1].z>=9);assert.deepEqual(replanned.points.at(-1),base.points.at(-1));
assert.equal(lateralPreference(12),lateralPreference(12));assert.ok(new Set(Array.from({length:20},(_,i)=>lateralPreference(i))).size===20);
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),g=road.map.graph,field=createDestinationField(g,g.nodes[0]);let offsetRoutes=0;
 for(let i=1;i<=24;i++){
  const route=field.routeFrom(g.nodes[Math.floor(i*(g.nodes.length-1)/24)]),spread=spreadRoadRoute(road,route,lateralPreference(i),1);
  if(spread!==route)offsetRoutes++;
  for(let j=0;j<spread.points.length;j++){const p=spread.points[j];assert.ok(road.contains(p,1),id);if(j&&spread!==route)assert.equal(sweepRoadBoundary(road.boundary,spread.points[j-1],p,1,road.boundaryIndex),null,id)}
  assert.deepEqual(spread.points.at(-1),route.points.at(-1));
 }
 assert.ok(offsetRoutes>0,id);results.push({id,offsetRoutes});
}
console.log('Lateral route distribution fixtures passed '+JSON.stringify(results));

 // Validate actual movement, not just the route geometry, on an open straight road.
 const straightRuntime={...straight,boundaryIndex:null};
 const group=Array.from({length:12},(_,i)=>({x:0,z:0,kind:'car',size:.72,speed:5,hp:10,velocity:0,yaw:Math.PI/2,trafficId:i}));
 const followers=group.map(e=>createRouteFollower(spreadRoadRoute(straightRuntime,base,lateralPreference(e.trafficId),vehicleClearance(e),{start:e})));
 for(let step=0;step<360;step++)for(let i=0;i<group.length;i++){steerRoadEnemy(group[i],followers[i],straightRuntime,1/60,{decisionInterval:.1});assert.ok(straightRuntime.contains(group[i],vehicleClearance(group[i])))}
 const zs=group.map(e=>e.z),width=Math.max(...zs)-Math.min(...zs);
 assert.ok(width>12,'Physical pursuit must occupy substantial road width: '+width);
 assert.ok(group.every(e=>e.x>10),'Every enemy must advance toward the destination');
 console.log('Physical lateral distribution passed '+JSON.stringify({enemies:group.length,width:+width.toFixed(2),left:zs.filter(z=>z<-2).length,right:zs.filter(z=>z>2).length}));

 // Compare local congestion steering against a straight route without a bias.
 const blockedCar={x:0,z:0,kind:'car',size:.72,speed:5,hp:10,velocity:0,yaw:Math.PI/2};
 const control={...blockedCar},biased=createRouteFollower(base),unbiased=createRouteFollower(base);
 for(let i=0;i<120;i++){
  steerRoadEnemy(blockedCar,biased,straightRuntime,1/60,{speedScale:.7,trafficSide:1});
  steerRoadEnemy(control,unbiased,straightRuntime,1/60,{speedScale:.7});
 }
 assert.ok(blockedCar.z>0.5,'Congestion steering must produce lateral movement');
 assert.ok(blockedCar.x>3,'Congestion steering must preserve forward progress');
 assert.ok(straightRuntime.contains(blockedCar,vehicleClearance(blockedCar)));
 assert.ok(Math.abs(control.z)<1e-6);
 console.log('Congestion steering fixture passed');
