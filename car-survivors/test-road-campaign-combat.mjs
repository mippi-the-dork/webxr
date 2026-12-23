import assert from 'node:assert/strict';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const defaultCampaign=create(123,null,{},rulesFor('gridlock'));assert.ok(defaultCampaign.roadSession);assert.equal(defaultCampaign.roadSession.road.id,'gridlock');
const dead=create(123,null,{},rulesFor('dead-end'),{authoredRoad:true,manualEncounters:true});assert.ok(dead.roadSession);
for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true}),session=s.roadSession;assert.ok(session);
 assert.equal(s.props.length,0);assert.equal(s.roadObstacles.length,0);
 s.started=true;s.invuln=100;s.weapons=[];s.ranks={};
 for(const kind of ['car','truck','interceptor','boss']){
  const d=enemyTypes[kind],e={kind,size:d.size*VEHICLE_SCALE,hp:d.hp,maxHP:d.hp,crate:!!d.crate,xp:d.xp,speed:d.speed,velocity:0,yaw:0,kx:6,kz:4};
  const pos=session.spawn(e,s.enemies);assert.ok(pos);Object.assign(e,pos);s.enemies.push(e);
 }
 for(let i=0;i<240;i++){
  step(s,{x:Math.cos(i/60),y:Math.sin(i/60),boost:false},1/60);
  assert.ok(session.road.contains(s.p,vehicleClearance(s.p)));
  for(const e of s.enemies)assert.ok(session.road.contains(e,vehicleClearance(e)));
 }
 assert.ok(s.time>3.9);assert.equal(s.enemies.length,4);assert.ok(session.stats().fieldCount>0);
 const boss=s.enemies.find(e=>e.kind==='boss');boss.hp=0;
 step(s,{x:1,y:0,boost:false},1/60);
 assert.equal(s.enemies.length,3);assert.equal(s.kills,1);assert.equal(s.crates.length,1);
}
console.log('FF15.2 opt-in authored combat movement passed');

import {choose} from './upgrades.mjs';
import {dismissReward} from './rewards.mjs';
import {freshProfile,settle,saveProfile,loadProfile} from './profile.mjs';
import {dropXP} from './xp.mjs';
// A controlled reward-to-persistence sequence through the actual campaign step.
for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true});
 const input={x:0,y:0,boost:false},dt=1/60;
 s.started=true;s.invuln=100;
 dropXP(s,s.p.x,s.p.z,5);step(s,input,dt);
 assert.equal(s.metrics.rawDropped,5);assert.equal(s.metrics.rawCollected,5);
 assert.equal(s.drops.length,0);assert.equal(s.level,2);assert.ok(s.pending.includes('gun'));
 const frozen=s.time;step(s,input,dt);assert.equal(s.time,frozen);
 assert.ok(choose(s,'gun'));assert.equal(s.ranks.gun,2);assert.equal(s.pending.length,0);
 // Set the recipe prerequisites explicitly rather than simulate hundreds of random upgrades.
 s.weapons[0].rank=8;s.ranks['weapon-machine-gun']=8;s.ranks['equipment-velocity-kit']=5;s.time=301;
 const d=enemyTypes.boss;
 s.enemies.push({kind:'boss',x:s.p.x,z:s.p.z,size:d.size*VEHICLE_SCALE,hp:0,maxHP:d.hp,crate:true,xp:1,speed:d.speed,velocity:0,yaw:0});
 step(s,input,dt);
 assert.equal(s.kills,1);assert.equal(s.enemies.length,0);assert.equal(s.crates.length,0);
 assert.equal(s.metrics.rawDropped,6);assert.equal(s.metrics.rawCollected,6);
 assert.ok(s.reward?.advanced);assert.equal(s.weapons[0].id,'bulletstorm');assert.equal(s.ranks.velocity,undefined);
 const rewardTime=s.time;step(s,input,dt);assert.equal(s.time,rewardTime);assert.ok(dismissReward(s));
 s.time=s.rules.duration-dt/2;step(s,input,dt);assert.ok(s.victory,stage+' victory');
 const p=freshProfile();p.scrap=100;p.stage=stage;
 const earned=settle(p,s);assert.ok(earned>0);assert.equal(p.scrap,100+earned);
 assert.equal(p.runs,1);assert.equal(p.wins,1);assert.equal(p.kills,1);assert.equal(p.stageRecords[stage].wins,1);
 assert.ok(p.advanced.includes('bulletstorm'));assert.ok(p.discovered.includes('bulletstorm'));
 assert.equal(p.achievements.maxLevel,2);assert.equal(p.history[0].stage,stage);
 assert.equal(settle(p,s),0);assert.equal(p.scrap,100+earned);assert.equal(p.runs,1);
 const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null};
 assert.ok(saveProfile(storage,p));const loaded=loadProfile(storage);
 for(const key of ['scrap','runs','wins','kills','stage','stageRecords','vehicleRecords','achievements','history','advanced','discovered','unlocked','weaponUnlocks','challenges'])assert.deepEqual(loaded[key],p[key],stage+' persisted '+key);
}
console.log('FF15.7d all-map XP, upgrade, evolution, victory and profile settlement passed');

