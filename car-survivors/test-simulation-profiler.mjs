import assert from 'node:assert/strict';
import {createSimulationProfiler,SIMULATION_PHASES} from './simulation-profiler.mjs';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
let now=0;const clock=()=>++now,probe=createSimulationProfiler({clock,windowSize:2,spikeLimit:1});
for(let i=0;i<3;i++){let mark=probe.begin();for(const key of SIMULATION_PHASES)mark=probe.phase(key,mark);probe.end()}
const q=probe.summary();assert.equal(q.frames,3);assert.equal(q.windows.length,2);assert.equal(q.windows[0].samples,2);assert.equal(q.windows[1].samples,1);assert.equal(q.windows[0].meanMs,13);assert.equal(q.spikes.length,1);assert.ok(Object.values(q.windows[0].phases).every(v=>v===1));
const a=create(123,null,{},rulesFor('dead-end')),b=create(123,null,{},rulesFor('dead-end')),profile=createSimulationProfiler({clock});
a.started=b.started=true;a.invuln=b.invuln=100;
for(let i=0;i<120;i++){const input={x:Math.cos(i/60),y:Math.sin(i/60),boost:false};step(a,input,1/60);step(b,input,1/60,profile);assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)),'profiling must preserve simulation state')}
assert.equal(profile.summary().frames,120);assert.ok(SIMULATION_PHASES.every(k=>profile.summary().windows[0].phases[k]===1));
console.log('P1.1 simulation profiler deterministic timing and gameplay parity passed');
