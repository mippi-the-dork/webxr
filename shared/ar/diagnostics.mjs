// Bounded, local-only telemetry. No images, IMU values, storage or uploads.
export function capabilityReport(env=globalThis){
 const n=env.navigator||{};
 return {secure:!!env.isSecureContext,camera:!!n.mediaDevices?.getUserMedia,motion:!!env.DeviceMotionEvent,motionPermission:typeof env.DeviceMotionEvent?.requestPermission==='function',orientation:!!env.DeviceOrientationEvent,webXR:!!n.xr,wasm:typeof env.WebAssembly==='object',videoFrame:typeof env.VideoFrame==='function',worker:typeof env.Worker==='function',webgl2:typeof env.WebGL2RenderingContext==='function',userAgent:n.userAgent||'unknown'};
}
export class ARDiagnostics{
 constructor({provider,now=performance.now(),capabilities=capabilityReport()}={}){Object.assign(this,{provider,capabilities,now,start:now,last:now,frames:0,tracked:0,losses:0,recoveries:0,motionEvents:0,orientationEvents:0,transitions:[],intervals:[],firstTrackingMs:null,cameraReadyMs:null,trackingAcquisitionMs:null,lostAt:null,recoveryMaxMs:null,state:'starting',maxPlanes:0,placementFrames:0,errors:[],taps:0});}
 cameraReady(now=performance.now()){this.cameraReadyMs=now-this.start;this.event("camera ready","",now);}
 event(kind,detail='',now=performance.now()){
  this.transitions.push({atMs:Math.round(now-this.start),kind,detail:String(detail)});if(this.transitions.length>100)this.transitions.shift();
 }
 frame(sample,now=performance.now()){
  if(this.frames){const ms=now-this.last;if(ms>0&&Number.isFinite(ms)){this.intervals.push(ms);if(this.intervals.length>600)this.intervals.shift();}}
  this.last=now;this.frames++;
  const next=sample?.tracking||'searching';if(next==='tracking'){this.tracked++;if(this.firstTrackingMs===null){this.firstTrackingMs=now-this.start;if(this.cameraReadyMs!==null)this.trackingAcquisitionMs=Math.max(0,this.firstTrackingMs-this.cameraReadyMs);}else if(this.state!=='tracking'){this.recoveries++;if(this.lostAt!==null)this.recoveryMaxMs=Math.max(this.recoveryMaxMs??0,now-this.lostAt);this.lostAt=null;}}
  else if(this.state==='tracking'){this.losses++;this.lostAt=now;}
  if(next!==this.state){this.event('tracking',next,now);this.state=next;}
  if(next==='tracking'&&sample?.placementMatrix)this.placementFrames++;
  this.maxPlanes=Math.max(this.maxPlanes,sample?.planes||0);this.lastSample={tracking:next,metric:!!sample?.metric,confidence:sample?.confidence??null,quality:sample?.quality??null,reason:sample?.reason??null,videoSize:sample?.videoSize??null,calibrationSource:sample?.calibrationSource??null,processedFrames:sample?.processedFrames??null,cameraFreshness:sample?.cameraFreshness??null,imageTracking:sample?.imageTracking??null,timing:sample?.timing??null,marker:sample?.marker??null};
 }
 error(message,now=performance.now()){this.errors.push(String(message));if(this.errors.length>20)this.errors.shift();this.event('error',message,now);}
 snapshot(now=performance.now()){
  const t=[...this.intervals].sort((a,b)=>a-b),mean=t.length?t.reduce((a,b)=>a+b,0)/t.length:null;
  return {schema:1,provider:this.provider,capabilities:this.capabilities,durationMs:Math.round(now-this.start),frames:this.frames,trackedFrames:this.tracked,trackingPercent:this.frames?100*this.tracked/this.frames:null,firstTrackingMs:this.firstTrackingMs,trackingAcquisitionMs:this.trackingAcquisitionMs,recoveryMaxMs:this.recoveryMaxMs,losses:this.losses,recoveries:this.recoveries,renderFps:mean?1000/mean:null,frameP95Ms:t.length?t[Math.floor(.95*(t.length-1))]:null,maxPlanes:this.maxPlanes,placementFrames:this.placementFrames,motionEvents:this.motionEvents,orientationEvents:this.orientationEvents,taps:this.taps,lastSample:this.lastSample??null,errors:[...this.errors],events:[...this.transitions],note:'Timing measures rendered browser frames, not sensor or tracker accuracy. No drift or physical accuracy is measured without a reference.'};
 }
}