import {directionToFrame} from './vehicle-drive.mjs';
import {FUEL_CAP,FUEL_VISUAL_CAP,fuelFootprints} from './fuel-trail.mjs';
import {SENTRY_CAP} from './new-combat.mjs';
import {XP_CAP} from './xp.mjs';
import {refresh} from './stats.mjs';
import {allWeapons} from './weapon-data.mjs';
// Integrated campaign coverage is small enough to retain in the normal CI suite.
{
 const rows=[];
 for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
  const s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true,environment:true}),session=s.roadSession,p=s.p;
  s.started=true;s.invuln=100;s.time=s.rules.duration*.8;s.level=40;
  s.weapons=['gun','fuel','sentry','mortar','oil-slick','shield'].map(id=>({id,rank:5,cooldown:0}));s.ranks=Object.fromEntries(s.weapons.map(w=>[w.id,w.rank]));for(const w of s.weapons)assert.ok(allWeapons.some(d=>d.id===w.id),stage+' invalid benchmark weapon '+w.id);refresh(s);
  const nodes=session.road.map.graph.nodes,kinds=['car','bike','truck','interceptor'];
  for(let i=0;i<200;i++){
   const kind=kinds[i%kinds.length],d=enemyTypes[kind],size=d.size*VEHICLE_SCALE,margin=vehicleClearance({kind,size});
   const n=nodes[(i*7+Math.floor(nodes.length/3))%nodes.length],q=session.road.contains(n,margin)?n:nodes.find(n=>session.road.contains(n,margin));
   assert.ok(q,stage+' stress fixture');
   s.enemies.push({kind,x:q.x,z:q.z,size,hp:1000,maxHP:1000,crate:false,xp:d.xp,speed:d.speed,contact:d.contact,velocity:0,yaw:0,trafficId:i+1});
  }
  const times=[],dt=1/60,forward=directionToFrame(Math.sin(p.yaw),Math.cos(p.yaw),session.camera.angle);
  let peakFuel=0,peakSentries=0,peakDrops=0,peakZones=0,travel=0;
  for(let i=0;i<360;i++){
   const a=Math.floor(i/90)*Math.PI/2,x=p.x,z=p.z;
   while(s.pending.length)assert.ok(choose(s,s.pending[0]));
   if(s.reward)assert.ok(dismissReward(s));
   const t=performance.now();step(s,{x:forward.x*Math.cos(a)-forward.y*Math.sin(a),y:forward.y*Math.cos(a)+forward.x*Math.sin(a),boost:i%120<60},dt);const ms=performance.now()-t;
   if(i>=60)times.push(ms);
   travel+=Math.hypot(p.x-x,p.z-z);
   assert.ok(session.road.contains(p,vehicleClearance(p)),stage+' player containment');
   assert.ok(s.enemies.length<=200&&s.enemies.every(e=>Number.isFinite(e.hp)&&Number.isFinite(e.x)&&Number.isFinite(e.z)),stage+' finite population');
   peakFuel=Math.max(peakFuel,s.fuelTrails?.length||0);peakSentries=Math.max(peakSentries,s.sentries?.length||0);peakDrops=Math.max(peakDrops,s.drops.length);peakZones=Math.max(peakZones,s.zones.length);
   assert.ok(peakFuel<=FUEL_CAP&&peakSentries<=SENTRY_CAP&&peakDrops<=XP_CAP&&peakZones<=150,stage+' effect budgets');
  }
  assert.ok(travel>1&&s.time>s.rules.duration*.8+5,stage+' sustained simulation');
  assert.ok(peakFuel>0&&peakSentries>0&&peakZones>0,stage+' active weapon workload');
  assert.ok(fuelFootprints(s).length<=FUEL_VISUAL_CAP);
  times.sort((a,b)=>a-b);rows.push({stage,initialEnemies:200,remainingEnemies:s.enemies.length,timedSteps:times.length,meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3),peakFuel,peakSentries,peakDrops,peakZones,travel:+travel.toFixed(2)});
 }
 console.log('FF15.7e integrated campaign stress '+JSON.stringify(rows));
}

