import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const results=[];
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,player={...nodes[0],velocity:0,yaw:0};
 const enemies=Array.from({length:362},(_,i)=>({...nodes[(i+1)%nodes.length],kind:'car',speed:5,size:.72,hp:10,velocity:0}));
 const nav=createNavigationScheduler(road);
 for(let i=0;i<46;i++){const q=nav.update(enemies,player,i/60,1/60);assert.ok(q.planned<=8,id)}
 assert.ok(enemies.every(e=>nav.recordFor(e)?.follower),id);
 const first=nav.recordFor(enemies[0]).follower,plans=nav.stats().plans;
 nav.update(enemies,player,46/60,0);assert.equal(nav.recordFor(enemies[0]).follower,first);
 assert.equal(nav.stats().plans,plans);
 for(let i=47;i<120;i++){const q=nav.update(enemies,player,i/60,1/60);assert.ok(q.planned<=8);assert.ok(enemies.every(e=>road.contains(e,vehicleClearance(e))),id)}
 assert.ok(nav.stats().fieldHits>0);assert.ok(nav.stats().fields<=8);
 const e=enemies[0];nav.invalidate(e);nav.update(enemies,player,2,0);assert.notEqual(nav.recordFor(e).follower,first);
 e.hp=0;nav.update(enemies,player,2.01,0);assert.equal(nav.recordFor(e),undefined);
 results.push({id,...nav.stats()});nav.reset();assert.equal(nav.stats().records,0);assert.equal(nav.stats().fields,0);
}
console.log('Navigation scheduler fixtures passed '+JSON.stringify(results));
