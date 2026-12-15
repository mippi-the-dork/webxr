// FF9: bounded incremental field rebuilds; publish a complete generation atomically.
import {getRoadClearanceMap,createVehicleClearanceCategories} from './road-clearance-grid.mjs';
import {createRoadChunkWindow} from './road-chunk-window.mjs';
import {createRoadFlowFieldBuilder} from './road-flow-field.mjs';
import {createPlayerFlowSeeds} from './road-flow-destination.mjs';
import {createFlowMovement} from './road-flow-movement.mjs';
import {createFlowDensitySnapshot} from './road-flow-density.mjs';
import {createRoadTraffic} from './road-traffic.mjs';
export function createSandboxFlowNavigation(road,roster,{viewFor,trafficEnabled=true,workBudget=1024,refreshInterval=.25,goalShift=2,densityStrength=.25,densityInterval=.75,separationHz=30}={}){
 if(typeof viewFor!=='function'||!Number.isInteger(workBudget)||workBudget<1||!Number.isFinite(refreshInterval)||refreshInterval<0||!Number.isFinite(goalShift)||goalShift<=0||!Number.isFinite(densityStrength)||densityStrength<0||densityStrength>1||!Number.isFinite(densityInterval)||densityInterval<=0||![20,30,60].includes(separationHz))throw Error('Invalid flow scheduling settings');
 const clearance=getRoadClearanceMap(road),categories=createVehicleClearanceCategories(roster),chunks=createRoadChunkWindow(clearance.grid);
 const layers=categories.radii.map(r=>clearance.forRadius(r));
 const movement=createFlowMovement(road,{radiusFor:categories.radiusFor}),traffic=trafficEnabled?createRoadTraffic(road,{spacing:1.05,correctionSpeed:8,deepOverlapBoost:1}):null;
 let fields=new Map(),window=null,lastGoal=null,lastBuild=-Infinity,pending=null,builds=0,buildMs=0,peakBuildMs=0,peakSliceMs=0,sliceMs=0,work=0,plans=0,latest=null,densityAgents=0,densityCells=0,densityMs=0,separationElapsed=0,separationPasses=0,separationSkipped=0,separationMs=0,lastSeparation={overlaps:0,corrected:0,blocked:0};
 function update(enemies,player,now,dt){
  const next=chunks.update(viewFor(),player);
  if(!pending&&(!window||next!==window||(now-lastBuild>=refreshInterval&&Math.hypot(player.x-lastGoal.x,player.z-lastGoal.z)>=goalShift)||(densityStrength>0&&enemies.some(e=>e.hp>0&&!e.entry)&&now-lastBuild>=densityInterval))){
   const started=performance.now(),density=createFlowDensitySnapshot(clearance.grid,next,enemies,player,{strength:densityStrength});
   densityMs=performance.now()-started;densityAgents=density.agents;densityCells=density.occupied;
   pending={window:next,goal:{x:player.x,z:player.z},started:now,index:0,builder:null,fields:new Map(),ms:densityMs,density};
   // First generation still permits exact local pursuit while fields are built.
   if(!window)movement.setFields(fields,player);
  }
  sliceMs=work=0;
  if(pending){
   const start=performance.now(),job=pending;
   // Initialize at most one layer per tick. The cell budget applies to
   // Dijkstra settlement; allocation and seed discovery are measured separately
   // by the slice timer but are not yet time-sliced.
   if(!job.builder&&job.index<layers.length){
    const layer=layers[job.index],d=createPlayerFlowSeeds(road,layer,job.window,job.goal);
    if(d.seeds.length)job.builder=createRoadFlowFieldBuilder(layer,job.window,d.seeds,{cellCost:job.density.cost});
    else job.index++;
   }
   if(job.builder){
    work=job.builder.advance(workBudget);
    if(job.builder.complete()){job.fields.set(layers[job.index].radius,job.builder.finish());job.builder=null;job.index++}
   }
   sliceMs=performance.now()-start;job.ms+=sliceMs;peakSliceMs=Math.max(peakSliceMs,sliceMs);
   if(job.index===layers.length){
    fields=job.fields;window=job.window;lastGoal=job.goal;lastBuild=job.started;
    movement.setFields(fields,job.goal);builds++;buildMs=job.ms;peakBuildMs=Math.max(peakBuildMs,buildMs);pending=null;
   }
  }
  const q=movement.update(enemies,player,now,dt);plans+=q.planned;latest=q;
  // Movement remains 60 Hz. Batch only the soft positional correction.
  // Retain measured overlap count on skipped ticks, never repeat corrections.
  let separated={overlaps:lastSeparation.overlaps,corrected:0,blocked:0,sampled:false};separationMs=0;
  if(traffic&&dt>0){
   separationElapsed+=dt;
   if(separationElapsed+1e-9>=1/separationHz){
    const start=performance.now();
    lastSeparation=traffic.separate(enemies,Math.min(separationElapsed,1/separationHz+dt));
    separationMs=performance.now()-start;separationElapsed=0;separationPasses++;
    separated={...lastSeparation,sampled:true};
   }else separationSkipped++;
  }
  return {...q,traffic:separated,queued:q.waiting};
 }
 return Object.freeze({update,forget:e=>movement.forget(e),invalidate:e=>movement.forget(e),recordFor:()=>null,reset(){movement.reset();chunks.reset();fields=new Map();window=null;lastGoal=null;lastBuild=-Infinity;pending=null;builds=buildMs=peakBuildMs=peakSliceMs=sliceMs=work=plans=0;latest=null;densityAgents=densityCells=densityMs=0;separationElapsed=separationPasses=separationSkipped=separationMs=0;lastSeparation={overlaps:0,corrected:0,blocked:0}},stats:()=>({plans,builds,buildMs,peakBuildMs,peakSliceMs,sliceMs,work,densityAgents,densityCells,densityMs,separationHz,separationPasses,separationSkipped,separationMs,pending:!!pending,activeCells:window?.count??0,fieldCount:fields.size,...movement.stats()}),debug:()=>({fields,window,latest})});
}
