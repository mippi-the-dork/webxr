import assert from 'node:assert/strict';
import {FrameTiming,PoseReadiness,AnchorConfirmation,eventClock,timingLimits} from '../shared/ar/timing.mjs';
import {stabilityMetrics} from '../shared/ar/replay.mjs';
const s=(t)=>({t,accel:[0,9.81,0],gyro:[0,0,0]});
const timing=new FrameTiming(),fed=[],ups=[];
assert.deepEqual(eventClock(90,100,1000000000000),{t:90,source:'event'});
assert.deepEqual(eventClock(1000000000090,100,1000000000000),{t:90,source:'event'});
assert.deepEqual(eventClock(NaN,100),{t:100,source:'arrival'});
assert.deepEqual(eventClock(105,100),{t:100,source:'arrival'});
for(const t of [10,20,30,40,50])assert.ok(timing.enqueue('motion',s(t),50));
timing.enqueue('orientation',{t:25,up:[0,1,0]},50);
timing.enqueue('orientation',{t:45,up:[0,0,1]},50);
const f=timing.frame(1,60,35);assert.equal(timing.source,'capture metadata');assert.ok(timing.drain(f,x=>fed.push(x.t),x=>ups.push(x.t),65));assert.deepEqual(fed,[10,20,30]);assert.deepEqual(ups,[25]);assert.equal(timing.latest.motionAgeMs,5);
assert.equal(timing.frame(1,70,40),null);assert.equal(timing.frame(2,75,undefined),null);
assert.equal(timing.enqueue('motion',s(22),80),false);assert.equal(timing.enqueue('motion',s(52),80),true);
assert.ok(timing.drain(timing.frame(3,80,55),x=>fed.push(x.t),x=>ups.push(x.t),90));assert.deepEqual(fed,[10,20,30,40,50,52]);assert.deepEqual(ups,[25,45]);
assert.equal(timing.drain(timing.frame(4,100,80),()=>assert.fail(),()=>assert.fail(),400),false);
const bounded=new FrameTiming();
for(let i=1;i<2000;i++)bounded.enqueue('motion',s(i),i);
assert.ok(bounded.motion.length<=timingLimits.queueLimit);assert.ok(bounded.stats.queueDropped>0);
const fallback=new FrameTiming();assert.equal(fallback.frame(1,20).t,20);assert.equal(fallback.frame(2,30,10).t,30);assert.equal(fallback.source,'callback arrival');
const guard=new PoseReadiness(),pose=(time,x=0,valid=true,motionAgeMs=5)=>guard.frame({time,valid,position:[x,0,0],quaternion:[0,0,0,1],motionAgeMs});
assert.equal(pose(10),false);assert.equal(pose(10),false);assert.equal(pose(20),false);
assert.equal(pose(30),true);assert.ok(guard.sample(31));assert.equal(pose(40,0,false),false);assert.equal(guard.losses,1);
assert.equal(pose(50,.6),false);assert.equal(pose(60,.61),false);assert.equal(pose(70,.62),true);assert.equal(guard.recoveries,1);assert.ok(Math.abs(guard.recoveryStepM-.62)<1e-8);
assert.equal(pose(80,5),false);assert.equal(guard.reason,'pose discontinuity');assert.equal(pose(90,5,true,130),false);assert.equal(guard.reason,'motion samples stale');
pose(100,5);pose(110,5);assert.ok(pose(120,5));assert.equal(guard.sample(400),false);assert.equal(guard.reason,'camera frame stale');assert.equal(pose(410,5),false);
const anchor=new AnchorConfirmation();assert.equal(anchor.update(1,false),false);assert.equal(anchor.update(1,true),false);assert.equal(anchor.update(2,true),true);assert.equal(anchor.confirm(false),false);assert.equal(anchor.confirm(true),true);assert.equal(anchor.update(3,true),true);assert.equal(anchor.update(3,false),false);
const q=[0,0,0,1],row=(t,x,truth=0,confidence=3)=>({t,confidence,position:[x,0,0],quaternion:q,truth:{position:[truth,0,0],quaternion:q}});
const stability=stabilityMetrics([row(0,0),row(.2,.01),row(.4,.02),row(.6,.03),row(.8,.03,0,2),row(1,.13,.1),row(1.2,.13,.1),row(1.4,.13,.1),row(1.6,.13,.1)]);
assert.equal(stability.stationaryWindows.length,2);assert.ok(Math.abs(stability.stationaryWindows[0].maxPositionErrorM-.03)<1e-8);
assert.ok(stability.recoveries[0].positionErrorM<1e-8);assert.equal(stability.recoveries[0].referenceMotionM,.1);
assert.equal(stabilityMetrics([row(0,0),row(.1,0,0,2)]).unrecoveredLoss,true);
assert.equal(stabilityMetrics([row(0,0),{...row(.1,0),truth:null}]).stationaryWindows.length,0);
assert.equal(stabilityMetrics([row(0,0),{...row(.1,0),truth:null}]).unrecoveredLoss,false);
console.log('Clock normalization, duplicate rejection, bounded causal IMU queue, timestamp source lock, fresh-frame readiness, jumps, losses and truth-based drift/recovery passed.');
// Adversarial timestamps must not poison the next legitimate sensor/frame.
const clockFaults=new FrameTiming();
assert.equal(clockFaults.frame(1,NaN,10),null);
assert.equal(clockFaults.enqueue('motion',s(999),100),false);
assert.equal(clockFaults.enqueue('motion',s(-1),100),false);
assert.ok(clockFaults.enqueue('motion',s(95),100));
assert.equal(clockFaults.drain({t:1000},()=>assert.fail(),()=>assert.fail(),100),false);
assert.equal(clockFaults.drain({t:NaN},()=>assert.fail(),()=>assert.fail(),100),false);
assert.ok(clockFaults.drain(clockFaults.frame(1,100,99),v=>assert.equal(v.t,95),()=>assert.fail(),101));
// Repeated, seeded dropout bursts with bounded jitter and out-of-order packets.
let seed=0x4EED,advance=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const stressed=new FrameTiming(),readiness=new PoseReadiness();
let clock=1000,lastFed=-Infinity,frames=0;
for(let i=0;i<1000;i++){
 for(let j=0;j<3;j++){
  const gap=15+advance()*10;clock+=gap;
  assert.ok(stressed.enqueue('motion',s(clock-1),clock));assert.equal(stressed.enqueue('motion',s(clock-5),clock),false);
  const f=stressed.frame(++frames,clock,clock-.5);
  assert.ok(stressed.drain(f,v=>{assert.ok(v.t>lastFed&&v.t<=f.t);lastFed=v.t;},()=>{},clock));
  const ready=readiness.frame({time:f.t,valid:true,position:[0,0,0],quaternion:[0,0,0,1],motionAgeMs:stressed.latest.motionAgeMs});
  assert.equal(ready,j===2);
 }
 clock+=251+advance()*500;
 assert.equal(readiness.sample(clock),false);
 assert.equal(stressed.drain(stressed.frame(++frames,clock,clock-1),()=>assert.fail(),()=>assert.fail(),clock+251),false);
}
assert.equal(readiness.losses,1000);assert.equal(readiness.recoveries,999);assert.equal(stressed.stats.processed,3000);
