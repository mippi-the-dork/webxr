// Browser timing is best-effort: DOM event time is not guaranteed to be the
// physical sensor exposure time. Never apply an inferred fixed camera offset.
export const timingLimits=Object.freeze({frameAgeMs:250,motionAgeMs:120,queueAgeMs:1000,queueLimit:512,stableFrames:3});
export function eventClock(value,arrival,timeOrigin=performance.timeOrigin){
 const t=value>1e12?value-timeOrigin:value;
 return Number.isFinite(t)&&t>0&&t<=arrival&&arrival-t<=timingLimits.queueAgeMs?{t,source:'event'}:{t:arrival,source:'arrival'};
}
export class FrameTiming {
 constructor(){this.source=null;this.lastFrame=-Infinity;this.lastKey=null;this.lastMotion=-Infinity;this.lastOrientation=-Infinity;this.lastFed=-Infinity;this.motion=[];this.orientation=[];this.stats={observed:0,processed:0,duplicates:0,busy:0,clockRejected:0,lateMotion:0,queueDropped:0,invalidMotion:0,engineRejected:0,eventClock:0,arrivalClock:0};this.latest=null;}
 // Key refers to a frame sequence or media timestamp, not wall clock.
 frame(key,arrival,captureTime){
  this.stats.observed++;
  if(!Number.isFinite(arrival)||arrival<0){this.stats.clockRejected++;return null;}
  if(!Number.isFinite(key)||key<= (this.lastKey??-Infinity)){this.stats.duplicates++;return null;}
  this.lastKey=key;
  const capture=Number.isFinite(captureTime)&&captureTime>=0&&captureTime<=arrival&&arrival-captureTime<=timingLimits.frameAgeMs;
  this.source??=capture?'capture metadata':'callback arrival';
  const t=this.source==='capture metadata'?(capture?captureTime:NaN):arrival;
  if(!Number.isFinite(t)||t<=this.lastFrame){this.stats.clockRejected++;return null;}
  return {t,arrival};
 }
 enqueue(kind,sample,arrival){
  const q=kind==='motion'?this.motion:this.orientation,k=kind==='motion'?'lastMotion':'lastOrientation';
  if(!Number.isFinite(arrival)||!Number.isFinite(sample.t)||sample.t<0||sample.t>arrival||sample.t<=this[k]||sample.t<=this.lastFrame){if(kind==='motion')this.stats.lateMotion++;return false;}
  this[k]=sample.t;q.push(sample);
  while(q.length>timingLimits.queueLimit||q[0]?.t<arrival-timingLimits.queueAgeMs){q.shift();this.stats.queueDropped++;}
  return true;
 }
 drain(frame,feed,up,now){
  if(!frame||!Number.isFinite(now)||!Number.isFinite(frame.t)||frame.t<0||frame.t>now||frame.t<=this.lastFrame||now-frame.t>timingLimits.frameAgeMs){this.stats.clockRejected++;return false;}
  while(this.motion.length&&this.motion[0].t<=frame.t){const s=this.motion.shift();feed(s);this.lastFed=s.t;}
  let lastUp;while(this.orientation.length&&this.orientation[0].t<=frame.t)lastUp=this.orientation.shift();if(lastUp)up(lastUp);
  this.lastFrame=frame.t;this.stats.processed++;
  this.latest={frameTime:frame.t,ageMs:now-frame.t,motionAgeMs:Number.isFinite(this.lastFed)?frame.t-this.lastFed:null};
  return true;
 }
 snapshot(now){return {...this.stats,source:this.source,queuedMotion:this.motion.length,frameAgeMs:this.latest?Math.max(0,now-this.latest.frameTime):null,motionAgeMs:this.latest?.motionAgeMs??null};}
}
// A renderer may poll a pose many times. Only a genuinely processed camera
// frame can count towards recovery, and one bad frame disables interaction.
export class PoseReadiness {
 constructor(){this.consecutive=0;this.ready=false;this.lastTime=-Infinity;this.lastPose=null;this.reason='acquiring';this.recoveries=0;this.losses=0;this.everReady=false;this.recoveryStepM=null;this.recoveryStepDeg=null;this.lastReadyPose=null;}
 invalidate(reason){if(this.ready)this.losses++;this.ready=false;this.consecutive=0;this.lastPose=null;this.reason=reason;}
 frame({time,valid,position,quaternion,motionAgeMs}){
  if(!Number.isFinite(time)||time<=this.lastTime)return false;
  const gap=time-this.lastTime;this.lastTime=time;
  if(gap>timingLimits.frameAgeMs)this.invalidate('frame gap');
  if(!Number.isFinite(motionAgeMs)||motionAgeMs<0||motionAgeMs>timingLimits.motionAgeMs){this.invalidate('motion samples stale');return false;}
  if(!valid||!Array.isArray(position)||!position.every(Number.isFinite)||position.length!==3||!Array.isArray(quaternion)||!quaternion.every(Number.isFinite)||quaternion.length!==4||Math.abs(Math.hypot(...quaternion)-1)>.03){this.invalidate('unreliable pose');return false;}
  const angle=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.reduce((s,v,i)=>s+v*b[i],0))))*180/Math.PI;
  const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
  if(this.lastPose){const dt=gap/1000;
   // Generous consecutive-frame jump screen. Across a loss the camera may
   // genuinely move; record the displacement rather than assume a reset.
   if(distance(position,this.lastPose.position)>.12+3*dt||angle(quaternion,this.lastPose.quaternion)>20+360*dt){this.invalidate('pose discontinuity');return false;}
  }
  this.lastPose={position:[...position],quaternion:[...quaternion]};this.consecutive++;
  if(this.consecutive>=timingLimits.stableFrames){
   if(!this.ready&&this.everReady){this.recoveries++;if(this.lastReadyPose){this.recoveryStepM=distance(position,this.lastReadyPose.position);this.recoveryStepDeg=angle(quaternion,this.lastReadyPose.quaternion);}}
   this.ready=true;this.everReady=true;this.lastReadyPose=this.lastPose;this.reason='ready';
  }else this.reason='stabilizing';
  return this.ready;
 }
 sample(now){if(now-this.lastTime>timingLimits.frameAgeMs)this.invalidate('camera frame stale');return this.ready;}
 snapshot(){return {ready:this.ready,reason:this.reason,consecutive:this.consecutive,losses:this.losses,recoveries:this.recoveries,recoveryStepM:this.recoveryStepM,recoveryStepDeg:this.recoveryStepDeg};}
}
// Recovery says that the engine has a pose again, not that the previously
// placed anchor is still physically aligned. Consumers can show the board
// for inspection but must not use its interaction ray until acknowledged.
export class AnchorConfirmation {
 constructor(){this.recoveries=0;this.pending=false;}
 update(recoveries,placed){
  if(Number.isInteger(recoveries)&&recoveries>this.recoveries){if(placed)this.pending=true;this.recoveries=recoveries;}
  if(!placed)this.pending=false;
  return this.pending;
 }
 confirm(tracking){if(tracking)this.pending=false;return !this.pending;}
}
