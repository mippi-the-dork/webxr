// FF9: bounded incremental field rebuilds; publish a complete generation atomically.
import {getRoadClearanceMap,createVehicleClearanceCategories} from './road-clearance-grid.mjs';
import {createRoadChunkWindow} from './road-chunk-window.mjs';
import {createRoadFlowFieldBuilder} from './road-flow-field.mjs';
import {createPlayerFlowSeeds} from './road-flow-destination.mjs';
import {createFlowMovement} from './road-flow-movement.mjs';
import {createFlowDensitySnapshot} from './road-flow-density.mjs';
import {createFlowInterceptForecast,canUseFlowIntercept} from './road-flow-objective.mjs';
import {flowTrafficPolicy} from './road-flow-traffic-policy.mjs';
import {tickRearPursuit} from './enemy-pursuit.mjs';
import {createRoadTraffic} from './road-traffic.mjs';
export function createRoadFlowNavigation(road,roster,{viewFor,trafficEnabled=true,workBudget=1024,refreshInterval=.25,goalShift=2,densityStrength=0,densityInterval=.75,separationHz=30,profile=false,clearanceShortcut=true,adaptiveTraffic=true}={}){
 if(typeof viewFor!=='function'||!Number.isInteger(workBudget)||workBudget<1||!Number.isFinite(refreshInterval)||refreshInterval<0||!Number.isFinite(goalShift)||goalShift<=0||!Number.isFinite(densityStrength)||densityStrength<0||densityStrength>1||!Number.isFinite(densityInterval)||densityInterval<=0||![20,30,60].includes(separationHz))throw Error('Invalid flow scheduling settings');
 const clearance=getRoadClearanceMap(road),categories=createVehicleClearanceCategories(roster),chunks=createRoadChunkWindow(clearance.grid,road.solidObstacles?.length?{fullMap:true,maxActiveCells:clearance.grid.count}:{});
 const layers=categories.radii.map(r=>clearance.forRadius(r));
 const movement=createFlowMovement(road,{radiusFor:categories.radiusFor,profile,clearanceShortcut}),interceptors=createFlowMovement(road,{radiusFor:categories.radiusFor,profile,clearanceShortcut}),traffic=trafficEnabled?createRoadTraffic(road,{spacing:1.05,correctionSpeed:8,deepOverlapBoost:1}):null;
 let interceptFields=new Map(),forecast=null,lastRoleKey='',interceptCount=0;
 let fields=new Map(),window=null,lastGoal=null,lastBuild=-Infinity,pending=null,builds=0,buildMs=0,peakBuildMs=0,peakSliceMs=0,sliceMs=0,work=0,plans=0,latest=null,densityAgents=0,densityCells=0,densityMs=0,separationElapsed=0,separationPasses=0,separationSkipped=0,separationMs=0,lastSeparation={overlaps:0,corrected:0,blocked:0};
 function update(enemies,player,now,dt,{role=()=> 'pursuit',normalTopSpeed=0,phaseProfile=null,phaseMark=0}={}){
  const requested=new Set(enemies.filter(e=>e.hp>0&&!e.entry&&role(e)==='interception').map(categories.radiusFor));
  const roleKey=[...requested].sort((a,b)=>a-b).join(',');
  const view=viewFor(),next=chunks.update(view,player);
  if(phaseProfile)phaseMark=phaseProfile.phase('windowAndRoles',phaseMark);
  if(!pending&&(!window||next!==window||roleKey!==lastRoleKey||(now-lastBuild>=refreshInterval&&Math.hypot(player.x-lastGoal.x,player.z-lastGoal.z)>=goalShift)||(densityStrength>0&&enemies.some(e=>e.hp>0&&!e.entry)&&now-lastBuild>=densityInterval))){
   const started=performance.now(),density=densityStrength>0?createFlowDensitySnapshot(clearance.grid,next,enemies,player,{strength:densityStrength}):{agents:0,occupied:0,cost:()=>1};
   densityMs=performance.now()-started;densityAgents=density.agents;densityCells=density.occupied;
   const predicted=requested.size?createFlowInterceptForecast(road,player,now):null;
   const tasks=layers.map(layer=>({layer,kind:'pursuit',goal:{x:player.x,z:player.z}}));
   if(predicted)for(const layer of layers)if(requested.has(layer.radius))tasks.push({layer,kind:'interception',goal:predicted.point});
   pending={window:next,goal:{x:player.x,z:player.z},started:now,index:0,builder:null,fields:new Map(),interceptFields:new Map(),forecast:predicted,roleKey,tasks,ms:densityMs,density};
   // First generation still permits exact local pursuit while fields are built.
   if(!window)movement.setFields(fields,player);
  }
  if(phaseProfile)phaseMark=phaseProfile.phase('generationSetup',phaseMark);
  sliceMs=work=0;
  if(pending){
   const start=performance.now(),job=pending;
   // Initialize at most one layer per tick. The cell budget applies to
   // Dijkstra settlement; allocation and seed discovery are measured separately
   // by the slice timer but are not yet time-sliced.
   if(!job.builder&&job.index<job.tasks.length){
    const task=job.tasks[job.index],layer=task.layer,d=createPlayerFlowSeeds(road,layer,job.window,task.goal);
    if(d.seeds.length)job.builder=createRoadFlowFieldBuilder(layer,job.window,d.seeds,{cellCost:task.kind==='pursuit'?job.density.cost:()=>1});
    else job.index++;
   }
   if(job.builder){
    work=job.builder.advance(workBudget);
    if(job.builder.complete()){const task=job.tasks[job.index];(task.kind==='pursuit'?job.fields:job.interceptFields).set(task.layer.radius,job.builder.finish());job.builder=null;job.index++}
   }
   sliceMs=performance.now()-start;job.ms+=sliceMs;peakSliceMs=Math.max(peakSliceMs,sliceMs);
   if(job.index===job.tasks.length){
    fields=job.fields;window=job.window;lastGoal=job.goal;lastBuild=job.started;
    movement.setFields(fields,job.goal);interceptFields=job.interceptFields;forecast=job.forecast;lastRoleKey=job.roleKey;if(forecast&&interceptFields.size)interceptors.setFields(interceptFields,forecast.point);else interceptors.reset();builds++;buildMs=job.ms;peakBuildMs=Math.max(peakBuildMs,buildMs);pending=null;
   }
  }
  if(phaseProfile)phaseMark=phaseProfile.phase('fieldBuildAndPublish',phaseMark);
  const chase=[],intercept=[];
  for(const e of enemies){
   if(e.hp>0&&!e.entry&&role(e)==='interception'&&canUseFlowIntercept(e,player,now,forecast,interceptFields.get(categories.radiusFor(e))))intercept.push(e);
   else chase.push(e);
   if(normalTopSpeed>0&&e.hp>0&&!e.entry)tickRearPursuit(e,player,dt,normalTopSpeed,intercept.at(-1)===e);
  }
  if(phaseProfile)phaseMark=phaseProfile.phase('objectiveAssignment',phaseMark);
  const q=movement.update(chase,player,now,dt);
  if(phaseProfile)phaseMark=phaseProfile.phase('pursuitMovement',phaseMark);
  if(intercept.length){const r=interceptors.update(intercept,forecast.point,now,dt);for(const key of Object.keys(q))q[key]+=r[key]}
  else interceptors.reset();
  if(phaseProfile)phaseMark=phaseProfile.phase('interceptionMovement',phaseMark);
  interceptCount=intercept.length;plans+=q.planned;latest={...q,intercept:interceptCount};
  // Movement remains 60 Hz. Batch only the soft positional correction.
  // Retain measured overlap count on skipped ticks, never repeat corrections.
  let separated={overlaps:lastSeparation.overlaps,corrected:0,blocked:0,sampled:false};separationMs=0;
  if(traffic&&dt>0){
   separationElapsed+=dt;
   if(separationElapsed+1e-9>=1/separationHz){
    const start=performance.now();
    lastSeparation=traffic.separate(enemies,Math.min(separationElapsed,1/separationHz+dt),adaptiveTraffic?{policyFor:e=>flowTrafficPolicy(view,player,e)}:undefined);
    separationMs=performance.now()-start;separationElapsed=0;separationPasses++;
    separated={...lastSeparation,sampled:true};
   }else separationSkipped++;
  }
  if(phaseProfile)phaseMark=phaseProfile.phase('trafficSeparation',phaseMark);
  return {...q,intercept:interceptCount,traffic:separated,queued:q.waiting,...(phaseProfile?{phaseMark}:{})};
 }
 return Object.freeze({update,forget:e=>{movement.forget(e);interceptors.forget(e)},invalidate:e=>{movement.forget(e);interceptors.forget(e)},recordFor:()=>null,reset(){movement.reset();interceptors.reset();interceptFields=new Map();forecast=null;lastRoleKey='';interceptCount=0;chunks.reset();fields=new Map();window=null;lastGoal=null;lastBuild=-Infinity;pending=null;builds=buildMs=peakBuildMs=peakSliceMs=sliceMs=work=plans=0;latest=null;densityAgents=densityCells=densityMs=0;separationElapsed=separationPasses=separationSkipped=separationMs=0;lastSeparation={overlaps:0,corrected:0,blocked:0}},profile:()=>({pursuit:movement.profile(),interception:interceptors.profile()}),stats:()=>({plans,interceptCount,interceptFieldCount:interceptFields.size,builds,buildMs,peakBuildMs,peakSliceMs,sliceMs,work,densityAgents,densityCells,densityMs,separationHz,separationPasses,separationSkipped,separationMs,pending:!!pending,activeCells:window?.count??0,fieldCount:fields.size,...movement.stats()}),debug:()=>({fields,interceptFields,forecast,window,latest})});
}

// Compatibility export for existing sandbox and benchmark callers.
export const createSandboxFlowNavigation=createRoadFlowNavigation;
