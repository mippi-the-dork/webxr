// Opt-in CPU instrumentation. No gameplay state, RNG or browser dependencies.
export const SIMULATION_PHASES=Object.freeze(['player','director','relocation','enemyPreparation','navigation','contacts','spatialIndex','weaponEmission','combatResolution','deaths','effects','rewards']);
export const NAVIGATION_PHASES=Object.freeze(['windowAndRoles','generationSetup','fieldBuildAndPublish','objectiveAssignment','pursuitMovement','interceptionMovement','trafficSeparation','visualYaw']);
export const DIRECTOR_PHASES=Object.freeze(['waveSetup','populationAccounting','reliefRetirement','ordinarySpawn','scheduledSpawn']);
export const SPAWN_PHASES=Object.freeze(['candidateFilter','candidateOrdering','occupancySelection']);
export const RELOCATION_PHASES=Object.freeze(['occupancyPreparation','eligibility','ordering','dispatch','positionSearch','applyRelocation']);
export function createSimulationProfiler({clock=()=>performance.now(),windowSize=600,spikeLimit=10,phases=SIMULATION_PHASES}={}){
 if(!Number.isInteger(windowSize)||windowSize<1||!Number.isInteger(spikeLimit)||spikeLimit<0)throw Error('Invalid simulation profiling settings');
 const windows=[],spikes=[];let samples=[],current=null,start=0,frames=0;
 const round=n=>+n.toFixed(4);
 function summarize(rows){
  const total=rows.map(r=>r.total).sort((a,b)=>a-b);
  const phaseMeans=Object.fromEntries(phases.map(k=>[k,round(rows.reduce((n,r)=>n+(r.phases[k]||0),0)/rows.length)]));
  return {samples:rows.length,meanMs:round(total.reduce((a,b)=>a+b,0)/total.length),p95Ms:round(total[Math.ceil(total.length*.95)-1]),maxMs:round(total.at(-1)),phases:phaseMeans};
 }
 return Object.freeze({
  begin(){if(current)throw Error('Unfinished profiling sample');current={};start=clock();return start},
  phase(key,previous){const now=clock();current[key]=(current[key]||0)+Math.max(0,now-previous);return now},
  end(){const row={frame:++frames,total:Math.max(0,clock()-start),phases:current};current=null;samples.push(row);
   if(spikeLimit&&(spikes.length<spikeLimit||row.total>spikes.at(-1).total)){spikes.push(row);spikes.sort((a,b)=>b.total-a.total);if(spikes.length>spikeLimit)spikes.pop()}
   if(samples.length===windowSize){windows.push({endFrame:frames,...summarize(samples)});samples=[]}
  },
  summary(){return {frames,windows:[...windows,...(samples.length?[{endFrame:frames,...summarize(samples)}]:[])],spikes:spikes.map(r=>({frame:r.frame,totalMs:round(r.total),phases:Object.fromEntries(Object.entries(r.phases).map(([k,v])=>[k,round(v)]))}))}}
 });
}