import {createRoadSpawnCandidates} from './road-spawn.mjs';
import {PYRO_CAP} from './pyro.mjs';
import {COMBAT_FX_CAP} from './combat-vfx.mjs';
// A sustained combat workload in the actual campaign simulation, with controlled replenishment.
{
 const rows=[];
 for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
  const s=create(913,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true,environment:true}),session=s.roadSession,p=s.p;
  s.started=true;s.invuln=1000;s.time=s.rules.duration*.5;s.level=20;
  s.weapons=['gun','fuel','sentry','mortar','oil-slick','shield'].map(id=>({id,rank:5,cooldown:0}));s.ranks=Object.fromEntries(s.weapons.map(w=>[w.id,w.rank]));refresh(s);
  const points=createRoadSpawnCandidates(session.road),kinds=['car','bike','truck','interceptor'];
  let serial=0,spawned=0;
  function add(kind,hpOverride){
   const d=enemyTypes[kind],size=d.size*VEHICLE_SCALE,margin=vehicleClearance({kind,size});
   const offset=(serial*37)%points.length;
   let q;for(let j=0;j<points.length;j++){const n=points[(offset+j)%points.length];if(Math.hypot(n.x-p.x,n.z-p.z)>18&&session.road.contains(n,margin)&&s.enemies.every(e=>Math.hypot(e.x-n.x,e.z-n.z)>margin+vehicleClearance(e))){q=n;break}}
   if(!q)return null;
   const hp=hpOverride??d.hp,e={...q,kind,size,hp,maxHP:hp,crate:!!d.crate,xp:d.xp,speed:d.speed,contact:d.contact,velocity:0,yaw:0,trafficId:++serial};s.enemies.push(e);spawned++;return e;
  }
  const boss=add('boss',1e8);assert.ok(boss,stage+' persistent boss fixture');
  const far=session.road.map.graph.nodes.filter(n=>session.road.contains(n,vehicleClearance(boss))&&session.isDistant({...boss,x:n.x,z:n.z})).sort((a,b)=>Math.hypot(b.x-p.x,b.z-p.z)-Math.hypot(a.x-p.x,a.z-p.z))[0];
  assert.ok(far,stage+' distant persistent boss fixture');Object.assign(boss,{x:far.x,z:far.z});const bossIdentity=boss.trafficId,bossXP=boss.xp,bossCrate=boss.crate;
  for(let i=0;i<99;i++)assert.ok(add(kinds[i%4]),stage+' initial population');
  const dt=1/60,steps=1800,forward=directionToFrame(Math.sin(p.yaw),Math.cos(p.yaw),session.camera.angle),start=s.time;
  const peak={enemies:0,shots:0,xp:0,fuel:0,sentries:0,pyro:0,combat:0,zones:0},windows=[];let times=[],travel=0,upgrades=0,rewards=0,relocations=0;
  for(let i=0;i<steps;i++){
   while(s.pending.length){assert.ok(choose(s,s.pending[0]));upgrades++}if(s.reward){assert.ok(dismissReward(s));rewards++}
   if(i%60===0){for(let j=0;j<20&&s.enemies.length<100;j++)if(!add(kinds[serial%4]))break}
   const a=Math.floor(i/180)*Math.PI/2,x=p.x,z=p.z,old=boss.recycledAt;
   const t=performance.now();step(s,{x:forward.x*Math.cos(a)-forward.y*Math.sin(a),y:forward.y*Math.cos(a)+forward.x*Math.sin(a),boost:i%180<90},dt);times.push(performance.now()-t);
   travel+=Math.hypot(p.x-x,p.z-z);if(boss.recycledAt!==old)relocations++;
   assert.ok(s.enemies.includes(boss),stage+' boss persistence');assert.equal(boss.trafficId,bossIdentity);assert.equal(boss.xp,bossXP);assert.equal(boss.crate,bossCrate);
   assert.ok(session.road.contains(p,vehicleClearance(p)),stage+' containment');
   assert.ok(s.enemies.length<=100&&s.enemies.every(e=>Number.isFinite(e.hp)&&Number.isFinite(e.x)&&Number.isFinite(e.z)),stage+' finite population');
   const counts={enemies:s.enemies.length,shots:s.shots.length,xp:s.drops.length,fuel:s.fuelTrails?.length||0,sentries:s.sentries?.length||0,pyro:s.pyro?.length||0,combat:s.combatFX?.length||0,zones:s.zones.length};
   for(const k of Object.keys(peak))peak[k]=Math.max(peak[k],counts[k]);
   assert.ok(counts.xp<=XP_CAP&&counts.fuel<=FUEL_CAP&&counts.sentries<=SENTRY_CAP&&counts.pyro<=PYRO_CAP&&counts.combat<=COMBAT_FX_CAP&&counts.zones<=150,stage+' effect budgets');
   assert.equal(s.metrics.rawDropped,s.metrics.rawCollected+s.drops.reduce((n,d)=>n+d.value,0),stage+' sustained XP conservation');
   assert.equal(spawned,s.kills+s.enemies.length,stage+' sustained population conservation');
   if((i+1)%600===0){times.sort((a,b)=>a-b);windows.push({endSeconds:(i+1)/60,meanMs:+(times.reduce((n,v)=>n+v,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3)});times=[]}
  }
  assert.ok(s.time>start+29*s.rules.clock&&travel>10,stage+' sustained progression');
  assert.ok(relocations>0,stage+' boss relocation through actual campaign step');
  assert.ok(s.kills>0&&s.metrics.rawDropped>0&&peak.fuel>0&&peak.sentries>0,stage+' actual combat');
  rows.push({stage,steps,spawned,kills:s.kills,rawDropped:s.metrics.rawDropped,rawCollected:s.metrics.rawCollected,groundXP:s.drops.reduce((n,d)=>n+d.value,0),remainingEnemies:s.enemies.length,upgrades,rewards,bossRelocations:relocations,travel:+travel.toFixed(2),peak,windows});
 }
 console.log('FF15.7t sustained campaign combat '+JSON.stringify(rows));
}

