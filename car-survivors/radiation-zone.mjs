// Periodic deterministic safe-zone objective, independent of combat RNG.
import {circuitTime,cycleIndex} from './stages.mjs';
import {hit} from './stats.mjs';
const samplesFor=new WeakMap();
function samples(road){
 if(samplesFor.has(road))return samplesFor.get(road);
 const {x0,x1,z0,z1}=road.bounds,points=[];
 for(let x=x0+2;x<x1;x+=4)for(let z=z0+2;z<z1;z+=4)if(road.contains({x,z},1))points.push({x,z});
 const anchors=road.map.graph.nodes.filter(p=>road.contains(p,3));
 const result={points,anchors};samplesFor.set(road,result);return result;
}
export function prepareRadiation(road){samples(road)}
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export function radiationSchedule(time,duration){
 const phase=duration*.05,period=Math.max(180,2*phase);
 if(time<180)return {phase:'clear',remaining:180-time,index:-1};
 const elapsed=time-180,index=Math.floor(elapsed/period),local=elapsed-index*period;
 if(local>=2*phase)return {phase:'clear',remaining:period-local,index};
 return {phase:local<phase?'closing':'hold',progress:Math.min(1,local/phase),remaining:local<phase?phase-local:2*phase-local,index};
}
export function radiationPlan(road,index,cycle=0){
 const {points,anchors}=samples(road);
 // Rotate destinations without consuming the run's random stream.
 const anchor=anchors[((index*7919+cycle*104729+Math.floor(anchors.length*.37))%anchors.length+anchors.length)%anchors.length];
 if(!anchor||!points.length)return null;
 const distances=points.map(p=>d(p,anchor)).sort((a,b)=>a-b),radius=Math.max(8,distances[Math.floor((distances.length-1)*.2)]);
 const {x0,x1,z0,z1}=road.bounds,full=Math.max(...[{x:x0,z:z0},{x:x0,z:z1},{x:x1,z:z0},{x:x1,z:z1}].map(p=>d(anchor,p)))+5;
 return {x:anchor.x,z:anchor.z,radius,full,coverage:distances.filter(v=>v<=radius).length/distances.length};
}
export function tickRadiation(s,dt){
 const schedule=radiationSchedule(circuitTime(s),s.rules.duration),previous=s.radiation;
 if(schedule.phase==='clear'){s.radiation={...schedule,outside:false,exposure:0};return}
 const cycle=cycleIndex(s),key=cycle+':'+schedule.index,plan=previous?.key===key?previous.plan:radiationPlan(s.roadSession.road,schedule.index,cycle);
 if(!plan)return;
 const radius=plan.full+(plan.radius-plan.full)*schedule.progress;
 const outside=d(s.p,plan)>radius;
 const exposure=outside?(previous?.outside?previous.exposure:0)+dt:0;
 let pulse=outside?(previous?.outside?previous.pulse:0)+dt:0;
 const damage=Math.min(25,3+2*Math.floor(exposure/5));
 s.radiation={...schedule,key,plan,x:plan.x,z:plan.z,radius,outside,exposure,pulse,damage};
 if(outside){
  s.metrics.radiationExposure=(s.metrics.radiationExposure||0)+dt;
  if(pulse>=1-1e-9){s.radiation.pulse=Math.max(0,pulse-1);const before=s.metrics.damageTaken;hit(s,damage);s.metrics.radiationDamage=(s.metrics.radiationDamage||0)+s.metrics.damageTaken-before}
 }
}
export function radiationNotice(s){
 const q=s.radiation;if(!q)return '';
 if(q.phase==='clear')return q.remaining<=30?'RADIATION IN '+Math.ceil(q.remaining)+'s':'';
 if(q.outside)return 'RADIATION · RETURN TO SAFE ZONE · '+q.damage+' DMG/S';
 return q.phase==='closing'?'SAFE ZONE CLOSING · '+Math.ceil(q.remaining)+'s':'SAFE ZONE · '+Math.ceil(q.remaining)+'s';
}
