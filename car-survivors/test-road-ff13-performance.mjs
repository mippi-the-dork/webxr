import {withSolidRoadObstacles,connectedObstacleRoad} from './road-solid-obstacles.mjs';
import {makeAuthoredEnvironment} from './road-environment.mjs';
import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {roadSpawnView,roadSpawnPosition,createRoadSpawnCandidates,recycleRoadEnemies,roadSpawnVisible,sandboxRecycleEligible,persistentRoadEnemy} from './road-spawn.mjs';
import {createRoadCamera,updateRoadCamera} from './road-camera.mjs';
import {vehicleClearance,driveOnRoad} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {traits} from './traits.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {createSandboxFlowNavigation} from './road-flow-sandbox.mjs';
import {smoothEnemyVisualYaw,smoothFlowVisualYaw} from './road-visual-yaw.mjs';
import {cameraDistance} from './engine-state.mjs';
const ids=process.env.WRECKONING_FF13_MAP?[process.env.WRECKONING_FF13_MAP]:['training','final'],counts=process.env.WRECKONING_FF13_COUNT?[Number(process.env.WRECKONING_FF13_COUNT)]:[200,362],kinds=Object.keys(enemyTypes),results=[];
const endurance=process.env.WRECKONING_FF13_ENDURANCE==='1';
const obstacleComparison=process.env.WRECKONING_FF15_OBSTACLES==='1';
const cameraMode=process.env.WRECKONING_FF14_CAMERA||'2d';
const cornerHold=endurance&&process.env.WRECKONING_FF14_CORNER==='1';
assert.ok(['2d','3d'].includes(cameraMode));
const profiling=process.env.WRECKONING_FF13_PROFILE==='1';
const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length);
const quantile=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]??0;
function run(id,count,mode){
 const gameplay=true,optimized=mode==='optimized',flow=mode.startsWith('flow');
 const base=roadRuntimeCache.get(id),nodes=base.map.graph.nodes,n=nodes[0];
 const layout=mode==='flow-obstacles'?makeAuthoredEnvironment(base,n,{solids:true}):null;
 const road=layout?withSolidRoadObstacles(base,layout.obstacles):base;
 if(layout){assert.ok(road.solidObstacles?.length>0,'No solid obstacles placed');assert.ok(connectedObstacleRoad(road,n),'Obstacle layout disconnected')}
 const points=createRoadSpawnCandidates(road);
 const player={x:n.x,z:n.z,velocity:0,yaw:0,size:.72,chassisId:'outlaw'},cam=createRoadCamera(player);
 const setupStart=performance.now();
 const nav=flow?createSandboxFlowNavigation(road,Object.entries(enemyTypes).map(([kind,d])=>({kind,size:d.size*VEHICLE_SCALE})),{viewFor:()=>roadSpawnView(cam,1280,720,cameraMode),densityStrength:mode==='flow'? .25:0,separationHz:30,profile:profiling,clearanceShortcut:mode!=='flow-baseline',adaptiveTraffic:mode!=='flow-fixed-traffic'}):createNavigationScheduler(road,{trafficEnabled:true,branchApproaches:true,profile:profiling,simulationLOD:optimized,simpleMovement:optimized,trafficPolicy:optimized?'soft':'predictive',softSpacing:1.05,softCorrectionSpeed:8,deepOverlapBoost:optimized?1:0,distantSeparation:optimized});
 const setupMs=performance.now()-setupStart;
 let seed=184273;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const enemies=[],margins=[],navTimes=[],populationTimes=[],totalTimes=[],population=[],lod=[0,0,0,0];
 let persistentRecycled=0,recycleAttempts=0,recycleDeferred=0,maxPendingTicks=0,pendingTicks=0,maxWaitingTicks=0,waitingTicks=0,peakActiveCells=0,peakFieldAge=0,lastPublished=0,lastBuildCount=0;const recycledKinds=new Set(),identities=new Map();
 let recycled=0,spawnMisses=0,recycleMisses=0,near=0,slow=0,eligible=0,overlap=0,severe=0,pairFrames=0,travel=0,peakQueue=0,peakPopulation=0,populationUpdates=0;
 let direct=0,local=0,graph=0,waiting=0,intercept=0,buildSliceMs=0,densityMs=0,separationMs=0;
 let visibleOverlap=0,visibleSevere=0,offscreenSevere=0,visibleSamples=0,farSamples=0,farStalled=0,largeFarSamples=0,largeFarStalled=0;const progress=new Map();
 const contacts=new Set(),make=i=>{const kind=kinds[i%kinds.length],d=enemyTypes[kind];return {kind,size:d.size*VEHICLE_SCALE,hp:d.hp,crate:!!d.crate,speed:d.speed,mass:traits(null,kind).mass,velocity:0,yaw:0,trafficId:i}};
 function fill(limit,v){
  const occupied=enemies.map((e,i)=>({x:e.x,z:e.z,margin:margins[i]}));
  for(let i=0;i<limit&&enemies.length<count;i++){
   const e=make(enemies.length),margin=vehicleClearance(e),p=roadSpawnPosition(road,points,v,player,margin,{occupied,random});
   if(!p){spawnMisses++;break}
   assert.ok(road.contains(p,margin)&&!roadSpawnVisible(v,p,margin,48));
   Object.assign(e,p);e.yaw=Math.atan2(player.x-e.x,player.z-e.z);enemies.push(e);identities.set(e,{hp:e.hp,kind:e.kind,crate:e.crate,trafficId:e.trafficId});margins.push(margin);occupied.push({...p,margin});
  }
 }
 if(gameplay)fill(8,roadSpawnView(cam,1280,720,cameraMode));
 else for(let i=0;i<count;i++){
  const e=make(i),margin=vehicleClearance(e),candidates=nodes.filter(n=>road.contains(n,margin)&&Math.hypot(n.x-player.x,n.z-player.z)>18);
  assert.ok(candidates.length);const n=candidates[(i*7+Math.floor(i/candidates.length))%candidates.length];enemies.push({...e,x:n.x,z:n.z});margins.push(margin);
 }
 // Gameplay needs at least 22.25 seconds to deploy 362 enemies at the actual
 // sandbox rate. Allow 30 seconds of ramp-up, then measure 10 seconds.
 const warmup=gameplay?1800:60,measuredSteps=endurance?3600:600,steps=warmup+measuredSteps;
 const windows=[],spikes=[];let windowStart=0,maxRecords=0,maxFields=0,profileStart=null,previousProfile=null,visualMs=0;
 for(let i=0;i<steps;i++){
  const a=Math.floor(i/180)*Math.PI/2+.25,x=player.x,z=player.z;
  const hold=cornerHold&&i>=warmup&&Math.floor((i-warmup)/600)%2===1;
  driveOnRoad(player,hold?{x:0,y:0}:{x:Math.cos(a),y:Math.sin(a)},1/60,12,road);
  assert.ok(road.contains(player,vehicleClearance(player)),id+' player containment '+i);
  travel+=Math.hypot(player.x-x,player.z-z);
  updateRoadCamera(cam,player,1/60,{distance:cameraDistance(player.velocity)});
  const start=performance.now();let popMs=0;
  if(gameplay&&i%15===0){
   const v=roadSpawnView(cam,1280,720,cameraMode);
   const q=recycleRoadEnemies(road,points,v,player,enemies,i/60,{random,marginFor:vehicleClearance,budget:4,eligible:sandboxRecycleEligible,onRecycle:e=>{nav.forget(e);e.visualYaw=e.yaw;recycledKinds.add(e.kind);persistentRecycled+=Number(persistentRoadEnemy(e));assert.deepEqual({hp:e.hp,kind:e.kind,crate:e.crate,trafficId:e.trafficId},identities.get(e));assert.ok(!roadSpawnVisible(v,e,vehicleClearance(e),48))}});
   recycled+=q.moved;recycleMisses+=q.unavailable;recycleAttempts+=q.attempted;recycleDeferred+=q.deferred;assert.ok(q.attempted<=8&&q.moved<=4);fill(4,v);popMs=performance.now()-start;
   if(i>=warmup){populationTimes.push(popMs);populationUpdates++}
  }
  if(profiling&&!flow&&i===warmup){profileStart=nav.profile().totalMs;previousProfile=profileStart}
  if(profiling&&flow&&i===warmup)profileStart=nav.profile().pursuit.totalMs;
  const t=performance.now(),q=nav.update(enemies,player,i/60,1/60,{role:e=>e.kind==='interceptor'?'interception':'pursuit'});
  const visualStart=profiling?performance.now():0;
  if(flow)for(const e of enemies)e.visualYaw=smoothFlowVisualYaw(e.visualYaw,e.yaw,1/60,e.velocity);
  if(optimized)for(const e of enemies)e.visualYaw=['car','bike','truck'].includes(e.kind)?smoothEnemyVisualYaw(e.visualYaw,e.yaw,1/60):e.yaw;
  const elapsed=performance.now()-t;
  if(profiling&&!flow&&i>=warmup){
   visualMs+=performance.now()-visualStart;
   const current=nav.profile().totalMs;
   if(spikes.length<10||elapsed+popMs>spikes.at(-1).ms){
    spikes.push({step:i,ms:elapsed+popMs,populationMs:popMs,planned:q.planned,queued:q.queued,overlaps:q.traffic.overlaps,phases:Object.fromEntries(Object.keys(current).map(k=>[k,current[k]-previousProfile[k]]))});
    spikes.sort((a,b)=>b.ms-a.ms);if(spikes.length>10)spikes.pop();
   }
   previousProfile=current;
  }
  const state=nav.stats();assert.ok(q.planned<=(flow?16:8)&&enemies.length<=count);if(flow)assert.ok(state.work<=1024&&state.fieldCount<=3&&state.interceptFieldCount<=3);else assert.ok(state.fields<=8&&state.records===enemies.length);
  if(flow){peakActiveCells=Math.max(peakActiveCells,state.activeCells||0);if(state.builds!==lastBuildCount){lastBuildCount=state.builds;lastPublished=i}if(state.builds>0)peakFieldAge=Math.max(peakFieldAge,i-lastPublished);pendingTicks=state.pending?pendingTicks+1:0;maxPendingTicks=Math.max(maxPendingTicks,pendingTicks);waitingTicks=q.waiting>0?waitingTicks+1:0;maxWaitingTicks=Math.max(maxWaitingTicks,waitingTicks)}
  maxRecords=Math.max(maxRecords,state.records??0);maxFields=Math.max(maxFields,flow?state.fieldCount+state.interceptFieldCount:state.fields);
  peakPopulation=Math.max(peakPopulation,enemies.length);
  for(let j=0;j<enemies.length;j++){const e=enemies[j];assert.ok(road.contains(e,margins[j])&&Number.isFinite(e.velocity)&&Number.isFinite(e.yaw)&&(!(optimized||flow)||Number.isFinite(e.visualYaw)),id+'/'+j+'/'+i)}
  if(i<warmup)continue;
  navTimes.push(elapsed);totalTimes.push(elapsed+popMs);population.push(enemies.length);
  if(totalTimes.length%600===0){const window=totalTimes.slice(windowStart);windows.push({endSeconds:totalTimes.length/60,meanMs:mean(window),p95Ms:quantile(window,.95),maxMs:Math.max(...window),meanPopulation:mean(population.slice(windowStart))});windowStart=totalTimes.length}
  peakQueue=Math.max(peakQueue,q.queued);
  if(flow){direct+=q.direct;local+=q.local;graph+=q.fallback;waiting+=q.waiting;intercept+=q.intercept;buildSliceMs+=state.sliceMs;separationMs+=state.separationMs;if(state.pending&&state.work>=0)densityMs=Math.max(densityMs,state.densityMs)}else for(let j=0;j<4;j++)lod[j]+=q.lodCounts[j];
  for(const e of enemies){const d=Math.hypot(e.x-player.x,e.z-player.z);if(d<3){contacts.add(e);near++}if(d>8){eligible++;slow+=Number(e.velocity<1)}}
  if(i%30===0){
   pairFrames++;
   const v=roadSpawnView(cam,1280,720,cameraMode),visible=enemies.map((e,j)=>roadSpawnVisible(v,e,margins[j],0));
   for(let j=0;j<enemies.length;j++){const e=enemies[j],old=progress.get(e);visibleSamples+=Number(visible[j]);
    if(!visible[j]&&Math.hypot(e.x-player.x,e.z-player.z)>55&&old&&!old.visible&&old.recycledAt===e.recycledAt){const stalled=Math.hypot(e.x-old.x,e.z-old.z)<.25;farSamples++;farStalled+=Number(stalled);if(margins[j]>=2){largeFarSamples++;largeFarStalled+=Number(stalled)}}
    progress.set(e,{x:e.x,z:e.z,visible:visible[j],recycledAt:e.recycledAt});
   }
   for(let j=0;j<enemies.length;j++)for(let k=j+1;k<enemies.length;k++){
    const e=enemies[j],f=enemies[k],d=Math.hypot(e.x-f.x,e.z-f.z),r=margins[j]+margins[k];overlap+=Number(d<r);severe+=Number(d<r*.5);if(visible[j]||visible[k]){visibleOverlap+=Number(d<r);visibleSevere+=Number(d<r*.5)}else offscreenSevere+=Number(d<r*.5);
   }
  }
 }
 assert.ok(travel>1&&enemies.length>0);assert.equal(navTimes.length,measuredSteps);
 if(endurance){assert.equal(enemies.length,count);assert.equal(identities.size,count);assert.ok(population.every(n=>n===count),'Population must remain at target throughout measurement');for(const e of enemies)assert.deepEqual({hp:e.hp,kind:e.kind,crate:e.crate,trafficId:e.trafficId},identities.get(e));}
 const stats=nav.stats();
 const phaseMeans=profiling?Object.fromEntries(Object.entries(flow?nav.profile().pursuit.totalMs:nav.profile().totalMs).map(([k,v])=>[k,(v-profileStart[k])/measuredSteps])):null;
 return {id,count,mode,cameraMode,cornerHold,setupMs,measuredSteps,solidCount:road.solidObstacles?.length||0,peakActiveCells,peakFieldAge,travel,persistentRecycled,recycledKinds:[...recycledKinds],recycleAttempts,recycleDeferred,maxPendingTicks,maxWaitingTicks,...(flow?{direct,local,graph,waiting,intercept,meanBuildSliceMs:buildSliceMs/measuredSteps,peakDensitySnapshotMs:densityMs,meanSeparationMs:separationMs/measuredSteps,builds:stats.builds,peakSliceMs:stats.peakSliceMs,certified:stats.certified,exactChecks:stats.exactChecks}:{}),...(profiling?{phaseMeans,visualMeanMs:visualMs/measuredSteps,spikes}:{}),maxRecords,maxFields,windows,meanPopulation:mean(population),finalPopulation:enemies.length,peakPopulation,meanMs:mean(navTimes),p95Ms:quantile(navTimes,.95),totalMeanMs:mean(totalTimes),totalP95Ms:quantile(totalTimes,.95),totalMaxMs:Math.max(...totalTimes),populationUpdateMeanMs:mean(populationTimes),populationUpdateMaxMs:Math.max(0,...populationTimes),populationUpdates,recycled,spawnMisses,recycleMisses,contacts:contacts.size,near,slowFraction:slow/Math.max(1,eligible),meanOverlap:overlap/pairFrames,meanSevere:severe/pairFrames,meanVisibleOverlap:visibleOverlap/pairFrames,meanVisibleSevere:visibleSevere/pairFrames,meanOffscreenSevere:offscreenSevere/pairFrames,meanVisiblePopulation:visibleSamples/pairFrames,farSamples,farStalled,largeFarSamples,largeFarStalled,lod,peakQueue,failed:stats.failed??null,plans:stats.plans};
}
// Identical player trajectory, deployment policy, random seed and role assignment.
const modes=obstacleComparison?['flow-unweighted','flow-obstacles']:endurance?['flow-unweighted']:process.env.WRECKONING_FF13_FINAL==='1'?['reference','optimized','flow-fixed-traffic','flow-unweighted']:process.env.WRECKONING_FF13_TRAFFIC==='1'?['flow-fixed-traffic','flow-unweighted']:process.env.WRECKONING_FF13_SHORTCUT==='1'?['flow-baseline','flow-unweighted']:process.env.WRECKONING_FF13_PROFILE==='1'?['flow-unweighted']:['reference','optimized','flow','flow-unweighted'];
for(const [index,id] of ids.entries())for(const count of counts){
 const order=(index+(count===362?1:0))%2?modes.slice().reverse():modes;
 for(const mode of order){const r=run(id,count,mode);results.push(r);console.log('FF13 comparative '+JSON.stringify(r))}
}
