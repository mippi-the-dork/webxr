import assert from 'node:assert/strict';
import {roadRuntimeCache} from './road-runtime.mjs';
import {createNavigationScheduler} from './road-navigation.mjs';
import {vehicleClearance,driveOnRoad} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const results=[],kinds=Object.keys(enemyTypes);
const maps=['scrap-city','terminal','gridlock','training','final'];
const selectedMap=process.env.WRECKONING_ENDURANCE_MAP;
const selectedCount=process.env.WRECKONING_ENDURANCE_COUNT;
assert.ok(!selectedMap||maps.includes(selectedMap),'Unknown endurance map');
assert.ok(!selectedCount||['200','362'].includes(selectedCount),'Unknown endurance population');
const selectedMaps=selectedMap?[selectedMap]:maps;
const counts=selectedCount?[Number(selectedCount)]:[200,362];
const steps=3600;
const profiling=process.env.WRECKONING_ENDURANCE_PROFILE==='1';
for(const id of selectedMaps)for(const count of counts){
 const road=roadRuntimeCache.get(id),nodes=road.map.graph.nodes,player={x:nodes[0].x,z:nodes[0].z,velocity:0,yaw:0,size:.72,chassisId:'outlaw'};
 const enemies=Array.from({length:count},(_,i)=>{const kind=kinds[i%kinds.length],d=enemyTypes[kind],n=nodes[(i*7+Math.floor(nodes.length/3))%nodes.length];return {x:n.x,z:n.z,kind,size:d.size*VEHICLE_SCALE,hp:100,speed:d.speed,velocity:0,mass:1,trafficId:i}});
 const nav=createNavigationScheduler(road,{trafficEnabled:true,profile:profiling,branchApproaches:true}),times=[];const spikes=[],windows=[];let previousProfile=profiling?nav.profile().totalMs:null,windowTimes=[];let maxFields=0,maxRecords=0,maxWait=0,slow=0,eligible=0,contacts=0;let overlapFrames=0,peakOverlaps=0,peakQueue=0,interceptionFrames=0,travel=0;
 for(let i=0;i<steps;i++){
  const a=Math.floor(i/180)*Math.PI/2+.25,prev={x:player.x,z:player.z};
  driveOnRoad(player,{x:Math.cos(a),y:Math.sin(a)},1/60,12,road);travel+=Math.hypot(player.x-prev.x,player.z-prev.z);
  const t=performance.now(),q=nav.update(enemies,player,i/60,1/60);const elapsed=performance.now()-t;if(i>=60)times.push(elapsed);
  windowTimes.push(elapsed);
  if(profiling){
   const current=nav.profile().totalMs;
   if(i>=60&&(spikes.length<10||elapsed>spikes.at(-1).ms)){
    const phaseMs=Object.fromEntries(Object.entries(current).map(([key,value])=>[key,+(value-previousProfile[key]).toFixed(3)]));
    spikes.push({step:i,ms:elapsed,planned:q.planned,queued:q.queued,overlaps:q.traffic.overlaps,phaseMs});
    spikes.sort((a,b)=>b.ms-a.ms);if(spikes.length>10)spikes.pop();
   }
   previousProfile=current;
  }
  if((i+1)%600===0){
   windowTimes.sort((a,b)=>a-b);
   windows.push({endSeconds:(i+1)/60,meanMs:+(windowTimes.reduce((a,b)=>a+b,0)/windowTimes.length).toFixed(3),p95Ms:+windowTimes[Math.floor(windowTimes.length*.95)].toFixed(3),maxMs:+windowTimes.at(-1).toFixed(3)});
   windowTimes=[];
  }
  assert.ok(q.planned<=8,id);const state=nav.stats();assert.ok(state.fields<=8&&state.records===count,id);maxFields=Math.max(maxFields,state.fields);maxRecords=Math.max(maxRecords,state.records);peakQueue=Math.max(peakQueue,q.queued);peakOverlaps=Math.max(peakOverlaps,q.traffic.overlaps);overlapFrames+=Number(q.traffic.overlaps>0);
  for(const e of enemies){assert.ok(road.contains(e,vehicleClearance(e)),id+'/'+e.kind+'/'+i);assert.ok(Number.isFinite(e.velocity));const rec=nav.recordFor(e);interceptionFrames+=Number(rec?.objective?.kind==='interception');if(rec?.requestedAt!=null)maxWait=Math.max(maxWait,i/60-rec.requestedAt);const d=Math.hypot(e.x-player.x,e.z-player.z);if(d<3)contacts++;if(i>=60&&d>8){eligible++;slow+=Number(e.velocity<1)}}
 }
 assert.ok(enemies.every(e=>nav.recordFor(e)?.follower),id);
 assert.ok(travel>1,id);assert.equal(times.length,steps-60);times.sort((a,b)=>a-b);
 results.push({id,enemies:enemies.length,steps,maxFields,maxRecords,maxWait,contacts,slowFraction:slow/Math.max(1,eligible),timedSteps:times.length,meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.floor(times.length*.95)].toFixed(3),maxMs:+times.at(-1).toFixed(3),peakQueue,peakOverlaps,overlapFrames,interceptionFrames,travel:+travel.toFixed(2),...nav.stats(),profiling,windows,...(profiling?{profile:nav.profile(),spikes}:{})});
}
for(const id of selectedMaps)console.log('Extended population benchmark '+JSON.stringify(results.filter(r=>r.id===id)));
for(const count of counts){const rows=results.filter(r=>r.enemies===count);console.log('Extended population summary '+JSON.stringify({count,meanMs:+(rows.reduce((s,r)=>s+r.meanMs,0)/rows.length).toFixed(3),worstP95Ms:Math.max(...rows.map(r=>r.p95Ms)),worstMaxMs:Math.max(...rows.map(r=>r.maxMs))}))}
