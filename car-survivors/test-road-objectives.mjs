import assert from 'node:assert/strict';
import {buildRoadGraph} from './road-graph.mjs';
import {predictRoadPosition,pursuitObjective,interceptionObjective,closeApproachPoint,escapePressureObjective} from './road-objectives.mjs';
import {createDestinationField} from './road-routing.mjs';
import {roadRuntimeCache} from './road-runtime.mjs';
const P=(x,z)=>({x,z}),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
const graph=buildRoadGraph([{points:[P(0,0),P(50,0),P(100,0)]},{points:[P(50,0),P(50,50)]}]);
const road={map:{graph},contains:()=>true,boundary:{segments:[]}};
const player={x:40,z:0,yaw:Math.PI/2,velocity:10};
let p=predictRoadPosition(graph,player,25);near(p.point.x,65);near(p.point.z,0);near(p.travel,25);assert.equal(p.junctions.length,1);
p=predictRoadPosition(graph,{...player,yaw:-Math.PI/2},10);near(p.point.x,30);
p=predictRoadPosition(graph,player,200);near(p.point.x,100);near(p.travel,60);
const e={x:65,z:0,speed:7};
let q=interceptionObjective(road,e,player);assert.equal(q.kind,'interception');near(q.goal.x,65);assert.ok(q.eta<=q.playerEta+.5);
assert.equal(interceptionObjective(road,{x:0,z:0,speed:2},player).kind,'pursuit');
assert.equal(interceptionObjective(road,e,{...player,velocity:0}).kind,'pursuit');
assert.equal(pursuitObjective(road,{x:35,z:0},player).direct,true);
const wall={...road,boundary:{segments:[{a:P(37,-5),b:P(37,5)}]}};
assert.equal(pursuitObjective(wall,{x:35,z:0},player).direct,false);
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const r=roadRuntimeCache.get(id),g=r.map.graph;let intercepts=0;
 for(let i=0;i<30;i++){
  const edge=g.edges[Math.floor(i*g.edges.length/30)],a=g.nodes[edge.a],b=g.nodes[edge.b],p={x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:Math.atan2(b.x-a.x,b.z-a.z),velocity:12};
  const pred=predictRoadPosition(g,p,20);assert.ok(r.contains(pred.point,1),id);assert.ok(pred.travel<=20+1e-6);
  const enemy={...pred.point,speed:7},q=interceptionObjective(r,enemy,p);
  assert.ok(r.contains(q.goal,1),id);if(q.kind==='interception'){intercepts++;assert.ok(q.eta<=q.playerEta+.5);assert.ok(q.route)}
 }
 results.push({id,queries:30,intercepts});
}
console.log('Pursuit and interception objective fixtures passed '+JSON.stringify(results));

const shoulderRoad={...road,contains:(p,m=0)=>Math.abs(p.z)<=18-m};
const origin=P(0,0),target=P(10,0);
const left=closeApproachPoint(shoulderRoad,origin,target,-1),right=closeApproachPoint(shoulderRoad,origin,target,1);
assert.ok(left.z<0&&right.z>0);near(left.x,right.x);near(left.z,-right.z);
assert.equal(closeApproachPoint(shoulderRoad,origin,P(4,0),1),null);
assert.equal(closeApproachPoint(shoulderRoad,origin,P(19,0),1),null);
assert.equal(closeApproachPoint(shoulderRoad,origin,target,.1),null);
const oneSide={...road,contains:p=>p.z<=0};
assert.ok(closeApproachPoint(oneSide,origin,target,1).z<0);
const narrow={...road,contains:p=>Math.abs(p.z)<.1};
assert.equal(closeApproachPoint(narrow,origin,target,1),null);
console.log('Close approach shoulder and fallback fixtures passed');

const pressurePlayer={x:40,z:0,yaw:Math.PI/2,velocity:10};
const fieldFor=goal=>createDestinationField(graph,goal);
// Project onto the horizontal road, not the perpendicular branch at x=50.
const pressureEnemy={x:64,z:10,speed:9};
const pressure=escapePressureObjective(road,pressureEnemy,pressurePlayer,{fieldFor});
assert.equal(pressure.kind,'escape-pressure',JSON.stringify(pressure));assert.ok(pressure.eta<=pressure.playerEta+.25);assert.ok(pressure.prediction.junctions.length);
assert.equal(escapePressureObjective(road,{...pressureEnemy,speed:1},pressurePlayer,{fieldFor}).kind,'pursuit');
assert.equal(escapePressureObjective(road,pressureEnemy,{...pressurePlayer,velocity:0},{fieldFor}).kind,'pursuit');
assert.equal(escapePressureObjective(road,{x:42,z:0,speed:9},pressurePlayer,{fieldFor}).kind,'pursuit');
assert.equal(escapePressureObjective(road,pressureEnemy,{...pressurePlayer,x:70},{fieldFor}).kind,'pursuit');
assert.equal(escapePressureObjective(road,pressureEnemy,pressurePlayer,{fieldFor:()=>createDestinationField(graph,P(60,0))}).kind,'pursuit');
console.log('Escape pressure objective fixtures passed');
