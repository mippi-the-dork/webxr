import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {roadSpawnView,roadSpawnVisible,createRoadSpawnCandidates,recycleRoadEnemies,sandboxRecycleEligible,persistentRoadEnemy} from './road-spawn.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const road=roadRuntimeCache.get('gridlock'),nodes=road.map.graph.nodes,player=nodes.reduce((a,b)=>a.x+a.z<b.x+b.z?a:b),view=roadSpawnView(createRoadCamera(player),1280,720,'2d'),points=createRoadSpawnCandidates(road);
const far=nodes.filter(n=>road.contains(n,4)).sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z))[0];
assert.ok(far&&Math.hypot(far.x-player.x,far.z-player.z)>100);
const make=kind=>{const d=enemyTypes[kind];return {...far,kind,size:d.size*VEHICLE_SCALE,hp:d.hp,crate:!!d.crate,speed:d.speed,velocity:0,yaw:0}};
const group=Object.keys(enemyTypes).map(make);
const protectedKinds=group.filter(e=>e.crate||['boss','overlord'].includes(e.kind)).map(e=>e.kind);
assert.ok(protectedKinds.length>0);
const moved=new Set();
for(let i=0;i<20&&moved.size<group.length;i++){
 const q=recycleRoadEnemies(road,points,view,player,group,i*.25,{random:()=>.5,marginFor:vehicleClearance,budget:4,eligible:sandboxRecycleEligible,onRecycle:e=>{moved.add(e.kind);assert.ok(road.contains(e,vehicleClearance(e)));assert.ok(!roadSpawnVisible(view,e,vehicleClearance(e),48));assert.equal(e.hp,enemyTypes[e.kind].hp);assert.equal(e.crate,!!enemyTypes[e.kind].crate)}});
 assert.ok(q.attempted<=8&&q.moved<=4);
}
assert.equal(moved.size,group.length,JSON.stringify([...moved]));
const blocked=Array.from({length:20},()=>make('car'));
for(let i=0;i<3;i++)recycleRoadEnemies(road,[],view,player,blocked,i*.25,{marginFor:vehicleClearance,budget:4,attemptBudget:8,eligible:sandboxRecycleEligible});
assert.ok(blocked.every(e=>Number.isFinite(e.recycleAttemptAt)));
const special=protectedKinds.map(make);
// Default policy now includes persistent encounters, with a larger radius.
const original=recycleRoadEnemies(road,points,view,player,special,0,{marginFor:vehicleClearance,budget:4});
assert.ok(original.moved>0);
const boss=make('boss'),ordinary=make('car');
assert.ok(persistentRoadEnemy(boss));assert.ok(!persistentRoadEnemy(ordinary));
const distance=Math.hypot(far.x-player.x,far.z-player.z);
const pair=[boss,ordinary];boss.hp=3;boss.maxHP=22;boss.xp=25;boss.trafficId=42;
const q=recycleRoadEnemies(road,points,view,player,pair,0,{marginFor:vehicleClearance,recycleDistance:distance*.9,persistentDistance:distance*1.1,random:()=>.5});
assert.equal(q.moved,1);assert.equal(boss.x,far.x);assert.equal(boss.z,far.z);
const movedBoss=recycleRoadEnemies(road,points,view,player,pair,3,{marginFor:vehicleClearance,recycleDistance:100,persistentDistance:140,random:()=>.5});
assert.equal(movedBoss.moved,1);assert.equal(pair[0],boss);assert.equal(pair.length,2);
assert.equal(boss.hp,3);assert.equal(boss.maxHP,22);assert.equal(boss.xp,25);assert.equal(boss.trafficId,42);assert.equal(boss.crate,true);
assert.equal(sandboxRecycleEligible({...make('car'),frozen:1}),false);
assert.equal(sandboxRecycleEligible({...make('car'),entry:{}}),false);
console.log('Sandbox all-type recycling and attempt fairness '+JSON.stringify({relocated:[...moved],protectedKinds,fairAttempts:blocked.length}));