import {modes} from './stages.mjs';
for(const mode of modes){
 const rules=rulesFor('dead-end',mode.id),s=create(123,null,{},rules,{authoredRoad:true}),session=s.roadSession;
 assert.ok(session);assert.deepEqual(s.rules,rules);
 s.invuln=100;s.started=true;
 const forward=directionToFrame(Math.sin(s.p.yaw),Math.cos(s.p.yaw),session.camera.angle);
 for(let i=0;i<180;i++){while(s.pending.length)assert.ok(choose(s,s.pending[0]));if(s.reward)assert.ok(dismissReward(s));step(s,{...forward,boost:false},1/60);assert.ok(session.road.contains(s.p,vehicleClearance(s.p)))}
 assert.ok(Math.abs(s.time-3*rules.clock)<1e-6,mode.id+' clock');assert.ok(s.enemies.length>0,mode.id+' director');
 if(mode.id==='solo')assert.equal(s.rules.slots,1);
 s.time=rules.duration-1/120;step(s,{...forward,boost:false},1/60);assert.equal(s.victory,!rules.endless,mode.id+' duration');
 console.log('FF15.8c Dead End Drive mode '+JSON.stringify({mode:mode.id,clock:rules.clock,speed:rules.speed,enemies:s.enemies.length,victory:s.victory}));
}

