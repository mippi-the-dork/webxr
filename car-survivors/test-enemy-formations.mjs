import assert from 'node:assert/strict';
import {waveGroups,spawnDirection,tickEnemyFormations,formationSlot} from './enemy-formations.mjs';
import {spawnWaveGroups,tickDirector} from './director.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {rulesFor} from './stages.mjs';
import {roadSpawnVisible,roadSpawnPosition,createRoadSpawnCandidates} from './road-spawn.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const fresh=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const weights={car:2,bike:2,truck:5,interceptor:3,armored:2,repairer:1,charger:2,jammer:1,bomber:1};
for(const identity of ['mixed','relief','heavy','pursuit','swarm','pincer'])for(let n=1;n<=10;n++){
 const w={identity},groups=waveGroups(w,weights,n,fresh(33));
 assert.deepEqual(groups,waveGroups(w,weights,n,fresh(33)));
 assert.equal(groups.flatMap(g=>g.kinds).length,n);
 for(const g of groups){
  if(identity==='heavy'&&g.kinds.length>1)assert.ok(['truck','armored'].includes(g.kinds[0]));
  for(const k of ['repairer','charger','jammer','bomber'])assert.ok(g.kinds.filter(x=>x===k).length<=1);
 }
 if(identity==='pincer'&&n>1){assert.equal(groups.length,2);assert.equal(groups[0].wing,-groups[1].wing);assert.ok(Math.abs(groups[0].kinds.length-groups[1].kinds.length)<=1)}
}
const one=spawnDirection(1,'pincer',1),two=spawnDirection(1,'pincer',-1);
assert.ok(Math.hypot(one.x+two.x,one.z+two.z)<1e-8);
assert.ok(spawnDirection(0,'pursuit',1).z<-.9);
assert.ok(spawnDirection(0,'heavy',1).z>.9);
assert.equal(spawnDirection(0,'relief',1),null);
// Geometry-independent directional preference and safe degradation.
const road={contains:()=>true},points=[{x:-70,z:0},{x:70,z:0}],view={x:0,z:0,angle:0,distance:29,width:100,height:100,mode:'2d',scale:1},p={x:0,z:0,yaw:0};
assert.deepEqual(roadSpawnPosition(road,points,view,p,1,{direction:{x:1,z:0},random:()=>0,padding:0}),points[1]);
assert.deepEqual(roadSpawnPosition(road,points,view,p,1,{direction:{x:1,z:0},random:()=>0,padding:0,occupied:[{...points[1],margin:2}]}),points[0]);
assert.equal(roadSpawnPosition(road,points,view,p,1,{preferred:{x:1,z:1},padding:0,requirePreferred:true}),null);

const rows=[];
for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 for(const mode of ['2d','3d']){
  const s=createCampaignFixture(123,null,{},rulesFor(stage)),session=s.roadSession;
  s.view={width:1280,height:720,mode};
  for(const identity of ['pursuit','heavy','pincer','swarm']){
   const before=s.enemies.length,count=spawnWaveGroups(s,{identity},weights,8);
   assert.equal(count,8,stage+' '+mode+' '+identity);
   const spawned=s.enemies.slice(before);
   for(const e of spawned){
    assert.ok(session.road.contains(e,vehicleClearance(e)));
    assert.ok(!roadSpawnVisible(session.view(),e,vehicleClearance(e),48));
    assert.ok(s.enemies.every(o=>o===e||Math.hypot(o.x-e.x,o.z-e.z)>vehicleClearance(o)+vehicleClearance(e)));
    if(e.formation?.role==='follower'){
     const leader=spawned.find(o=>o.trafficId===e.formation.leaderId);
     assert.ok(leader?.formation?.role==='leader');
     assert.ok(Math.hypot(e.x-leader.x,e.z-leader.z)<=18);
    }
   }
   rows.push({stage,mode,identity,count,followers:spawned.filter(e=>e.formation?.role==='follower').length});
  }
  for(let i=0;i<120;i++){session.update(s.enemies,1/60,12);for(const e of s.enemies)assert.ok(session.road.contains(e,vehicleClearance(e)))}
 }
}
assert.ok(rows.filter(r=>r.followers>0).length>rows.length*.75,JSON.stringify(rows));
assert.ok(rows.reduce((n,r)=>n+r.followers,0)>150);
console.log('Group spawning across six maps and both modes: '+JSON.stringify(rows.reduce((o,r)=>{o[r.identity]=(o[r.identity]||0)+r.followers;return o},{})));

