import assert from 'node:assert/strict';
import {buildRoadGraph} from './road-graph.mjs';
import {routeAlternatives,routeJunctions} from './road-alternatives.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
const P=(x,z)=>({x,z});
const graph=buildRoadGraph([{points:[P(0,0),P(50,0),P(100,0)]},{points:[P(0,0),P(0,25),P(100,25),P(100,0)]},{points:[P(50,0),P(50,-30)]}]);
const routes=routeAlternatives(graph,P(0,0),P(100,0),{maxCostRatio:1.6});
assert.equal(routes[0].length,100);assert.ok(routes.some(r=>r.length===150));assert.ok(routeJunctions(graph,routes[0]).some(j=>j.options.length===2));
assert.equal(routeAlternatives(graph,P(0,0),P(100,0),{maxCostRatio:1.1}).length,1);
assert.deepEqual(routeAlternatives(graph,P(0,0),P(100,0),{maxCostRatio:1.6}),routes);
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),g=road.map.graph;let total=0,multiple=0;
 for(let i=0;i<20;i++){
  const a=g.nodes[Math.floor(i*g.nodes.length/20)],b=g.nodes[(a.id+Math.floor(g.nodes.length/2))%g.nodes.length];
  const r=routeAlternatives(g,a,b);assert.ok(r.length>=1&&r.length<=3,id);
  for(const q of r){assert.ok(q.cost<=r[0].cost*1.5+1e-7);assert.ok(q.points.every(p=>road.contains(p,1)));assert.ok(q.legs.every(l=>g.edges[l.edge]));}
  total+=r.length;multiple+=Number(r.length>1);
 }
 results.push({id,queries:20,total,multiple});
}
console.log('Intersection route alternatives fixtures passed '+JSON.stringify(results));
