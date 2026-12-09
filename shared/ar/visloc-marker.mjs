// Opt-in lab provider. Requires locally installed, pinned research WASM package.
// Phone extrinsic translation is unknown; zero is an explicit approximation.
import {openVideo,stopVideo,cameraAvailable} from './camera.mjs';
import {checkAbort,cameraInterrupted,cameraEnded} from './lifecycle.mjs';
import {CameraConfigurationGuard,VideoFreshness,screenAngle} from './video-freshness.mjs';
import {cameraIdentity,matchCalibration} from './calibration.mjs';
import {projectionFromIntrinsics} from './math.mjs';
import {eventClock} from './timing.mjs';
import {markerCamera} from './marker.mjs';
import {requestDeviceMotionPermission,deviceGyro} from './vendor/viro/dist/arSession.js';
import {VislocWorkerSession} from '../../tools/ar-visloc-worker-session.mjs';
import {VislocStreamInput} from '../../tools/ar-visloc-stream-input.mjs';
import {VislocHybridCore} from '../../tools/ar-visloc-hybrid-core.mjs';
const workerUrl=new URL('../../tools/ar-visloc-stream-worker.mjs',import.meta.url);
export const vislocPackageUrl=new URL('../../pkg/visloc_wasm_bg.wasm',import.meta.url);
export async function vislocInstalled(){
 try{const r=await fetch(vislocPackageUrl,{method:'HEAD',cache:'no-store'});return r.ok&&r.headers.get('content-type')?.includes('application/wasm');}catch{return false;}
}
export function phoneRig(T,cal,angle){
 const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().set(c,-s,0,0,-s,-c,0,0,0,0,-1,0,0,0,0,1));
 return {...cal,distortion:[0,0,0,0],imuFromCamera:[q.w,q.x,q.y,q.z,0,0,0],imuRateHz:60,frameRateHz:30,accelNoise:.0144,gyroNoise:.0072,accelBiasWalk:2.1e-5,gyroBiasWalk:5.1e-6};
}
export class VislocMarkerProvider{
 id='visloc-marker';mode='surface';
 constructor({THREE,container,calibrationProfile,markerWidthMeters=.15,recorder=null}){
  if(!Number.isFinite(markerWidthMeters)||markerWidthMeters<.02||markerWidthMeters>1)throw Error('Marker width must be 2–100 cm.');
  Object.assign(this,{THREE,container,calibrationProfile,markerWidthMeters,recorder});this.running=false;this.error=null;this.processed=0;this.key=0;this.pending=null;this.busy=false;this.lastMotion=-Infinity;this.interrupted=false;this.motionStarted=false;this.motionClock=null;this.sensorStats={events:0,accepted:0,rejected:0,invalid:0,maxEventGapMs:0,maxEventDelayMs:0,maxAcceptedGapMs:0,maxCaptureMs:0,maxMarkerMs:0,maxRecordResultMs:0};this.lastMotionArrival=null;this.failureTiming=null;this.recovery=null;this.recoveryCount=0;this.epoch=0;this.lastRecovery=null;
 }
 available(){return cameraAvailable()&&!!globalThis.DeviceMotionEvent&&!!globalThis.Worker;}
 async start(signal){
  checkAbort(signal);if(!this.available())throw Error('Camera, motion and workers are required.');
  if(!await requestDeviceMotionPermission())throw Error('Motion permission denied or unavailable.');
  checkAbort(signal);
  try{
   if(!await vislocInstalled())throw Error('Experimental visloc WASM package is not installed.');
   checkAbort(signal);this.video=await openVideo(this.container,signal);checkAbort(signal);
   const v=this.video,identity=cameraIdentity(v,screenAngle()),c=matchCalibration(this.calibrationProfile,identity);
   if(!c)throw Error('Visloc requires an exact matching local camera calibration.');
   const ratio=Math.min(1,480/Math.max(v.videoWidth,v.videoHeight)),width=Math.round(v.videoWidth*ratio),height=Math.round(v.videoHeight*ratio);
   this.calibration={width,height,fx:c.fx*width/v.videoWidth,fy:c.fy*height/v.videoHeight,cx:c.cx*width/v.videoWidth,cy:c.cy*height/v.videoHeight};
   this.videoSize=[v.videoWidth,v.videoHeight];this.projection=projectionFromIntrinsics(this.calibration);
   this.canvas=document.createElement('canvas');this.canvas.width=width;this.canvas.height=height;this.ctx=this.canvas.getContext('2d',{willReadFrequently:true});if(!this.ctx)throw Error('Cannot read camera pixels.');
   this.core=new VislocHybridCore(this.THREE);
   this.session=new VislocWorkerSession(()=>new Worker(workerUrl,{type:'module'}));
   this.guard=new CameraConfigurationGuard(v,{onChange:()=>this.fail('Camera configuration changed. Restart AR.')});
   this.visibility=()=>{if(document.hidden)this.fail('Page hidden. Restart AR.');};document.addEventListener('visibilitychange',this.visibility);
   this.abort=()=>this.fail('Startup canceled');signal?.addEventListener('abort',this.abort,{once:true});this.signal=signal;
   const rig=phoneRig(this.THREE,this.calibration,screenAngle());this.rig=rig;await this.session.start(rig,{detectMarker:true});checkAbort(signal);if(this.error)throw Error(this.error);
   this.recorder?.configure(rig,this.markerWidthMeters);this.input=new VislocStreamInput(this.session,{onSubmit:(...args)=>this.recorder?.submit(...args)});this.running=true;this.startedAt=performance.now();
   this.fresh=new VideoFreshness(v,{maxAge:250,onInterrupt:reason=>{if(this.running)this.interrupt(reason);},onDelivery:d=>{try{this.captureDelivery(d);}catch(e){this.fail(e.message);}}});this.fresh.start();
   const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
   this.motion=e=>{if(!this.running)return;const now=performance.now(),stats=this.sensorStats;stats.events++;if(this.lastMotionArrival!==null)stats.maxEventGapMs=Math.max(stats.maxEventGapMs,now-this.lastMotionArrival);this.lastMotionArrival=now;const a=e.accelerationIncludingGravity,r=e.rotationRate;if(!a||!r||![a.x,a.y,a.z,r.alpha,r.beta,r.gamma].every(Number.isFinite)){stats.invalid++;return;}
    const {t,source}=eventClock(e.timeStamp,now),sign=apple?-1:1;stats.maxEventDelayMs=Math.max(stats.maxEventDelayMs,now-t);
    try{if(this.recovery){if(this.motionClock&&source!==this.motionClock){this.fail('Motion clock changed. Restart AR.');return;}if(now-t<=120&&(!this.recovery.lastMotion||t>this.recovery.lastMotion.t)){this.recovery.lastMotion={t,source};}return;}if(this.motionClock&&source!==this.motionClock){this.fail('Motion clock changed. Restart AR.');return;}this.motionClock=source;if(this.motionStarted&&t-this.lastMotion>120){this.beginRecovery('motion gap');return;}if(this.input.motion(t,deviceGyro(r,apple).map(x=>x*Math.PI/180),[a.x*sign,a.y*sign,a.z*sign])){if(this.motionStarted)stats.maxAcceptedGapMs=Math.max(stats.maxAcceptedGapMs,t-this.lastMotion);stats.accepted++;this.lastMotion=t;this.motionStarted=true;}else stats.rejected++;this.pump();}catch(e){this.fail(e.message);}
   };
   window.addEventListener('devicemotion',this.motion);this.tick();
  }catch(e){this.stop();throw e;}
 }
 tick(){
  if(!this.running)return;
  if(!this.guard.check()||cameraEnded(this.video)){this.fail('Camera ended or changed. Restart AR.');return;}
  const now=performance.now(),s=this.fresh.sample(now);
  if(!this.running)return;
  if(this.recovery){this.pollRecovery(now,s);if(this.running)this.raf=requestAnimationFrame(()=>{try{this.tick();}catch(e){this.fail(e.message);}});return;}
  if(!this.motionStarted&&now-this.startedAt>3000){this.fail('No motion samples. Restart AR.');return;}
  if(this.session.state!=='ready'){this.fail('Worker stopped. Restart AR.');return;}
  if(cameraInterrupted(this.video)){this.interrupt('camera interrupted');}
  else if(this.motionStarted&&now-this.lastMotion>120){this.beginRecovery('motion interrupted');}
  if(this.running)this.raf=requestAnimationFrame(()=>{try{this.tick();}catch(e){this.fail(e.message);}});
 }
 captureDelivery(d){
  if(!this.running||this.recovery||this.busy||!this.motionStarted||d.sequence===this.key)return;
  if(!this.guard.check()||cameraEnded(this.video))return;
  if(cameraInterrupted(this.video)){this.interrupt('camera interrupted');return;}
  const now=performance.now();
  if(now-this.lastMotion>120){this.beginRecovery('motion interrupted');return;}
  if(now-d.time>250)return;
  const t=d.source==='capture metadata'?d.time:d.arrival,source=d.source==='capture metadata'?'capture metadata':'callback arrival';
  if(this.captureClock&&this.captureClock!==source){this.fail('Camera clock changed. Restart AR.');return;}
  this.captureClock=source;this.key=d.sequence;
  if(this.input.origin===null||t<this.input.origin)return;
  const captureStarted=performance.now(),{width,height}=this.calibration;this.ctx.drawImage(this.video,0,0,width,height);const rgba=this.ctx.getImageData(0,0,width,height).data,gray=new Uint8Array(width*height);
  for(let i=0,j=0;i<gray.length;i++,j+=4)gray[i]=(77*rgba[j]+150*rgba[j+1]+29*rgba[j+2])>>8;
  this.sensorStats.maxCaptureMs=Math.max(this.sensorStats.maxCaptureMs,performance.now()-captureStarted);
  this.sensorStats.captureDeliveries=(this.sensorStats.captureDeliveries??0)+1;
  this.sensorStats.maxDeliveryToReadMs=Math.max(this.sensorStats.maxDeliveryToReadMs??0,captureStarted-d.arrival);
  this.sensorStats.captureSource=source;
  this.pending={t,gray,generation:d.generation,revision:this.core.revision};this.pump();
 }
 async pump(){
  if(!this.running||this.recovery||this.busy||!this.pending)return;
  const f=this.pending,now=performance.now();if(now-f.t>250){this.pending=null;return;}
  if(this.input.lastSent<f.t&&!this.input.imu.some(s=>s.t>=f.t))return;
  this.pending=null;this.busy=true;const epoch=this.epoch;
  try{
   const out=await this.input.frame(f.t,f.gray);
   if(!this.running||epoch!==this.epoch||this.recovery||!out||!this.guard.check()||cameraInterrupted(this.video)||document.hidden||this.fresh.generation!==f.generation||this.core.revision!==f.revision||performance.now()-this.lastMotion>120)return;
   const markerStarted=performance.now(),corners=out.result.markerCorners,marker=corners&&markerCamera(this.THREE,corners,this.calibration,this.markerWidthMeters);
   this.sensorStats.maxMarkerMs=Math.max(this.sensorStats.maxMarkerMs,performance.now()-markerStarted);this.sensorStats.maxWorkerMarkerMs=Math.max(this.sensorStats.maxWorkerMarkerMs??0,out.result.markerMs);
   const fusion=this.core.update({time:f.t,result:out.result,markerCamera:marker,motionLeadMs:out.motionLeadMs});const recordStarted=performance.now();this.recorder?.result(out.capture,out.result,fusion);this.sensorStats.maxRecordResultMs=Math.max(this.sensorStats.maxRecordResultMs,performance.now()-recordStarted);this.processed++;
  }catch(e){if(this.running&&epoch===this.epoch){if(e.code==='VISLOC_LATE'||e.message==='capture result stale')this.beginRecovery('late frame');else this.fail(e.message);}}
  finally{if(epoch===this.epoch)this.busy=false;}
 }
 sample(){
  if(this.running)this.guard.check();
  const now=performance.now(),fresh=this.fresh?.sample(now);
  if(this.running&&!this.recovery&&this.motionStarted&&now-this.lastMotion>120)this.beginRecovery('motion interrupted');
  const s=this.running&&!this.recovery&&fresh?.fresh&&now-this.lastMotion<=120&&!cameraInterrupted(this.video)?this.core.sample(now):null;
  const {cameraMatrix,...marker}=s??{};
  return {tracking:this.error?'restart required':cameraMatrix?'tracking':'searching',error:this.error,recovering:!!this.recovery,metric:!!cameraMatrix,cameraMatrix:cameraMatrix??null,placementMatrix:cameraMatrix&&marker.state==='marker'?new this.THREE.Matrix4().toArray():null,projection:this.projection,videoSize:this.videoSize,calibrationSource:'local profile; approximate phone extrinsics',processedFrames:this.processed,cameraFreshness:fresh,marker:s?marker:null,recoveryRevision:this.core?.revision??0,vislocTiming:{...this.sensorStats,recordSubmitMaxMs:this.input?.recordSubmitMaxMs??0,recordSubmitCount:this.input?.recordSubmitCount??0,motionAgeMs:this.motionStarted?Math.max(0,now-this.lastMotion):null,workerTurnaroundMaxMs:this.session?.maxTurnaroundMs??0,lastWorkerResponse:this.session?.lastResponse??null,recoveryCount:this.recoveryCount,lastRecovery:this.lastRecovery,failure:this.failureTiming}};
 }
 beginRecovery(reason){
  if(!this.running||this.recovery)return;
  if(this.recoveryCount>=3){this.fail('Repeated tracking interruptions. Restart AR.');return;}
  this.recoveryCount++;this.epoch++;this.pending=null;this.busy=false;this.core.invalidate(reason);this.recorder?.finish(reason);const previous=this.session?.lastResponse??null;this.input?.stop();this.session?.stop();this.lastRecovery={reason,attempt:this.recoveryCount,previousResponse:previous};this.recovery={since:performance.now(),lastMotion:null,starting:false};
 }
 pollRecovery(now,fresh){
  const r=this.recovery;if(!r)return;
  if(now-r.since>3000){this.fail('Tracking recovery timed out. Restart AR.');return;}
  if(r.starting||!fresh.fresh||!r.lastMotion||now-r.lastMotion.t>120||cameraInterrupted(this.video))return;
  r.starting=true;const epoch=this.epoch;
  void (async()=>{try{
   const replacement=new VislocWorkerSession(()=>new Worker(workerUrl,{type:'module'}));this.session=replacement;await replacement.start(this.rig,{detectMarker:true});
   if(!this.running||epoch!==this.epoch||this.recovery!==r)return;
   if(!this.guard.check()||document.hidden)return;
   const now=performance.now();if(now-r.since>3000){this.fail('Tracking recovery timed out. Restart AR.');return;}
   if(!r.lastMotion||now-r.lastMotion.t>120||!this.fresh.sample(now).fresh||cameraInterrupted(this.video)){replacement.stop();r.starting=false;return;}
   this.input=new VislocStreamInput(replacement);this.motionStarted=false;this.lastMotion=-Infinity;this.motionClock=r.lastMotion.source;this.startedAt=performance.now();this.key=this.fresh.sequence;this.recovery=null;this.lastRecovery.completed=true;
  }catch(e){if(this.running&&epoch===this.epoch)this.fail('Tracking recovery failed: '+e.message);}})();
 }
 interrupt(reason){if(this.running&&!this.recovery)this.beginRecovery(reason);}
 fail(reason){if(!this.failureTiming){const now=performance.now();this.failureTiming={reason,motionAgeMs:this.motionStarted?now-this.lastMotion:null,motionArrivalAgeMs:this.lastMotionArrival===null?null:now-this.lastMotionArrival,busy:this.busy,processed:this.processed,recording:this.recorder?.state??'off'};}this.recorder?.finish(reason);this.error=reason;this.stop();}
 stop(){
  this.recorder?.finish('session ended');this.running=false;this.epoch++;this.recovery=null;this.pending=null;if(this.raf!=null)cancelAnimationFrame(this.raf);this.raf=null;
  this.signal?.removeEventListener('abort',this.abort);if(this.motion)window.removeEventListener('devicemotion',this.motion);if(this.visibility)document.removeEventListener('visibilitychange',this.visibility);
  this.guard?.stop();this.fresh?.stop();this.input?.stop();this.session?.stop();this.core?.invalidate('stopped');stopVideo(this.video);this.video=null;this.ctx=null;this.canvas=null;
 }
}