// Cohesion target is set only for an active nearby formation; break on
// death, warning, distance, expiration or near-player engagement.
const make=()=>{const f={identity:'heavy',role:'leader',leaderId:1,remaining:10};return [{trafficId:1,hp:10,kind:'truck',x:0,z:0,yaw:0,velocity:3,formation:f},{trafficId:2,hp:8,kind:'repairer',x:0,z:-5,formation:{...f,role:'follower',forward:-5,lateral:0}}]};
for(const reason of ['death','warning','distance','expiry','engage','freeze','relocation']){
 const pair=make(),target={x:0,z:50};
 tickEnemyFormations(pair,target,.1);assert.ok(pair[1].formationTarget);
 if(reason==='death')pair[0].hp=0;
 if(reason==='warning')pair[0].warning=1;
 if(reason==='freeze')pair[0].frozen=1;
 if(reason==='distance')pair[1].x=30;
 if(reason==='expiry')pair[1].formation.remaining=.01;
 if(reason==='engage')target.z=0;
 if(reason==='relocation')pair[0].formation=null;
 tickEnemyFormations(pair,target,.1);assert.equal(pair[1].formationTarget,null);assert.equal(pair[1].formation,null,reason);
}
const pair=make();pair[1].kind='interceptor';tickEnemyFormations(pair,{x:0,z:50},.1);assert.ok(!pair[1].formationTarget);
console.log('Composition, direction preference, spacing, bounded cohesion and release passed');

// Check that the actual movement adapter honors a safe formation target
// even before shared pursuit fields are available, rather than just storing metadata.
const movementFixture=createCampaignFixture(42,null,{},rulesFor('scrap-city'));
const mroad=movementFixture.roadSession.road;
const {createFlowMovement}=await import('./road-flow-movement.mjs');
const {reachablePursuitTarget}=await import('./road-flow-destination.mjs');
let motion=null;
for(const a of mroad.map.graph.nodes){for(const b of mroad.map.graph.nodes){
 const d=Math.hypot(a.x-b.x,a.z-b.z);if(d<3||d>10||!mroad.contains(a,2)||!mroad.contains(b,2))continue;
 const q=reachablePursuitTarget(mroad,a,b,2);
 if(q&&Math.hypot(q.x-b.x,q.z-b.z)<.01){motion={a,b};break}
}if(motion)break}
assert.ok(motion);
const moving={kind:'car',size:.72,hp:10,speed:5,velocity:0,x:motion.a.x,z:motion.a.z,formationTarget:motion.b};
const nav=createFlowMovement(mroad,{radiusFor:()=>2});
const goal={x:motion.a.x+100,z:motion.a.z+100};nav.setFields(new Map(),goal);
const initialGap=Math.hypot(moving.x-motion.b.x,moving.z-motion.b.z);
for(let i=0;i<30;i++){const stats=nav.update([moving],goal,i/60,1/60);assert.equal(stats.local,1);assert.ok(mroad.contains(moving,vehicleClearance(moving)))}
assert.ok(Math.hypot(moving.x-motion.b.x,moving.z-motion.b.z)<initialGap-1,'formation target drives real displacement');

// All authored composition rows respect specialist introduction gates. Verify
// the production director's population and scheduled reward enemy contracts.
const {stageSchedules}=await import('./stage-encounters.mjs');
const {waves}=await import('./wave-data.mjs');
const {specialistWeights}=await import('./enemy-data.mjs');
let authored=0;
for(const rows of [waves,...Object.values(stageSchedules)])for(const w of rows){
 const eligible=specialistWeights(w,w.weights);
 for(const g of waveGroups(w,eligible,10,fresh(w.minute+123)))for(const k of g.kinds)assert.ok(eligible[k]>0);
 authored++;
}
const director=createCampaignFixture(123,null,{},rulesFor('final'));
director.time=14*60;director.eventCycle=0;director.eventIndex=100;director.spawn=0;
tickDirector(director,0,82,118);
assert.ok(director.enemies.length>0&&director.enemies.length<=10);
assert.ok(director.enemies.every(e=>!e.crate));
assert.ok(director.enemies.some(e=>e.formation));
console.log('Live flow movement and '+authored+' authored wave rows passed');

// A late pincer wave uses the same population ceiling and scheduled encounter
// path. Stress real groups rather than artificially positioned traffic.
const dense=createCampaignFixture(99,null,{},rulesFor('gridlock'));
dense.time=28*60;dense.eventCycle=0;dense.eventIndex=100;
let accepted=0,requests=0,peakFormation=0;
for(let i=0;i<45;i++){
 const before=dense.enemies.length;dense.spawn=0;tickDirector(dense,0,82,118);
 accepted+=dense.enemies.length-before;requests++;
 peakFormation=Math.max(peakFormation,dense.enemies.filter(e=>e.formation).length);
 assert.ok(dense.enemies.length<=350);
 if(dense.enemies.length===before)break;
}
assert.ok(accepted>=100,'late wave retains spawn capacity '+accepted);
assert.ok(peakFormation>=20,'dense formations '+peakFormation);
for(let i=0;i<90;i++){
 const q=dense.roadSession.update(dense.enemies,1/60,12);
 assert.ok(q.planned<=16);assert.ok(dense.roadSession.stats().work<=1024);
 for(const e of dense.enemies)assert.ok(dense.roadSession.road.contains(e,vehicleClearance(e)));
}
console.log('Dense late-wave director: '+accepted+' accepted after '+requests+' bounded batches, peak '+peakFormation+' formation members');
