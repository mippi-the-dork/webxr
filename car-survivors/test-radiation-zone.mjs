import assert from 'node:assert/strict';
import {radiationSchedule,radiationPlan,tickRadiation,radiationNotice} from './radiation-zone.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {objectiveTargets} from './objective-markers.mjs';
import {rulesFor,stages} from './stages.mjs';
import {step} from './sim.mjs';
assert.deepEqual(radiationSchedule(0,1800),{phase:'clear',remaining:180,index:-1});
assert.equal(radiationSchedule(179.99,1800).phase,'clear');
assert.deepEqual(radiationSchedule(180,1800),{phase:'closing',progress:0,remaining:90,index:0});
assert.equal(radiationSchedule(225,1800).progress,.5);
assert.equal(radiationSchedule(270,1800).phase,'hold');
assert.equal(radiationSchedule(360,1800).index,1);
assert.equal(radiationSchedule(240,600).phase,'clear');
assert.equal(radiationSchedule(360,600).phase,'closing');
for(const stage of stages){
 const s=createCampaignFixture(123,null,{},rulesFor(stage.id)),road=s.roadSession.road;
 s.time=180;const seed=s.seed;tickRadiation(s,1/60);
 const start=s.radiation;assert.equal(start.outside,false);assert.ok(start.radius>start.plan.radius);
 assert.ok(road.contains(start.plan,3));assert.ok(start.plan.coverage>=.19&&start.plan.coverage<=.23,stage.id+' coverage '+start.plan.coverage);
 s.time=180+stage.duration*.05;tickRadiation(s,1/60);assert.equal(s.radiation.phase,'hold');
 assert.ok(Math.abs(s.radiation.radius-start.plan.radius)<1e-7);
 const far=road.map.graph.nodes.filter(p=>road.contains(p,2)).sort((a,b)=>Math.hypot(b.x-start.x,b.z-start.z)-Math.hypot(a.x-start.x,a.z-start.z))[0];Object.assign(s.p,far);
 s.invuln=0;tickRadiation(s,1);assert.ok(s.radiation.outside);assert.equal(s.p.hp,97);
 assert.ok(radiationNotice(s).includes('RADIATION'));assert.equal(objectiveTargets(s)[0].kind,'radiation');
 for(let i=0;i<5;i++){s.invuln=0;tickRadiation(s,1)}
 assert.ok(s.radiation.damage>3);assert.ok(s.metrics.radiationDamage>3);assert.equal(s.seed,seed);
 Object.assign(s.p,{x:start.x,z:start.z});tickRadiation(s,1);assert.equal(s.radiation.exposure,0);assert.ok(!objectiveTargets(s).some(q=>q.kind==='radiation'));
 const next=radiationPlan(road,1,0);assert.notDeepEqual([next.x,next.z],[start.x,start.z]);
 console.log(stage.id+' radiation coverage '+(start.plan.coverage*100).toFixed(1)+'%; radius '+start.plan.radius.toFixed(1));
}
// Exercise production campaign clock (and manual fixture isolation).
const s=createCampaignFixture();s.manualEncounters=false;s.started=true;s.time=180;s.spawn=100;s.eventIndex=10;s.eventCycle=0;
step(s,{x:0,y:0,boost:false},1/60);assert.equal(s.radiation.phase,'closing');
const endless=createCampaignFixture(123,null,{},rulesFor('dead-end','endless'));endless.time=1800;tickRadiation(endless,1/60);assert.equal(endless.radiation.phase,'clear');
console.log('Radiation schedule, coverage, damage escalation, reset, marker, production clock and endless lap passed');
