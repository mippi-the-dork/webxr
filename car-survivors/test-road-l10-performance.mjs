import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {roadSpawnView,roadSpawnPosition,createRoadSpawnCandidates,recycleRoadEnemies,roadSpawnVisible} from './road-spawn.mjs';
import {createRoadCamera,updateRoadCamera} from './road-camera.mjs';
import {vehicleClearance,driveOnRoad} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {traits} from './traits.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
import {smoothEnemyVisualYaw} from './road-visual-yaw.mjs';
import {cameraDistance} from './engine-state.mjs';
const ids=process.env.WRECKONING_L10_MAP?[process.env.WRECKONING_L10_MAP]:['scrap-city','terminal','gridlock','training','final'],counts=process.env.WRECKONING_L10_COUNT?[Number(process.env.WRECKONING_L10_COUNT)]:[200,362],kinds=Object.keys(enemyTypes),results=[];
const endurance=process.env.WRECKONING_L10_ENDURANCE==='1';
const profiling=process.env.WRECKONING_L10_PROFILE==='1';
const mean=a=>a.reduce((s,v)=>s+v,0)/Math.max(1,a.length);
const quantile=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))]??0;
function run(id,count,gameplay,optimized){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,points=createRoadSpawnCandidates(road),n=nodes[0];
 const player={x:n.x,z:n.z,velocity:0,yaw:0,size:.72,chassisId:'outlaw'},cam=createRoadCamera(player);
 const nav=createNavigationScheduler(road,{trafficEnabled:true,branchApproaches:true,profile:profiling,simulationLOD:optimized,simpleMovement:optimized,trafficPolicy:optimized?'soft':'predictive',softSpacing:1.05,softCorrectionSpeed:8,deepOverlapBoost:optimized?1:0,distantSeparation:optimized});
 let seed=184273;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const enemies=[],margins=[],navTimes=[],populationTimes=[],totalTimes=[],population=[],lod=[0,0,0,0];
 let recycled=0,spawnMisses=0,recycleMisses=0,near=0,slow=0,eligible=0,overlap=0,severe=0,pairFrames=0,travel=0,peakQueue=0,peakPopulation=0,populationUpdates=0;
 const contacts=new Set(),make=i=>{const kind=kinds[i%kinds.length],d=enemyTypes[kind];return {kind,size:d.size*VEHICLE_SCALE,hp:d.hp,crate:!!d.crate,speed:d.speed,mass:traits(null,kind).mass,velocity:0,yaw:0,trafficId:i}};
 function fill(limit,v){
  const occupied=enemies.map((e,i)=>({x:e.x,z:e.z,margin:margins[i]}));
  for(let i=0;i<limit&&enemies.length<count;i++){
   const e=make(enemies.length),margin=vehicleClearance(e),p=roadSpawnPosition(road,points,v,player,margin,{occupied,random});
   if(!p){spawnMisses++;break}
   assert.ok(road.contains(p,margin)&&!roadSpawnVisible(v,p,margin,48));
   Object.assign(e,p);e.yaw=Math.atan2(player.x-e.x,player.z-e.z);enemies.push(e);margins.push(margin);occupied.push({...p,margin});
  }
 }
 if(gameplay)fill(8,roadSpawnView(cam,1280,720,'2d'));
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
  driveOnRoad(player,{x:Math.cos(a),y:Math.sin(a)},1/60,12,road);
  travel+=Math.hypot(player.x-x,player.z-z);
  updateRoadCamera(cam,player,1/60,{distance:cameraDistance(player.velocity)});
  const start=performance.now();let popMs=0;
  if(gameplay&&i%15===0){
   const v=roadSpawnView(cam,1280,720,'2d');
   const q=recycleRoadEnemies(road,points,v,player,enemies,i/60,{random,marginFor:vehicleClearance,budget:4,onRecycle:e=>{nav.forget(e);e.visualYaw=e.yaw;assert.ok(!roadSpawnVisible(v,e,vehicleClearance(e),48))}});
   recycled+=q.moved;recycleMisses+=q.unavailable;fill(4,v);popMs=performance.now()-start;
   if(i>=warmup){populationTimes.push(popMs);populationUpdates++}
  }
  if(profiling&&i===warmup){profileStart=nav.profile().totalMs;previousProfile=profileStart}
  const t=performance.now(),q=nav.update(enemies,player,i/60,1/60);
  const visualStart=profiling?performance.now():0;
  if(optimized)for(const e of enemies)e.visualYaw=['car','bike','truck'].includes(e.kind)?smoothEnemyVisualYaw(e.visualYaw,e.yaw,1/60):e.yaw;
  const elapsed=performance.now()-t;
  if(profiling&&i>=warmup){
   visualMs+=performance.now()-visualStart;
   const current=nav.profile().totalMs;
   if(spikes.length<10||elapsed+popMs>spikes.at(-1).ms){
    spikes.push({step:i,ms:elapsed+popMs,populationMs:popMs,planned:q.planned,queued:q.queued,overlaps:q.traffic.overlaps,phases:Object.fromEntries(Object.keys(current).map(k=>[k,current[k]-previousProfile[k]]))});
    spikes.sort((a,b)=>b.ms-a.ms);if(spikes.length>10)spikes.pop();
   }
   previousProfile=current;
  }
  const state=nav.stats();assert.ok(q.planned<=8&&state.fields<=8&&state.records===enemies.length&&enemies.length<=count);
  maxRecords=Math.max(maxRecords,state.records);maxFields=Math.max(maxFields,state.fields);
  peakPopulation=Math.max(peakPopulation,enemies.length);
  for(let j=0;j<enemies.length;j++){const e=enemies[j];assert.ok(road.contains(e,margins[j])&&Number.isFinite(e.velocity)&&Number.isFinite(e.yaw)&&(!optimized||Number.isFinite(e.visualYaw)),id+'/'+j+'/'+i)}
  if(i<warmup)continue;
  navTimes.push(elapsed);totalTimes.push(elapsed+popMs);population.push(enemies.length);
  if(totalTimes.length%600===0){const window=totalTimes.slice(windowStart);windows.push({endSeconds:totalTimes.length/60,meanMs:mean(window),p95Ms:quantile(window,.95),maxMs:Math.max(...window),meanPopulation:mean(population.slice(windowStart))});windowStart=totalTimes.length}
  peakQueue=Math.max(peakQueue,q.queued);
  for(let j=0;j<4;j++)lod[j]+=q.lodCounts[j];
  for(const e of enemies){const d=Math.hypot(e.x-player.x,e.z-player.z);if(d<3){contacts.add(e);near++}if(d>8){eligible++;slow+=Number(e.velocity<1)}}
  if(i%30===0){
   pairFrames++;
   for(let j=0;j<enemies.length;j++)for(let k=j+1;k<enemies.length;k++){
    const e=enemies[j],f=enemies[k],d=Math.hypot(e.x-f.x,e.z-f.z),r=margins[j]+margins[k];overlap+=Number(d<r);severe+=Number(d<r*.5);
   }
  }
 }
 assert.ok(travel>1&&enemies.length>0);assert.equal(navTimes.length,measuredSteps);
 const stats=nav.stats();
 const phaseMeans=profiling?Object.fromEntries(Object.entries(nav.profile().totalMs).map(([k,v])=>[k,(v-profileStart[k])/measuredSteps])):null;
 return {id,count,gameplay,optimized,measuredSteps,...(profiling?{phaseMeans,visualMeanMs:visualMs/measuredSteps,spikes}:{}),maxRecords,maxFields,windows,meanPopulation:mean(population),finalPopulation:enemies.length,peakPopulation,meanMs:mean(navTimes),p95Ms:quantile(navTimes,.95),totalMeanMs:mean(totalTimes),totalP95Ms:quantile(totalTimes,.95),totalMaxMs:Math.max(...totalTimes),populationUpdateMeanMs:mean(populationTimes),populationUpdateMaxMs:Math.max(0,...populationTimes),populationUpdates,recycled,spawnMisses,recycleMisses,contacts:contacts.size,near,slowFraction:slow/Math.max(1,eligible),meanOverlap:overlap/pairFrames,meanSevere:severe/pairFrames,lod,peakQueue,failed:stats.failed,plans:stats.plans};
}
// Alternate reference/optimized order by map and population to reduce order bias.
for(const [index,id] of ids.entries())for(const count of counts)for(const gameplay of (endurance?[true]:[false,true])){
 for(const optimized of (endurance?[true]:((index+(count===362?1:0))%2?[true,false]:[false,true]))){
  const r=run(id,count,gameplay,optimized);results.push(r);console.log('L10 combined map '+JSON.stringify(r));
 }
}
for(const count of counts)for(const gameplay of (endurance?[true]:[false,true])){
 const group=results.filter(r=>r.count===count&&r.gameplay===gameplay),summary={count,gameplay};
 for(const optimized of (endurance?[true]:[false,true])){
  const rows=group.filter(r=>r.optimized===optimized);
  summary[optimized?'optimized':'reference']={meanMs:mean(rows.map(r=>r.meanMs)),totalMeanMs:mean(rows.map(r=>r.totalMeanMs)),worstP95Ms:Math.max(...rows.map(r=>r.totalP95Ms)),worstMaxMs:Math.max(...rows.map(r=>r.totalMaxMs)),meanPopulation:mean(rows.map(r=>r.meanPopulation)),minFinalPopulation:Math.min(...rows.map(r=>r.finalPopulation)),meanSevere:mean(rows.map(r=>r.meanSevere)),near:rows.reduce((s,r)=>s+r.near,0),recycled:rows.reduce((s,r)=>s+r.recycled,0),failed:rows.reduce((s,r)=>s+r.failed,0)};
 }
 console.log('L10 combined summary '+JSON.stringify(summary));
}