import {createTitleRoute} from './road-title-route.mjs';
import {roadCameraIntent} from './road-camera.mjs';
import {persistentRoadEnemy} from './road-spawn.mjs';
import {createSimulationProfiler,DIRECTOR_PHASES} from './simulation-profiler.mjs';
// Exercise the real director during a late-game wave, with an established build.
// No manual replenishment, enemy health override or time jumps during measurement.
{
 const rows=[];
 for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
  const s=create(913,null,{},rulesFor(stage),{navigationProfile:process.env.WRECKONING_SIM_PROFILE==='1',populationProfile:process.env.WRECKONING_SIM_PROFILE==='1'}),session=s.roadSession,p=s.p;
  s.started=true;s.invuln=1000;s.time=s.rules.duration-40;s.level=40;
  s.weapons=['gun','fuel','sentry','mortar','oil-slick','shield'].map(id=>({id,rank:5,cooldown:0}));s.ranks=Object.fromEntries(s.weapons.map(w=>[w.id,w.rank]));refresh(s);
  const route=createTitleRoute(session.road);let progress=0,best=Infinity;
  for(let i=0;i<route.length;i+=4){const q=route.pose(i),d=Math.hypot(q.x-p.x,q.z-p.z);if(d<best){best=d;progress=i}}
  const profile=process.env.WRECKONING_SIM_PROFILE==='1'?createSimulationProfiler():null;
  const directorProfile=profile?createSimulationProfiler({phases:DIRECTOR_PHASES}):null;
  const steps=1800,dt=1/60,start=s.time,times=[],windows=[],persistent=new Set();let peak=0,travel=0,upgrades=0,rewards=0,peakOrdinary=0;
  for(let i=0;i<steps;i++){
   while(s.pending.length){assert.ok(choose(s,s.pending[0]));upgrades++}
   if(s.reward){assert.ok(dismissReward(s));rewards++}
   let target=route.pose(progress+8);if(Math.hypot(target.x-p.x,target.z-p.z)<5){progress+=8;target=route.pose(progress+8)}
   const input={...roadCameraIntent(session.camera,p,target),boost:i%180<60},x=p.x,z=p.z,t=performance.now();
   step(s,input,dt,profile,directorProfile);times.push(performance.now()-t);travel+=Math.hypot(p.x-x,p.z-z);
   assert.ok(session.road.contains(p,vehicleClearance(p)),stage+' director player containment');
   assert.ok(s.enemies.length<=362,stage+' director population cap');
   const ordinary=s.enemies.filter(e=>!persistentRoadEnemy(e)).length;assert.ok(ordinary<=350,stage+' ordinary cap');peakOrdinary=Math.max(peakOrdinary,ordinary);peak=Math.max(peak,s.enemies.length);
   for(const e of persistent)if(e.hp>0)assert.ok(s.enemies.includes(e),stage+' live persistent enemy retained');
   for(const e of s.enemies){assert.ok(session.road.contains(e,vehicleClearance(e)),stage+' director enemy containment');assert.ok(Number.isFinite(e.hp)&&Number.isFinite(e.velocity));if(persistentRoadEnemy(e))persistent.add(e)}
   assert.equal(new Set(s.enemies.map(e=>e.trafficId)).size,s.enemies.length,stage+' unique director identity');
   assert.equal(s.metrics.rawDropped,s.metrics.rawCollected+s.drops.reduce((n,d)=>n+d.value,0),stage+' director XP conservation');
   assert.equal(s.nextTrafficId||0,s.kills+s.enemies.length+(s.retired||0),stage+' director population ledger');
   assert.ok(s.drops.length<=XP_CAP&&(s.fuelTrails?.length||0)<=FUEL_CAP&&(s.sentries?.length||0)<=SENTRY_CAP&&(s.pyro?.length||0)<=PYRO_CAP&&(s.combatFX?.length||0)<=COMBAT_FX_CAP&&s.zones.length<=150);
   if((i+1)%600===0){times.sort((a,b)=>a-b);windows.push({endSeconds:(i+1)/60,meanMs:+(times.reduce((n,v)=>n+v,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3)});times.length=0}
  }
  assert.ok(s.time>start+29&&travel>10,stage+' director workload advances');
  assert.ok((s.nextTrafficId||0)>0&&persistent.size>0&&peak>0,stage+' director and scheduled encounters active');
  rows.push({stage,steps,spawned:s.nextTrafficId,kills:s.kills,retired:s.retired||0,remaining:s.enemies.length,persistent:persistent.size,peak,peakOrdinary,rawDropped:s.metrics.rawDropped,rawCollected:s.metrics.rawCollected,groundXP:s.drops.reduce((n,d)=>n+d.value,0),upgrades,rewards,travel:+travel.toFixed(2),windows,...(profile?{profile:profile.summary(),navigationProfile:session.navigationProfile(),directorProfile:directorProfile.summary(),spawnProfile:session.spawnProfile(),relocationProfile:session.relocationProfile()}:{})});
 }
 console.log('FF15.8h.4 late-wave director combat '+JSON.stringify(rows));
}



