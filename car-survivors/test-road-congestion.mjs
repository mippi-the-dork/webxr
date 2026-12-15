import assert from 'node:assert/strict';
import {buildRoadGraph} from './road-graph.mjs';
import {createNavigationScheduler,enemySimulationLOD} from './road-navigation.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const graph=buildRoadGraph([{id:'straight',points:[{x:0,z:0},{x:220,z:0}]}],{width:36});
const road={map:{graph},contains:(p,r=0)=>p.x>=-18+r&&p.x<=238-r&&Math.abs(p.z)<=18-r,boundary:{segments:[]}};
const player={x:18,z:0,velocity:3,yaw:Math.PI/2};
const enemies=Array.from({length:36},(_,i)=>({x:(i%6)*1.6,z:(Math.floor(i/6)-2.5)*1.6,kind:'car',size:.72,speed:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
const starts=enemies.map(e=>e.x),nav=createNavigationScheduler(road,{trafficEnabled:true});
let peakOverlaps=0,slowSamples=0,samples=0;
for(let step=0;step<720;step++){
 player.x+=3/60;
 const q=nav.update(enemies,player,step/60,1/60);
 peakOverlaps=Math.max(peakOverlaps,q.traffic.overlaps);
 for(const e of enemies){assert.ok(road.contains(e,vehicleClearance(e)));if(step>=120){samples++;slowSamples+=Number(e.velocity<1&&Math.hypot(e.x-player.x,e.z-player.z)>5)}}
}
const progress=enemies.map((e,i)=>e.x-starts[i]).sort((a,b)=>a-b);
assert.ok(peakOverlaps>0,'Fixture must create congestion');
assert.ok(progress[18]>24,'Median pursuit progress too low: '+progress[18]);
assert.ok(progress.filter(x=>x>18).length>=30,'Too many enemies remained in the initial jam');
console.log('Dense pursuit progress '+JSON.stringify({population:enemies.length,peakOverlaps,medianProgress:progress[18],advanced:progress.filter(x=>x>18).length,slowFraction:slowSamples/samples}));

// Player passes through the middle of a dense group, then retreats in the opposite direction.
// Measure recovery after the turn rather than counting intentional arrival as a stall.
const returning={x:90,z:0,velocity:8,yaw:-Math.PI/2};
const pack=Array.from({length:64},(_,i)=>({x:55+(i%8)*1.7,z:(Math.floor(i/8)-3.5)*1.8,kind:i%4===0?'bike':'car',size:.72,speed:i%4===0?9:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
const pursuit=createNavigationScheduler(road,{trafficEnabled:true});
let turnPositions=null,peak=0,slow=0,eligible=0;
for(let step=0;step<1200;step++){
 if(step===300){returning.yaw=Math.PI/2;returning.velocity=3;turnPositions=pack.map(e=>e.x)}
 returning.x+=Math.sin(returning.yaw)*returning.velocity/60;
 const q=pursuit.update(pack,returning,step/60,1/60);
 peak=Math.max(peak,q.traffic.overlaps);assert.ok(q.planned<=8);
 for(const e of pack){
  assert.ok(road.contains(e,vehicleClearance(e))&&Number.isFinite(e.velocity));
  if(step>=600&&Math.hypot(e.x-returning.x,e.z-returning.z)>8){eligible++;slow+=Number(e.velocity<1)}
 }
}
const advanced=pack.filter((e,i)=>e.x-turnPositions[i]>12).length;
assert.ok(peak>0,'Pass-through fixture must create congestion');
assert.ok(advanced>=48,'Pack failed to recover after player reversal: '+advanced);
assert.ok(eligible>0,'Fixture must sample pursuit away from target');
assert.ok(slow/eligible<.2,'Excessive low-speed pursuit after reversal: '+slow/eligible);
console.log('Pass-through congestion recovery '+JSON.stringify({population:pack.length,peakOverlaps:peak,advanced,slowFraction:slow/eligible,eligible,plans:pursuit.stats().plans}));

// Faster vehicles must physically pass a slower moving vehicle, not merely select a side.
// Keep the destination distant enough that arrival braking cannot confound the test.
const target={x:180,z:0,velocity:0,yaw:Math.PI/2};
const truck={x:8,z:0,kind:'truck',size:.72,speed:3.5,hp:10,mass:3,velocity:3.5,yaw:Math.PI/2,trafficId:0};
const bike={x:0,z:0,kind:'bike',size:.72,speed:9,hp:10,mass:.5,velocity:0,yaw:Math.PI/2,trafficId:1};
const passing=createNavigationScheduler(road,{trafficEnabled:true,lateralEnabled:false});
let passedAt=null,sideSelections=0,maxLateral=0,clearPass=false;
for(let step=0;step<480;step++){
 passing.update([truck,bike],target,step/60,1/60);
 assert.ok(road.contains(truck,vehicleClearance(truck))&&road.contains(bike,vehicleClearance(bike)));
 if(passing.recordFor(bike).passSide)sideSelections++;
 maxLateral=Math.max(maxLateral,Math.abs(bike.z-truck.z));
 if(passedAt===null&&bike.x>truck.x+vehicleClearance(truck)+vehicleClearance(bike))passedAt=step/60;
 if(Math.abs(bike.x-truck.x)<.6&&Math.abs(bike.z-truck.z)>=vehicleClearance(truck)+vehicleClearance(bike))clearPass=true;
}
assert.ok(sideSelections>0,'Faster vehicle never selected a passing side');
assert.ok(passedAt!==null,'Faster vehicle failed to pass the slower truck');
assert.ok(clearPass,'Passing maneuver did not achieve physical side clearance');
assert.ok(bike.x>truck.x+5,'Faster vehicle did not maintain its lead');
console.log('Physical overtaking fixture '+JSON.stringify({passedAt,sideSelections,maxLateral,clearPass,lead:bike.x-truck.x}));

// Isolate the intended close approach from other vehicles and traffic separation.
// Equal starting positions, opposite preferences, identical final target.
const closeRuns=[];
// Both preferences must generate a shoulder offset greater than the measured threshold.
for(const trafficId of [2,1]){
 const car={x:30,z:0,kind:'car',size:.72,speed:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId};
 const goal={x:40,z:0,velocity:0,yaw:Math.PI/2};
 const scheduler=createNavigationScheduler(road,{trafficEnabled:true,closeApproaches:true,lateralEnabled:false});
 let minZ=0,maxZ=0,arrival=null;
 for(let step=0;step<360;step++){
  const q=scheduler.update([car],goal,step/60,1/60);
  assert.ok(q.planned<=8&&road.contains(car,vehicleClearance(car)));
  if(step===0){const f=scheduler.recordFor(car).follower;assert.equal(f.points.length,3);assert.equal(f.requiredWaypoint,1);assert.ok(Math.abs(f.points[1].z)>.6,'Fixture shoulder must exceed lateral threshold')}
  minZ=Math.min(minZ,car.z);maxZ=Math.max(maxZ,car.z);
  if(Math.hypot(car.x-goal.x,car.z-goal.z)<.65){arrival=step/60;break}
 }
 assert.ok(arrival!==null,'Close approach failed to reach player');
 closeRuns.push({trafficId,minZ,maxZ,arrival});
}
console.log('Physical close pursuit distribution '+JSON.stringify(closeRuns));
assert.ok(closeRuns[0].maxZ>.6&&closeRuns[1].minZ<-.6,'Close approach was skipped: '+JSON.stringify(closeRuns));

// Compare group-level close pursuit under identical initial conditions.
// Record distribution and contact pressure, not just successful waypoint generation.
const groupRuns=[];
for(const mode of ['standard','required','opportunistic']){
 const closeApproaches=mode!=='standard';
 const goal={x:80,z:0,velocity:0,yaw:Math.PI/2};
 const group=Array.from({length:24},(_,i)=>({x:69+(i%3)*1.4,z:(Math.floor(i/3)-3.5)*1.5,kind:'car',size:.72,speed:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
 const scheduler=createNavigationScheduler(road,{trafficEnabled:true,closeApproaches,closeApproachPolicy:mode==='opportunistic'?'opportunistic':'required',lateralEnabled:false});
 const reached=new Set();let shoulderPlans=0,overlaps=0,slow=0,samples=0,spread=0;
 for(let step=0;step<360;step++){
  goal.x+=1.5/60;
  const q=scheduler.update(group,goal,step/60,1/60);
  assert.ok(q.planned<=8);
  overlaps+=q.traffic.overlaps;
  let min=Infinity,max=-Infinity;
  for(const e of group){
   assert.ok(road.contains(e,vehicleClearance(e))&&Number.isFinite(e.velocity));
   const d=Math.hypot(e.x-goal.x,e.z-goal.z);
   if(d<3)reached.add(e);
   if(d>5){samples++;slow+=Number(e.velocity<1)}
   if(scheduler.recordFor(e)?.objective?.direct&&scheduler.recordFor(e)?.follower?.points.length===3)shoulderPlans++;
   min=Math.min(min,e.z);max=Math.max(max,e.z);
  }
  spread+=max-min;
 }
 groupRuns.push({mode,closeApproaches,reached:reached.size,shoulderSamples:shoulderPlans,meanOverlaps:overlaps/360,meanWidth:spread/360,slowFraction:slow/Math.max(1,samples),plans:scheduler.stats().plans});
}
console.log('Close pursuit group comparison '+JSON.stringify(groupRuns));
assert.equal(groupRuns[0].shoulderSamples,0);
assert.ok(groupRuns[1].shoulderSamples>0,'Close pursuit group did not exercise required waypoints');
// Experimental policies remain opt-in. Report acceptance separately from structural invariants.
// The original absolute target remains visible; the baseline itself did not achieve it.
assert.ok(groupRuns[2].shoulderSamples>0,'Opportunistic policy did not generate approaches');
for(const run of groupRuns){
 console.log('Close pursuit acceptance '+JSON.stringify({mode:run.mode,absoluteContactTarget:18,absolutePassed:run.reached>=18,relativeContactPassed:run.reached>=groupRuns[0].reached-2,slowPassed:run.slowFraction<=groupRuns[0].slowFraction+.1,overlapImproved:run.meanOverlaps<groupRuns[0].meanOverlaps}));
}

// L10.1: independent traffic query cadence; physical simulation stays at 60Hz.
const cadenceRuns=[];
for(const hz of [60,30,15,5]){
 const p={x:60,z:0,velocity:3,yaw:Math.PI/2};
 const group=Array.from({length:64},(_,i)=>({x:30+(i%8)*1.7,z:(Math.floor(i/8)-3.5)*1.8,kind:i%4===0?'bike':'car',size:.72,speed:i%4===0?9:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
 const nav=createNavigationScheduler(road,{trafficEnabled:true,trafficDecisionInterval:hz===60?0:1/hz});
 const contacted=new Set();let slow=0,samples=0,overlaps=0,peakQueries=0,priorQueries=0,peakAfterWarmup=0;
 for(let step=0;step<720;step++){
  if(step===360){p.yaw=-Math.PI/2;p.velocity=3}
  p.x+=Math.sin(p.yaw)*p.velocity/60;
  const q=nav.update(group,p,step/60,1/60),stats=nav.stats(),queries=stats.trafficDecisions-priorQueries;
  priorQueries=stats.trafficDecisions;peakQueries=Math.max(peakQueries,queries);
  if(step>=60)peakAfterWarmup=Math.max(peakAfterWarmup,queries);
  assert.ok(q.planned<=8&&stats.fields<=8);
  overlaps+=q.traffic.overlaps;
  for(const e of group){
   assert.ok(road.contains(e,vehicleClearance(e))&&Number.isFinite(e.velocity));
   const d=Math.hypot(e.x-p.x,e.z-p.z);
   if(d<3)contacted.add(e);
   if(step>=120&&d>8){samples++;slow+=Number(e.velocity<1)}
  }
 }
 const stats=nav.stats();
 assert.equal(stats.trafficDecisions+stats.trafficReuse,64*720);
 if(hz===60)assert.equal(stats.trafficDecisions,64*720);
 else assert.ok(stats.trafficDecisions<=64*(12*hz+2),'Cadence exceeded expected query budget');
 if(hz<60)assert.ok(peakAfterWarmup<=Math.ceil(64*hz/60)+4,'Traffic updates excessively synchronized after warmup');
 cadenceRuns.push({hz,decisions:stats.trafficDecisions,reused:stats.trafficReuse,peakQueries,peakAfterWarmup,contacts:contacted.size,meanOverlaps:overlaps/720,slowFraction:slow/Math.max(1,samples)});
}
console.log('Independent traffic cadence comparison '+JSON.stringify(cadenceRuns));
// Explicit invalidation and thaw must refresh cached decisions immediately.
const refreshNav=createNavigationScheduler(road,{trafficEnabled:true,trafficDecisionInterval:1});
const refreshEnemy={x:30,z:0,kind:'car',size:.72,speed:5,hp:10,velocity:0,trafficId:1};
const refreshPlayer={x:40,z:0,velocity:0,yaw:0};
refreshNav.update([refreshEnemy],refreshPlayer,0,1/60);
refreshNav.update([refreshEnemy],refreshPlayer,1/60,1/60);
assert.equal(refreshNav.stats().trafficDecisions,1);
refreshNav.invalidate(refreshEnemy);
refreshNav.update([refreshEnemy],refreshPlayer,2/60,1/60);
assert.equal(refreshNav.stats().trafficDecisions,2);
refreshEnemy.frozen=1;
refreshNav.update([refreshEnemy],refreshPlayer,3/60,1/60);
refreshEnemy.frozen=0;
refreshNav.update([refreshEnemy],refreshPlayer,4/60,1/60);
assert.equal(refreshNav.stats().trafficDecisions,3);
console.log('Traffic cadence invalidation and thaw fixtures passed');

 // L10.2: distance thresholds, hysteresis and priority overrides.
 const originLOD={x:0,z:0},atLOD=x=>({x,z:0});
 for(const [d,tier] of [[0,0],[24,0],[25,1],[60,1],[61,2],[120,2],[121,3]])assert.equal(enemySimulationLOD(atLOD(d),originLOD),tier);
 assert.equal(enemySimulationLOD(atLOD(26),originLOD,0),0);
 assert.equal(enemySimulationLOD(atLOD(29),originLOD,0),1);
 assert.equal(enemySimulationLOD(atLOD(22),originLOD,1),1);
 assert.equal(enemySimulationLOD(atLOD(19),originLOD,1),0);
 assert.equal(enemySimulationLOD(atLOD(180),originLOD,0),3);
 assert.equal(enemySimulationLOD(atLOD(0),originLOD,3),0);
 assert.equal(enemySimulationLOD(atLOD(180),originLOD,3,true),0);
 const lodRuns=[];
 for(const simulationLOD of [false,true]){
  const player={x:10,z:0,velocity:0,yaw:Math.PI/2};
  const group=Array.from({length:64},(_,i)=>({x:15+Math.floor(i/8)*25,z:(i%8-3.5)*2,kind:i===63?'interceptor':'car',size:.72,speed:5,hp:10,mass:1,velocity:0,yaw:-Math.PI/2,trafficId:i}));
  const nav=createNavigationScheduler(road,{trafficEnabled:true,simulationLOD});
  const samples=[0,0,0,0];let contacts=0;
  for(let step=0;step<720;step++){
   player.x+=step<360?2/60:-2/60;
   const q=nav.update(group,player,step/60,1/60);
   assert.equal(q.lodCounts.reduce((a,b)=>a+b,0),64);
   assert.ok(q.planned<=8);
   for(let i=0;i<4;i++)samples[i]+=q.lodCounts[i];
   for(const e of group){assert.ok(road.contains(e,vehicleClearance(e))&&Number.isFinite(e.velocity));contacts+=Number(Math.hypot(e.x-player.x,e.z-player.z)<3)}
   if(simulationLOD)assert.equal(nav.recordFor(group[63]).lod,0);
  }
  const stats=nav.stats();
  assert.equal(stats.trafficDecisions+stats.trafficReuse,64*720);
  if(simulationLOD){assert.ok(samples.slice(1).every(n=>n>0));assert.ok(stats.trafficReuse>0)}
  else assert.equal(stats.trafficDecisions,64*720);
  lodRuns.push({simulationLOD,samples,contacts,decisions:stats.trafficDecisions,reused:stats.trafficReuse,failed:stats.failed});
 }
 assert.ok(lodRuns[1].decisions<lodRuns[0].decisions);
 console.log('Distance simulation LOD comparison '+JSON.stringify(lodRuns));

// L10.5: distinguish visual overlap from policy-specific collision spacing.
// Use the same reference footprint for all modes and measure severe overlap.
const softRuns=[];
for(const mode of ['predictive','soft','soft-directional','soft-firm','soft-firm-directional','soft-firm-boost-directional','none']){
 const p={x:90,z:0,velocity:8,yaw:-Math.PI/2};
 const group=Array.from({length:64},(_,i)=>({x:55+(i%8)*1.7,z:(Math.floor(i/8)-3.5)*1.8,kind:i%4===0?'bike':'car',size:.72,speed:i%4===0?9:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
 const nav=createNavigationScheduler(road,{trafficEnabled:mode!=='none',trafficPolicy:mode.startsWith('soft')?'soft':'predictive',simpleMovement:mode.endsWith('directional'),softSpacing:mode.includes('firm')?1.05:.9,softCorrectionSpeed:mode.includes('firm')?8:3,deepOverlapBoost:mode.includes('boost')?1:0});
 const radii=group.map(vehicleClearance),contacted=new Set();let severe=0,overlaps=0,slow=0,samples=0,pairSamples=0,turnPositions;
 const times=[];
 for(let step=0;step<1200;step++){
  if(step===300){p.yaw=Math.PI/2;p.velocity=3;turnPositions=group.map(e=>e.x)}
  p.x+=Math.sin(p.yaw)*p.velocity/60;
  const start=performance.now(),q=nav.update(group,p,step/60,1/60);
  if(step>=60)times.push(performance.now()-start);
  assert.ok(q.planned<=8);
  for(let i=0;i<group.length;i++){
   const e=group[i],d=Math.hypot(e.x-p.x,e.z-p.z);
   assert.ok(road.contains(e,radii[i])&&Number.isFinite(e.velocity));
   if(d<3)contacted.add(e);
   if(step>=600&&d>8){samples++;slow+=Number(e.velocity<1)}
   if(step%6===0)for(let j=i+1;j<group.length;j++){
    const other=group[j],distance=Math.hypot(e.x-other.x,e.z-other.z),sum=radii[i]+radii[j];
    overlaps+=Number(distance<sum);severe+=Number(distance<sum*.5);
   }
  }
  if(step%6===0)pairSamples++;
 }
 const stats=nav.stats();if(mode!=='predictive')assert.equal(stats.trafficDecisions,0);
 softRuns.push({mode,contacts:contacted.size,advanced:group.filter((e,i)=>e.x-turnPositions[i]>12).length,meanOverlaps:overlaps/pairSamples,meanSevereOverlaps:severe/pairSamples,slowFraction:slow/Math.max(1,samples),meanMs:times.reduce((a,b)=>a+b,0)/times.length,failed:stats.failed});
}
console.log('Soft separation policy comparison '+JSON.stringify(softRuns));

// Distant separation culling must not change the near population or road containment.
const cullRuns=[];
for(const distantSeparation of [false,true]){
 const p={x:10,z:0,velocity:0,yaw:Math.PI/2};
 const group=Array.from({length:64},(_,i)=>({x:15+Math.floor(i/8)*25,z:(i%8-3.5)*2,kind:'car',size:.72,speed:5,hp:10,mass:1,velocity:0,yaw:-Math.PI/2,trafficId:i}));
 const nav=createNavigationScheduler(road,{trafficEnabled:true,trafficPolicy:'soft',softSpacing:1.05,softCorrectionSpeed:8,simulationLOD:true,distantSeparation,simpleMovement:true});
 let separationSamples=0,contacts=0,culledSteps=0;
 for(let step=0;step<720;step++){
  p.x+=step<360?2/60:-2/60;
  const q=nav.update(group,p,step/60,1/60),population=q.traffic.separationPopulation??group.length;
  separationSamples+=population;culledSteps+=Number(population<group.length);
  assert.ok(population>=q.lodCounts[0]+q.lodCounts[1]+q.lodCounts[2]);
  for(const e of group){assert.ok(road.contains(e,vehicleClearance(e))&&Number.isFinite(e.velocity));contacts+=Number(Math.hypot(e.x-p.x,e.z-p.z)<3)}
 }
 if(distantSeparation)assert.ok(culledSteps>0&&separationSamples<64*720);
 else assert.equal(separationSamples,64*720);
 cullRuns.push({distantSeparation,separationSamples,culledSteps,contacts,failed:nav.stats().failed});
}
console.log('Distant soft separation comparison '+JSON.stringify(cullRuns));

// L11.2: compare batched separation without changing movement cadence.
// Sample every frame so low-frequency corrections cannot hide between samples.
const separationCadence=[];
for(const hz of [60,30,20]){
 const p={x:90,z:0,velocity:8,yaw:-Math.PI/2};
 const group=Array.from({length:64},(_,i)=>({x:55+(i%8)*1.7,z:(Math.floor(i/8)-3.5)*1.8,kind:i%4===0?'bike':'car',size:.72,speed:i%4===0?9:5,hp:10,mass:1,velocity:0,yaw:Math.PI/2,trafficId:i}));
 const nav=createNavigationScheduler(road,{trafficEnabled:true,trafficPolicy:'soft',simpleMovement:true,softSpacing:1.05,softCorrectionSpeed:8,deepOverlapBoost:1,separationInterval:hz===60?0:1/hz,profile:true});
 const radii=group.map(vehicleClearance),contacts=new Set(),times=[];
 let overlap=0,severe=0,slow=0,eligible=0,turnPositions,peakSevere=0;
 for(let step=0;step<1200;step++){
  if(step===300){p.yaw=Math.PI/2;p.velocity=3;turnPositions=group.map(e=>e.x)}
  p.x+=Math.sin(p.yaw)*p.velocity/60;
  const start=performance.now(),q=nav.update(group,p,step/60,1/60);
  if(step>=60)times.push(performance.now()-start);
  assert.ok(q.planned<=8);
  let frameSevere=0;
  for(let i=0;i<group.length;i++){
   const e=group[i],d=Math.hypot(e.x-p.x,e.z-p.z);
   assert.ok(road.contains(e,radii[i])&&Number.isFinite(e.velocity));
   if(d<3)contacts.add(e);
   if(step>=600&&d>8){eligible++;slow+=Number(e.velocity<1)}
   for(let j=i+1;j<group.length;j++){
    const distance=Math.hypot(e.x-group[j].x,e.z-group[j].z),sum=radii[i]+radii[j];
    overlap+=Number(distance<sum);frameSevere+=Number(distance<sum*.5);
   }
  }
  severe+=frameSevere;peakSevere=Math.max(peakSevere,frameSevere);
 }
 const stats=nav.stats();assert.equal(stats.separationPasses,1200*hz/60);
 assert.equal(stats.separationPasses+stats.separationSkipped,1200);
 assert.equal(stats.failed,0);
 separationCadence.push({hz,passes:stats.separationPasses,skipped:stats.separationSkipped,contacts:contacts.size,advanced:group.filter((e,i)=>e.x-turnPositions[i]>12).length,meanOverlap:overlap/1200,meanSevere:severe/1200,peakSevere,slowFraction:slow/Math.max(1,eligible),meanMs:times.reduce((a,b)=>a+b,0)/times.length,separationMeanMs:nav.profile().meanMs.separation});
 nav.reset();assert.equal(nav.stats().separationPasses,0);assert.equal(nav.stats().separationSkipped,0);
}
console.log('L11 separation cadence comparison '+JSON.stringify(separationCadence));
