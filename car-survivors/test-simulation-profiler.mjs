import assert from 'node:assert/strict';
import {createSimulationProfiler,SIMULATION_PHASES,NAVIGATION_PHASES,DIRECTOR_PHASES,SPAWN_PHASES,RELOCATION_PHASES} from './simulation-profiler.mjs';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
let now=0;const clock=()=>++now,probe=createSimulationProfiler({clock,windowSize:2,spikeLimit:1});
for(let i=0;i<3;i++){let mark=probe.begin();for(const key of SIMULATION_PHASES)mark=probe.phase(key,mark);probe.end()}
const q=probe.summary();assert.equal(q.frames,3);assert.equal(q.windows.length,2);assert.equal(q.windows[0].samples,2);assert.equal(q.windows[1].samples,1);assert.equal(q.windows[0].meanMs,13);assert.equal(q.spikes.length,1);assert.ok(Object.values(q.windows[0].phases).every(v=>v===1));
const a=create(123,null,{},rulesFor('dead-end')),b=create(123,null,{},rulesFor('dead-end'),{navigationProfile:true,populationProfile:true}),profile=createSimulationProfiler({clock}),director=createSimulationProfiler({phases:DIRECTOR_PHASES});
a.started=b.started=true;a.invuln=b.invuln=100;
for(let i=0;i<120;i++){const input={x:Math.cos(i/60),y:Math.sin(i/60),boost:false};step(a,input,1/60);step(b,input,1/60,profile,director);assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),'profiling must preserve simulation state')}
assert.equal(profile.summary().frames,120);assert.ok(SIMULATION_PHASES.every(k=>profile.summary().windows[0].phases[k]===1));
console.log('P1.1 simulation profiler deterministic timing and gameplay parity passed');

const nav=b.roadSession.navigationProfile();assert.equal(a.roadSession.navigationProfile(),null);assert.equal(nav.frames,120);assert.ok(NAVIGATION_PHASES.every(k=>Number.isFinite(nav.windows[0].phases[k])&&nav.windows[0].phases[k]>=0));assert.ok(nav.movement.pursuit.updates>0);assert.ok(Object.values(nav.movement.pursuit.totalMs).every(v=>Number.isFinite(v)&&v>=0));
console.log('P1.3a production navigation profiling and gameplay parity passed');

const ds=director.summary(),sp=b.roadSession.spawnProfile();assert.equal(ds.frames,120);assert.equal(a.roadSession.spawnProfile(),null);assert.ok(sp.frames>0);for(const [q,keys] of [[ds,DIRECTOR_PHASES],[sp,SPAWN_PHASES]])assert.ok(keys.every(k=>Number.isFinite(q.windows[0].phases[k])&&q.windows[0].phases[k]>=0));console.log('P1.3b director and spawn profiling gameplay parity passed');

// Force a distant persistent enemy to exercise the relocation search, not just idle passes.
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const c=create(913,null,{},rulesFor('dead-end'),{populationProfile:true,manualEncounters:true}),session=c.roadSession,d=enemyTypes.boss;
const boss={kind:'boss',size:d.size*VEHICLE_SCALE,hp:d.hp,xp:d.xp,crate:true,trafficId:1};
const far=session.road.map.graph.nodes.find(n=>session.road.contains(n,vehicleClearance(boss))&&session.isDistant({...boss,x:n.x,z:n.z}));
assert.ok(far);Object.assign(boss,{x:far.x,z:far.z});c.enemies.push(boss);
assert.equal(session.recycle(c.enemies).moved,1);assert.equal(c.enemies[0],boss);assert.equal(boss.hp,d.hp);assert.equal(boss.xp,d.xp);assert.equal(boss.crate,true);
const rp=session.relocationProfile();assert.equal(rp.frames,1);assert.equal(rp.search.frames,1);assert.ok(RELOCATION_PHASES.every(k=>Number.isFinite(rp.windows[0].phases[k])&&rp.windows[0].phases[k]>=0));assert.equal(a.roadSession.relocationProfile(),null);
console.log('P1.3c relocation and independent candidate search profiling passed');
