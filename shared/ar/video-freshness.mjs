// Distinguish delivered camera images from video playback time and tracker polls.
// No inferred frames from currentTime. A frozen frame must never authorize input.
// Prefer exposure metadata when available. Presentation time is not exposure
// time, but can expose delayed delivery. Never invent a device clock offset.
export function deliveredFrameTime(now,meta={}){
 for(const [key,source] of [['captureTime','capture metadata'],['presentationTime','presentation metadata']]){
  const t=meta[key];
  if(Number.isFinite(t)&&t>=0&&t<=now)return {time:t,source};
 }
 return {time:now,source:'callback arrival'};
}
export class VideoFreshness {
 constructor(video,{now=()=>performance.now(),requestFrame=fn=>requestAnimationFrame(fn),cancelFrame=id=>cancelAnimationFrame(id),document=globalThis.document,maxAge=500,onInterrupt=()=>{},onDelivery=null}={}){
  Object.assign(this,{video,now,requestFrame,cancelFrame,document,maxAge,onInterrupt,onDelivery});this.sequence=0;this.generation=0;this.lastTime=-Infinity;this.lastKey=null;this.count=0;this.running=false;this.interrupted=true;this.staleDeliveries=0;this.clockRejected=0;this.timeSource=null;
 }
 start(){
  if(this.running)return;this.running=true;this.visibility=()=>{if(this.document?.hidden)this.invalidate('page hidden');};this.document?.addEventListener('visibilitychange',this.visibility);
  this.schedule();
 }
 schedule(){
  if(!this.running)return;
  const v=this.video;
  if(typeof v.requestVideoFrameCallback==='function'){
   this.scheduler='video callback';this.handle=v.requestVideoFrameCallback((now,meta)=>{this.handle=null;if(!this.running)return;this.observe(meta.presentedFrames??meta.mediaTime,now,deliveredFrameTime(now,meta));this.schedule();});
  }else{
   this.scheduler='video frame counter';this.handle=this.requestFrame(now=>{this.handle=null;if(!this.running)return;const n=v.getVideoPlaybackQuality?.().totalVideoFrames;if(Number.isFinite(n)&&n>0)this.observe(n,now);this.schedule();});
  }
 }
 observe(key,now=this.now(),delivery={time:now,source:'callback arrival'}){
  if(!this.running||this.document?.hidden||!Number.isFinite(key)||!Number.isFinite(now))return;
  if(this.lastKey!==null&&key<this.lastKey){this.invalidate('camera counter reset');this.lastKey=null;}
  if(key===this.lastKey)return;
  this.lastKey=key;
  const {time,source}=delivery;
  if(!Number.isFinite(time)||time>now||time<0){
   this.clockRejected++;this.invalidate('camera timestamp rejected');return;
  }
  if(now-time>this.maxAge){this.staleDeliveries++;this.invalidate('delayed camera frame');return;}
  if(!this.interrupted&&time<=this.lastTime){this.clockRejected++;this.invalidate('camera timestamp rejected');return;}
  if(now-this.lastTime>this.maxAge&&!this.interrupted)this.invalidate('camera frozen');
  if(!this.running)return;
  this.lastTime=time;this.timeSource=source;this.sequence++;this.count++;this.interrupted=false;
  // Optional synchronous consumer of distinct, fresh delivered frames.
  if(this.count>=2)this.onDelivery?.({sequence:this.sequence,generation:this.generation,time,source,arrival:now});
 }
 invalidate(reason){
  if(!this.interrupted){this.generation++;this.onInterrupt(reason);}
  this.lastTime=-Infinity;this.count=0;this.interrupted=true;
 }
 sample(now=this.now()){
  if(!this.running||this.document?.hidden||now-this.lastTime>this.maxAge)this.invalidate('camera frame stale');
  return {fresh:!this.interrupted&&this.count>=2,sequence:this.sequence,generation:this.generation,ageMs:Number.isFinite(this.lastTime)?Math.max(0,now-this.lastTime):null,scheduler:this.scheduler,timeSource:this.timeSource,staleDeliveries:this.staleDeliveries,clockRejected:this.clockRejected};
 }
 stop(){
  if(!this.running)return;this.running=false;this.document?.removeEventListener('visibilitychange',this.visibility);
  if(this.handle!=null){if(this.scheduler==='video callback')this.video.cancelVideoFrameCallback?.(this.handle);else this.cancelFrame(this.handle);}this.handle=null;this.invalidate('stopped');
 }
}
export const screenAngle=()=>globalThis.screen?.orientation?.angle??globalThis.orientation??0;
export function videoConfiguration(video){
 const track=video?.srcObject?.getVideoTracks?.()[0],s=track?.getSettings?.()??{};
 return [video?.videoWidth,video?.videoHeight,screenAngle(),s.deviceId??null,s.facingMode??null,Number.isFinite(s.zoom)?s.zoom:null,s.width??null,s.height??null,s.resizeMode??null];
}
export function sameVideoConfiguration(a,b){return !!a&&!!b&&a.length===b.length&&a.every((v,i)=>v===b[i]);}

// Optical configuration must remain fixed for a calibrated session. Listen to
// changes even between render polls, and check again at every solver boundary.
// A viewport resize alone is not a camera configuration change.
export class CameraConfigurationGuard{
 constructor(video,{onChange=()=>{},orientation=globalThis.screen?.orientation,window=globalThis.window}={}){
  Object.assign(this,{video,onChange,orientation,window});this.initial=videoConfiguration(video);
  this.track=video?.srcObject?.getVideoTracks?.()[0];this.invalidated=false;this.stopped=false;
  this.changed=()=>this.check();
  video?.addEventListener?.('resize',this.changed);
  orientation?.addEventListener?.('change',this.changed);
  window?.addEventListener?.('orientationchange',this.changed);
 }
 check(){
  if(this.invalidated||this.stopped)return false;
  const track=this.video?.srcObject?.getVideoTracks?.()[0];
  if(track!==this.track||!sameVideoConfiguration(this.initial,videoConfiguration(this.video))){
   this.invalidated=true;this.stop();this.onChange();return false;
  }
  return true;
 }
 stop(){
  if(this.stopped)return;this.stopped=true;
  this.video?.removeEventListener?.('resize',this.changed);
  this.orientation?.removeEventListener?.('change',this.changed);
  this.window?.removeEventListener?.('orientationchange',this.changed);
 }
}
