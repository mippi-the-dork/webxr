// Optional lab path. Keep the pinned vendor files untouched: reuse its camera
// acquisition, luma reading, raw engine, pose conventions and plane adapter.
import {deviceGyro} from './vendor/viro/dist/arSession.js';
import {FrameTiming,PoseReadiness,eventClock,timingLimits} from './timing.mjs';
import {deliveredFrameTime} from './video-freshness.mjs';
import {ProcessingWindow} from './performance.mjs';
export const synchronizedSession=Base=>class extends Base{
 constructor(opts,profile){
  super(opts,profile);this.timing=new FrameTiming();this.processing=new ProcessingWindow({budgetMs:20});this.readiness=new PoseReadiness();this.videoCallback=null;this.pendingFrame=null;this.scheduler=null;
  this.loop=()=>this.scheduleFrame();
 }
 scheduleFrame(){
  const video=this.video;if(!this.running||!video)return;
  if(typeof video.requestVideoFrameCallback==='function'){
   this.scheduler='video callback';
   this.videoCallback=video.requestVideoFrameCallback((now,m)=>{
    this.videoCallback=null;if(!this.running)return;
    const delivery=deliveredFrameTime(now,m);
    if(now-delivery.time>timingLimits.frameAgeMs){this.timing.stats.clockRejected++;this.readiness.invalidate('delayed camera frame');}
    else this.captureFrame(Number.isFinite(m.presentedFrames)?m.presentedFrames:m.mediaTime,now,m.captureTime);
    this.scheduleFrame();
   });
  }else{
   this.scheduler??='waiting for frame counter';
   this.rafId=requestAnimationFrame(()=>{if(!this.running)return;const n=performance.now(),count=video.getVideoPlaybackQuality?.().totalVideoFrames;
    // A media playback clock can advance even if the camera has frozen.
    // Without a real delivered-frame counter, refuse to infer new images.
    if(Number.isFinite(count)&&count>0){this.scheduler='video frame counter';this.captureFrame(count,n);}
    this.scheduleFrame();});
  }
 }
 captureFrame(key,now,captureTime){
  if(this.configurationGuard&&!this.configurationGuard.check())return;
  const f=this.timing.frame(key,now,captureTime);if(!f)return;
  if(this.frameBusy){this.timing.stats.busy++;return;}
  if(this.video?.readyState<this.video?.HAVE_CURRENT_DATA)return;
  this.pendingFrame=f;super.processFrame();
 }
 startImu(){
  if(typeof window==='undefined'||!('DeviceMotionEvent' in window))return;
  const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  this.imuHandler=e=>{
   if(!this.engine||!this.running)return;
   const a=e.accelerationIncludingGravity,r=e.rotationRate;
   if(!a||!r||![a.x,a.y,a.z,r.alpha,r.beta,r.gamma].every(Number.isFinite)){this.timing.stats.invalidMotion++;return;}
   const now=performance.now(),{t,source}=eventClock(e.timeStamp,now);
   this.timing.stats[source==='event'?'eventClock':'arrivalClock']++;
   const sign=apple?-1:1,accel=[a.x*sign,a.y*sign,a.z*sign],gyro=deviceGyro(r,apple).map(v=>v*Math.PI/180);
   this.timing.enqueue('motion',{t,accel,gyro},now);
  };
  window.addEventListener('devicemotion',this.imuHandler);
  if(typeof this.engine?.setFusedUp!=='function'||!('DeviceOrientationEvent' in window))return;
  this.orientationHandler=e=>{
   if(!this.engine||!this.running||![e.beta,e.gamma].every(Number.isFinite))return;
   const now=performance.now(),{t}=eventClock(e.timeStamp,now),b=e.beta*Math.PI/180,g=e.gamma*Math.PI/180,cb=Math.cos(b);
   this.timing.enqueue('orientation',{t,up:[-cb*Math.sin(g),Math.sin(b),cb*Math.cos(g)]},now);
  };
  window.addEventListener('deviceorientation',this.orientationHandler);
 }
 track(gray,w,h,_ts,rgba,source){
  const f=this.pendingFrame;this.pendingFrame=null;if(this.configurationGuard&&!this.configurationGuard.check())return;const e=this.engine;
  if(!e||!this.running||!f)return;
  const recording=this.opts.recordFrame,collect=recording&&this.opts.recordingActive?.(),motion=collect?[]:null;let up=null;
  if(!this.timing.drain(f,s=>{e.feedImu(s.t/1000,...s.accel,...s.gyro);if(motion)motion.push(s);},s=>{e.setFusedUp?.(...s.up);if(motion)up=s.up;},performance.now())){this.readiness.invalidate('frame timing rejected');return;}
  // The vendor only calls arSetPose after a successful engine process. Wrap
  // the callback for this synchronous call to detect errors without a second solve.
  const api=this.opts.sceneApi,inject=api.arSetPose;let pose=null;
  api.arSetPose=(qx,qy,qz,qw,px,py,pz,state)=>{pose={position:[px,py,pz],quaternion:[qx,qy,qz,qw],state};inject(qx,qy,qz,qw,px,py,pz,state);};
  const started=performance.now();
  try{
   if(!this.readiness.ready)this.poseFilter?.reset();
   super.track(gray,w,h,f.t/1000,rgba,source);
  }finally{api.arSetPose=inject;this.processing.add(performance.now()-started);}
  if(!this.running||this.engine!==e)return;
  // Use raw pose for jump detection, not smoothed pose. The render pose
  // remains the vendor's normal result. Exact vendor confidence/status.
  if(!pose)this.timing.stats.engineRejected++;
  const valid=!!pose&&pose.state===3&&e.getStatus()===2&&e.poseConfidence()===3&&e.trackingReason()===0;
  const raw=pose?{position:[e.posePx(),e.posePy(),e.posePz()],quaternion:[e.poseQx(),e.poseQy(),e.poseQz(),e.poseQw()]}:{};
  this.readiness.frame({time:f.t,valid,...raw,motionAgeMs:this.timing.latest.motionAgeMs});
  this.opts.onProcessedFrame?.({gray,width:w,height:h,time:f.t,pose,ready:this.readiness.ready});
  if(collect)recording({gray,width:w,height:h,time:f.t,motion,up,raw:{...raw,status:e.getStatus(),confidence:e.poseConfidence(),reason:e.trackingReason()},pose,ready:this.readiness.ready,timingSource:this.timing.source});
 }
 stop(){
  if(this.videoCallback!==null)this.video?.cancelVideoFrameCallback?.(this.videoCallback);
  this.videoCallback=null;this.pendingFrame=null;this.readiness.invalidate('stopped');super.stop();
 }
 timingReport(now=performance.now()){return {scheduler:this.scheduler,...this.timing.snapshot(now),readiness:this.readiness.snapshot(),processing:this.processing.snapshot(now)};}
};
