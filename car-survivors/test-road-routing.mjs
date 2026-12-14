import assert from 'node:assert/strict';
import {buildRoadGraph,nearestRoad,shortestRoadRoute} from './road-graph.mjs';
import {createDestinationField,routeBetweenPositions} from './road-routing.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
const P=(x,z)=>({x,z}),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,JSON.stringify({a,b}));
const line=buildRoadGraph([{points:[P(0,0),P(100,0)]}]);
let q=routeBetweenPositions(line,P(20,3),P(70,-4));near(q.length,50);near(q.cost,50);assert.equal(q.legs.length,1);assert.deepEqual(q.points,[P(20,0),P(70,0)]);
q=routeBetweenPositions(line,P(70,0),P(20,0));near(q.length,50);assert.ok(q.legs[0].from>q.legs[0].to);
q=routeBetweenPositions(line,P(20,0),P(20,0));near(q.length,0);assert.equal(q.legs.length,0);
const square=buildRoadGraph([{id:'direct',points:[P(0,0),P(100,0)]},{id:'alternate',points:[P(0,0),P(0,50),P(100,50),P(100,0)]}]);
q=routeBetweenPositions(square,P(10,0),P(90,0),{edgeWeight:e=>e.source==='direct'?5:1});near(q.length,220);near(q.cost,300);
q=routeBetweenPositions(square,P(0,0),P(100,0),{edgeWeight:e=>e.source==='direct'?5:1});near(q.length,200);near(q.cost,200);
q=routeBetweenPositions(square,P(0,0),P(100,0),{edgeWeight:e=>e.source==='direct'?Infinity:1});near(q.length,200);
assert.equal(routeBetweenPositions(line,P(20,0),P(70,0),{edgeWeight:()=>Infinity}),null);
assert.throws(()=>createDestinationField(line,P(20,0),{edgeWeight:()=>0}));
const disconnected=buildRoadGraph([{points:[P(0,0),P(100,0)]},{points:[P(0,100),P(100,100)]}]);assert.equal(routeBetweenPositions(disconnected,P(20,0),P(20,100)),null);
function expected(graph,p,g){const a=nearestRoad(graph,p),b=nearestRoad(graph,g),e=graph.edges[a.edge],f=graph.edges[b.edge];let best=e.id===f.id?Math.abs(a.t-b.t)*e.length:Infinity;for(const [u,t] of [[e.a,0],[e.b,1]])for(const [v,s] of [[f.a,0],[f.b,1]]){const route=shortestRoadRoute(graph,u,v);if(route)best=Math.min(best,Math.abs(a.t-t)*e.length+route.length+Math.abs(b.t-s)*f.length)}return best}
let seed=8873;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),graph=road.map.graph;
 const sample=()=>{const e=graph.edges[Math.floor(rand()*graph.edges.length)],a=graph.nodes[e.a],b=graph.nodes[e.b],t=.1+.8*rand();return P(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)};
 const goal=sample(),starts=Array.from({length:350},sample),t=performance.now(),field=createDestinationField(graph,goal),buildMs=performance.now()-t,start=performance.now(),routes=starts.map(p=>field.routeFrom(p)),routeMs=performance.now()-start;
 for(let i=0;i<routes.length;i++){const r=routes[i];assert.ok(r,id);near(r.length,r.cost);near(r.points[0].x,starts[i].x);near(r.points[0].z,starts[i].z);near(r.points.at(-1).x,goal.x);near(r.points.at(-1).z,goal.z);assert.ok(r.points.every(p=>road.contains(p,1)),id);if(i<12)near(r.length,expected(graph,starts[i],goal));}
 assert.deepEqual(field.routeFrom(starts[0]),routes[0]);
 results.push({id,nodes:graph.nodes.length,routes:routes.length,buildMs:+buildMs.toFixed(3),routeMs:+routeMs.toFixed(3)});
}
console.log('Shared destination routing fixtures passed '+JSON.stringify(results));
