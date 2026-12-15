import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createSandboxFlowNavigation} from './road-flow-sandbox.mjs';
import {createRoadCamera} from './road-camera.mjs';
import {roadSpawnView} from './road-spawn.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const road=roadRuntimeCache.get('training'),p={...road.map.graph.nodes[0]},cam=createRoadCamera(p);
const roster=Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE}));
const nav=createSandboxFlowNavigation(road,roster,{viewFor:()=>roadSpawnView(cam,1280,720,'2d'),trafficEnabled:false,workBudget:512});
let tick=0,firstTicks=0;function step(){nav.update([],p,tick++/60,1/60);assert.ok(nav.stats().work<=512)}
while(nav.stats().builds===0&&tick<300){step();firstTicks++;if(nav.stats().pending)assert.equal(nav.stats().fieldCount,0)}
assert.equal(nav.stats().builds,1);assert.equal(nav.stats().fieldCount,3);
const old=nav.debug().fields;
for(let i=0;i<60;i++)step();assert.equal(nav.stats().builds,1);
Object.assign(p,road.map.graph.nodes.at(-1));Object.assign(cam,{x:p.x,z:p.z});step();assert.ok(nav.stats().pending);assert.equal(nav.debug().fields,old);
while(nav.stats().builds===1&&tick<600){step();if(nav.stats().pending)assert.equal(nav.debug().fields,old)}
assert.equal(nav.stats().builds,2);assert.notEqual(nav.debug().fields,old);assert.equal(nav.stats().fieldCount,3);
console.log('FF9 incremental scheduling '+JSON.stringify({firstTicks,ticks:tick,...nav.stats()}));
nav.reset();assert.equal(nav.stats().fieldCount,0);assert.equal(nav.stats().pending,false);
