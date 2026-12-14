import assert from 'node:assert/strict';
import {lateralPreference,spreadRoadRoute} from './road-lateral.mjs';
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
