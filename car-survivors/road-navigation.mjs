// R5.6: bounded, deterministic planning scheduler. Simulation time is supplied by caller.
import {lateralPreference,spreadRoadRoute} from './road-lateral.mjs';
import {createRoadTraffic} from './road-traffic.mjs';
import {createDestinationField} from './road-routing.mjs';
import {createRouteFollower,steerRoadEnemy} from './road-follow.mjs';
import {pursuitObjective,interceptionObjective,closeApproachPoint,escapePressureObjective} from './road-objectives.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {sweepRoadBoundary} from './road-sweep.mjs';
import {handling,approach} from './handling.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// Distance is a relevance proxy until camera visibility is integrated.
// Hysteresis prevents repeated promotion/demotion at band boundaries.
const lodRanges=[24,60,120],lodTraffic=[0,1/15,1/5,1/2],lodWaypoint=[.1,.15,.3,.5];
export function enemySimulationLOD(e,p,previous=null,forceHigh=false){
 if(forceHigh)return 0;
 const d=dist(e,p);
 let tier=previous??0;
 while(tier<3&&d>lodRanges[tier]+(previous===null?0:4))tier++;
 while(tier>0&&d<lodRanges[tier-1]-(previous===null?0:4))tier--;
 return tier;
}
export function createNavigationScheduler(road,{budget=8,commitTime=.75,goalShift=6,refreshTime=1.5,stallTime=1.25,fieldLimit=8,fieldShift=2,fieldAge=.25,retryTime=.5,trafficEnabled=false,decisionInterval=.1,profile=false,lateralEnabled=true,lateralHorizon=48,alternateApproaches=false,branchApproaches=false,closeApproaches=false,closeApproachPolicy='required',escapePressure=false,cacheSteeringClearance=true,trafficDecisionInterval=0,simulationLOD=false,simpleMovement=false,trafficPolicy='predictive',softSpacing=.9,softCorrectionSpeed=3,distantSeparation=false,deepOverlapBoost=0,separationInterval=0}={}){
 if(!Number.isFinite(separationInterval)||separationInterval<0||separationInterval>.1||(separationInterval>0&&trafficPolicy!=='soft'))throw Error('Invalid separation interval');
 if(!['predictive','soft'].includes(trafficPolicy)||!Number.isFinite(softSpacing)||softSpacing<=0||softSpacing>1.15||!Number.isFinite(softCorrectionSpeed)||softCorrectionSpeed<=0)throw Error('Invalid traffic policy');
 if(!['required','opportunistic'].includes(closeApproachPolicy))throw Error('Invalid close approach policy');
 if(!(lateralHorizon>=24))throw Error('Invalid lateral horizon');
 if(!Number.isFinite(trafficDecisionInterval)||trafficDecisionInterval<0)throw Error('Invalid traffic decision interval');
 if(!Number.isFinite(decisionInterval)||decisionInterval<0)throw Error('Invalid decision interval');
 if(!Number.isInteger(budget)||budget<1||!Number.isInteger(fieldLimit)||fieldLimit<1||![commitTime,goalShift,refreshTime,stallTime,fieldShift,fieldAge,retryTime].every(v=>Number.isFinite(v)&&v>0))throw Error('Invalid navigation scheduler settings');
 const graph=road.map.graph,records=new Map(),fields=new Map();
 const timingKeys=['requests','planning','trafficDetection','steering','separation','waypoints','movementCollision'];
 const totals=Object.fromEntries(timingKeys.map(k=>[k,0]));let samples=0;
 const detail=profile?{waypoints:0,movementCollision:0}:null;
 const clock=()=>profile?performance.now():0;
 const traffic=trafficEnabled?createRoadTraffic(road,trafficPolicy==='soft'?{spacing:softSpacing,correctionSpeed:softCorrectionSpeed,deepOverlapBoost}:{}):null;
 const predictive=!!traffic&&trafficPolicy==='predictive';
 let trafficStats={overlaps:0,corrected:0,blocked:0};
 let separationElapsed=0,separationPasses=0,separationSkipped=0;
 let trafficDecisions=0,trafficReuse=0,nextTrafficPhase=0,nextEnemyId=0,serial=0,lastTime=-Infinity,stats={plans:0,fieldBuilds:0,fieldHits:0,deferred:0,failed:0,peakPlans:0};
 function field(goal,now,variant=0,exact=false){
  // Each variant is a bounded reusable snapshot for a common goal.
  for(const [key,q] of fields)if(q.variant===variant&&now-q.time<=fieldAge&&dist(q.goal,goal)<=(exact?.001:fieldShift)){fields.delete(key);fields.set(key,q);stats.fieldHits++;return q.field}
  const f=createDestinationField(graph,goal,{edgeWeight:e=>variant===0?1:1+.35*((Math.imul(e.id+1,2654435761)>>>0)%7)/6});if(!f)return null;
  fields.set(++serial,{goal:{...goal},time:now,variant,field:f});stats.fieldBuilds++;
  while(fields.size>fieldLimit)fields.delete(fields.keys().next().value);
  return f;
 }
 function record(e,now){let r=records.get(e);if(!r){r={lod:null,trafficPhase:(.5+nextTrafficPhase++*.6180339887498949)%1,trafficDue:-Infinity,trafficScale:1,passSide:0,passUntil:-Infinity,passCheck:-Infinity,lateral:lateralPreference(e.trafficId??nextEnemyId++),follower:null,objective:null,plannedAt:-Infinity,retryAt:now,requestedAt:now,stall:0,last:{x:e.x,z:e.z},blocked:false};records.set(e,r)}return r}
 function reason(e,r,p,now){
  if(now<r.retryAt)return null;
  if(!r.follower)return 'initial';
  if(r.stall>=stallTime||r.blocked)return 'recovery';
  const age=now-r.plannedAt;
  if(age<commitTime)return null;
  if(r.follower.arrived&&(r.follower.truncated||dist(e,p)>1.25))return 'arrival';
  if(r.follower.truncated&&dist(e,r.follower.points.at(-1))<10)return 'extend';
  // Forecast objectives already account for expected player displacement.
  // Keep a feasible intercept until its deadline unless the forecast diverges,
  // the player slows, or normal recovery/arrival/extension takes precedence.
  if(r.objective?.kind==='escape-pressure'){
   const deadline=r.objective.playerEta+.25;
   const expected={x:r.playerAt.x+Math.sin(r.playerAt.yaw)*r.playerAt.velocity*age,z:r.playerAt.z+Math.cos(r.playerAt.yaw)*r.playerAt.velocity*age};
   if(age>=deadline||p.velocity<3||dist(p,expected)>goalShift)return 'intercept-expired';
   return null;
  }
  if(dist(p,r.playerAt)>goalShift)return 'goal-shift';
  if(age>=refreshTime&&dist(p,r.playerAt)>.75)return 'refresh';
  return null;
 }
 // Geometry is stable for a given chassis, kind and size. Keep the cache
 // on the existing navigation record, including explicit invalidation on change.
 function steeringClearance(e,r){
  if(!cacheSteeringClearance)return vehicleClearance(e);
  if(r.clearance===undefined||r.clearanceKind!==e.kind||r.clearanceChassis!==e.chassisId||r.clearanceSize!==e.size){
   r.clearance=vehicleClearance(e);r.clearanceKind=e.kind;r.clearanceChassis=e.chassisId;r.clearanceSize=e.size;
  }
  return r.clearance;
 }
 function plan(e,r,p,now,role){
  const margin=steeringClearance(e,r);
  const objective=role==='interception'?interceptionObjective(road,e,p):escapePressure&&trafficEnabled&&r.lateral>.65&&r.objective?.kind!=='escape-pressure'?escapePressureObjective(road,e,p,{margin,fieldFor:goal=>field(goal,now,0,true)}):pursuitObjective(road,e,p,{margin});
  let route=objective.route;
  if(objective.direct&&road.contains(objective.goal,margin)&&!sweepRoadBoundary(road.boundary,e,objective.goal,margin,road.boundaryIndex))route={points:[{x:e.x,z:e.z},objective.goal]};
  if(closeApproaches&&trafficEnabled&&objective.kind==='pursuit'&&objective.direct&&route){
   const shoulder=closeApproachPoint(road,e,objective.goal,r.lateral,{margin});
   if(shoulder)route={points:[{x:e.x,z:e.z},shoulder,objective.goal],requiredWaypoint:closeApproachPolicy==='required'?1:-1};
  }
  if(!route){
   const shared=field(objective.goal,now);
   route=shared?.routeFrom(e,{approach:branchApproaches&&trafficEnabled&&r.lateral>.45&&dist(e,objective.goal)>24?1:0});
   // Share one modestly biased field among a minority of pursuers; reject long detours.
   if(alternateApproaches&&trafficEnabled&&route&&r.lateral>.45&&route.length>24){
    const alt=field(objective.goal,now,1)?.routeFrom(e);
    if(alt&&alt.length<=route.length*1.2&&(alt.legs.length!==route.legs.length||alt.legs.some((l,i)=>l.edge!==route.legs[i].edge||Math.sign(l.to-l.from)!==Math.sign(route.legs[i].to-route.legs[i].from))))route=alt;
   }
  }
  if(route&&!objective.direct&&road.contains(objective.goal,margin)){
   const end=route.points.at(-1);
   if(dist(end,objective.goal)>.01&&!sweepRoadBoundary(road.boundary,end,objective.goal,margin,road.boundaryIndex))route={...route,points:[...route.points,objective.goal]};
  }
  if(lateralEnabled&&route&&!objective.direct)route=spreadRoadRoute(road,route,r.lateral,margin,{start:e,horizon:lateralHorizon});
  const f=createRouteFollower(route);
  r.plannedAt=now;r.retryAt=now+retryTime;r.requestedAt=null;r.stall=0;r.blocked=false;r.playerAt={x:p.x,z:p.z,yaw:p.yaw||0,velocity:p.velocity||0};stats.plans++;
  if(f){f.truncated=!!route.truncated;r.follower=f;r.objective=objective;return true}
  stats.failed++;return false;
 }
 function update(enemies,player,now,dt,{role=e=>e.kind==='interceptor'?'interception':'pursuit',forceHigh=e=>e.kind==='boss'||e.kind==='overlord'||e.kind==='interceptor'}={}){
  if(!Number.isFinite(now)||now<lastTime||!Number.isFinite(dt)||dt<0)throw Error('Invalid navigation clock');lastTime=now;
  let mark=clock();if(detail){detail.waypoints=0;detail.movementCollision=0}
  const active=enemies.filter(e=>e.hp>0&&!e.entry),live=new Set(active),queue=[];
  for(const e of records.keys())if(!live.has(e))records.delete(e);
  const lodCounts=[0,0,0,0];
  for(const e of active){
   const r=record(e,now);
   if(simulationLOD){const tier=enemySimulationLOD(e,player,r.lod,forceHigh(e));if(r.lod!==tier){r.trafficDue=-Infinity;if(r.follower)r.follower.decisionAge=Infinity;r.lod=tier}}
   lodCounts[r.lod??0]++;
   if(e.frozen>0){r.trafficDue=-Infinity;r.trafficScale=1;r.last={x:e.x,z:e.z};continue}
   const why=reason(e,r,player,now);
   if(why){r.requestedAt??=now;queue.push({e,r,why})}else r.requestedAt=null;
  }
  // Oldest request first, stable input order for ties; no starvation by repeated recovery.
  queue.sort((a,b)=>a.r.requestedAt-b.r.requestedAt);
  if(profile){totals.requests+=clock()-mark;mark=clock()}
  const n=Math.min(budget,queue.length);stats.peakPlans=Math.max(stats.peakPlans,n);stats.deferred+=queue.length-n;
  for(let i=0;i<n;i++){const {e,r}=queue[i];plan(e,r,player,now,role(e))}
  if(profile){totals.planning+=clock()-mark;mark=clock()}
  if(predictive)traffic.prepare(active);
  // Keep physical movement and swept collision at the caller's full rate.
  // Refresh traffic decisions separately; spread subsequent queries over time.
  const scales=predictive?new Map(active.map(e=>{
   const r=records.get(e);
   if(e.frozen>0){r.trafficDue=-Infinity;r.trafficScale=1;return [e,1]}
   const interval=simulationLOD?lodTraffic[r.lod]:trafficDecisionInterval;
   if(!interval||now+1e-9>=r.trafficDue){
    const first=!Number.isFinite(r.trafficDue);
    r.trafficScale=traffic.speedScale(e);trafficDecisions++;
    r.trafficDue=now+interval*(first?Math.max(1e-6,r.trafficPhase):1);
   }else trafficReuse++;
   return [e,r.trafficScale];
  })):null;
  if(predictive)for(const e of active){const r=records.get(e);if(e.frozen>0||scales.get(e)>=.9){r.passSide=0;continue}if(now>=r.passCheck&&now>=r.passUntil){r.passSide=traffic.passingSide(e,r.lateral);r.passCheck=now+.2;r.passUntil=now+(r.passSide?.65:0)}}
  if(profile){totals.trafficDetection+=clock()-mark;mark=clock()}
  for(const e of active){
   const r=records.get(e);if(e.frozen>0)continue;
   const before={x:e.x,z:e.z};
   if(r.follower){const q=steerRoadEnemy(e,r.follower,road,dt,{margin:steeringClearance(e,r),speedScale:scales?.get(e)??1,decisionInterval:simulationLOD?lodWaypoint[r.lod]:decisionInterval,profile:detail,simpleMovement:simpleMovement&&['car','bike','truck'].includes(e.kind),trafficSide:predictive?(r.passSide||(r.lateral<0?-1:1)):0});r.blocked=!!q.blocked&&!q.contact&&!q.arrived;
    r.stall=!q.arrived&&dist(before,e)<.01&&dt>0?r.stall+dt:0;
   }else{const h=e.handling||handling(null,e.kind);e.velocity=approach(e.velocity||0,0,30*h.braking,dt)}
   r.last={x:e.x,z:e.z};
  }
  if(profile){totals.steering+=clock()-mark;mark=clock()}
  // Only omit distant soft-separation agents. Near agents retain full-rate
  // corrections, and a four-unit buffer includes neighbors across the boundary.
  // Keep predictive traffic unchanged for reference comparisons.
  if(traffic){
   const separated=distantSeparation&&simulationLOD&&!predictive?active.filter(e=>records.get(e).lod<3||dist(e,player)<=128):active;
   // Experimental batched correction: accumulate elapsed simulation time, not wall time.
   // Bound a single correction to one interval plus the current step; never replay backlog.
   separationElapsed+=dt;
   if(!separationInterval||separationElapsed+1e-9>=separationInterval){
    trafficStats=traffic.separate(separated,separationInterval?Math.min(separationElapsed,separationInterval+dt):dt);
    separationElapsed=0;separationPasses++;
   }else{trafficStats={overlaps:trafficStats.overlaps,corrected:0,blocked:0};separationSkipped++}
   if(separationInterval)trafficStats.separationSampled=separationElapsed===0;
   if(distantSeparation&&simulationLOD&&!predictive)trafficStats.separationPopulation=separated.length;
  }
  if(profile){totals.separation+=clock()-mark;totals.waypoints+=detail.waypoints;totals.movementCollision+=detail.movementCollision;samples++}
  return {planned:n,queued:queue.length-n,active:active.length,lodCounts,traffic:{...trafficStats}};
 }
 return {update,profile:()=>({samples,totalMs:{...totals},meanMs:Object.fromEntries(timingKeys.map(k=>[k,samples?totals[k]/samples:0]))}),recordFor:e=>records.get(e),forget(e){return records.delete(e)},invalidate(e){const r=records.get(e);if(r){r.blocked=true;r.retryAt=-Infinity;r.trafficDue=-Infinity}},reset(){separationElapsed=separationPasses=separationSkipped=0;trafficDecisions=trafficReuse=nextTrafficPhase=0;nextEnemyId=0;samples=0;for(const k of timingKeys)totals[k]=0;records.clear();fields.clear();traffic?.prepare([]);trafficStats={overlaps:0,corrected:0,blocked:0};lastTime=-Infinity;stats={plans:0,fieldBuilds:0,fieldHits:0,deferred:0,failed:0,peakPlans:0}},stats:()=>({...stats,separationPasses,separationSkipped,trafficDecisions,trafficReuse,records:records.size,fields:fields.size})};
}
