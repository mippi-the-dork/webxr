import assert from 'node:assert/strict';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {spawnEnemy,tickDirector} from './director.mjs';
import {stageEvents} from './stage-encounters.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {roadSpawnVisible} from './road-spawn.mjs';
for(const stage of ['gridlock','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true}),session=s.roadSession;
 s.started=true;s.invuln=100;s.weapons=[];s.ranks={};
 for(let i=0;i<360;i++){step(s,{x:Math.cos(i/60),y:Math.sin(i/60),boost:false},1/60);for(const e of s.enemies)assert.ok(session.road.contains(e,vehicleClearance(e)))}
 assert.ok(s.enemies.length>0);assert.ok(s.encounter.target>0);
 s.time=stageEvents(s,[])[0].time;s.spawn=100;tickDirector(s,0,82,118);
 assert.equal(s.eventIndex,1);const boss=s.enemies.find(e=>e.crate);assert.ok(boss);assert.ok(!roadSpawnVisible(session.view(),boss,vehicleClearance(boss),48));
 const far=session.road.map.graph.nodes.filter(n=>session.road.contains(n,4)).sort((a,b)=>Math.hypot(b.x-s.p.x,b.z-s.p.z)-Math.hypot(a.x-s.p.x,a.z-s.p.z))[0];
 Object.assign(boss,{x:far.x,z:far.z,hp:1});assert.ok(session.isDistant(boss));
 s.time=stage==='gridlock'?360:360;s.spawn=100;s.nextReliefCull=0;
 // Force ordinary excess with distinct identities, while retaining the boss.
 const ordinary=s.enemies.find(e=>!e.crate);assert.ok(ordinary);
 for(let i=0;i<100;i++)s.enemies.push({...ordinary,x:far.x,z:far.z,trafficId:10000+i});
 tickDirector(s,0,82,118);assert.ok(s.retired>0);assert.ok(s.enemies.includes(boss));assert.equal(boss.hp,1);
 assert.ok(!session.canRetire(boss));assert.ok(session.canRetire(ordinary));
}
console.log('FF15.3 authored director spawning and persistent relief protection passed');
