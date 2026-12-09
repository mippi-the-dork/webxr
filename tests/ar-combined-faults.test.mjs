import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {CameraConfigurationGuard,VideoFreshness} from '../shared/ar/video-freshness.mjs';
import {ImageFrameLoop} from '../shared/ar/image-loop.mjs';
import {BrowserARView} from '../shared/ar/browser-view.mjs';
import {TrackingGate} from '../shared/ar/tracking-gate.mjs';
import {FrameTiming,PoseReadiness} from '../shared/ar/timing.mjs';
import {CalibratedViroSession,SynchronizedViroSession} from '../shared/ar/surface.mjs';
import {ImageProvider} from '../shared/ar/image.mjs';
const identity=new T.Matrix4().toArray(),projection=new T.PerspectiveCamera(45,1,.01,100).projectionMatrix.toArray();
function fixture(){
 const settings={width:640,height:480,deviceId:'rear',facingMode:'environment',zoom:1,resizeMode:'none'};
 const track={getSettings:()=>({...settings})},stream={getVideoTracks:()=>[track]},video=new EventTarget();
 Object.assign(video,{videoWidth:640,videoHeight:480,srcObject:stream});
 return {settings,track,video};
}
test('camera configuration changes latch even between render polls; viewport changes do not',()=>{
 for(const change of ['resolution','aspect','zoom','crop','settings resolution','track replacement']){
  const {video,settings,track}=fixture();let calls=0;const w=new EventTarget(),o=new EventTarget();
  const guard=new CameraConfigurationGuard(video,{window:w,orientation:o,onChange:()=>calls++});
  w.dispatchEvent(new Event('resize'));assert.ok(guard.check());
  const original={...settings};
  switch(change){
   case 'resolution':video.videoWidth=1280;video.videoHeight=960;break;
   case 'aspect':video.videoWidth=480;video.videoHeight=640;break;
   case 'zoom':settings.zoom=2;break;
   case 'crop':settings.resizeMode='crop-and-scale';break;
   case 'settings resolution':settings.width=1280;break;
   case 'track replacement':video.srcObject={getVideoTracks:()=>[{getSettings:track.getSettings}]};break;
  }
  video.dispatchEvent(new Event('resize'));
  video.videoWidth=640;video.videoHeight=480;Object.assign(settings,original);video.srcObject={getVideoTracks:()=>[track]};
  assert.equal(guard.check(),false,change);assert.equal(calls,1);guard.stop();video.dispatchEvent(new Event('resize'));assert.equal(calls,1);
 }
 const {video}=fixture();let changes=0;const guard=new CameraConfigurationGuard(video,{onChange:()=>changes++});guard.stop();video.videoWidth=1280;video.dispatchEvent(new Event('resize'));assert.equal(changes,0);
});
test('image worker results are discarded if camera changes mid-solve',async()=>{
 let now=100,seq=1,valid=true,release,disposed=0,loads=0,tracks=0,scheduled=0;
 const loop=new ImageFrameLoop({THREE:T,video:{},targetIndex:0,now:()=>now,requestFrame:()=>++scheduled,cancelFrame(){},configurationValid:()=>valid,
  freshness:{sample:()=>({fresh:true,generation:0,sequence:seq,ageMs:0})},
  controller:{inputLoader:{loadInput:()=>{loads++;return {dispose(){disposed++;}};}},_detectAndMatch:()=>new Promise(r=>release=r),_trackAndUpdate:async()=>{tracks++;return []},getWorldMatrix:()=>identity},convert:()=>identity});
 loop.running=true;
 const pending=loop.step();assert.equal(loads,1);
 valid=false;release({targetIndex:0,modelViewTransform:[]});await pending;
 assert.equal(tracks,0);assert.equal(disposed,1);assert.equal(loop.processedFrames,0);assert.equal(loop.sample().cameraMatrix,null);
 seq++;now+=33;await loop.step();assert.equal(loads,1);assert.equal(loop.running,false);
 await loop.stop();
});
test('surface solve entry points reject changed camera before touching deleted engine',()=>{
 for(const Type of [CalibratedViroSession,SynchronizedViroSession]){
  const s=new Type({sceneApi:{}});s.configurationGuard={check:()=>false};
  s.running=true;s.engine=new Proxy({},{get(){assert.fail('engine touched after configuration invalidation');}});
  s.processFrame();s.track(new Uint8Array(4),2,2,0);if(s.captureFrame)s.captureFrame(1,100,99);
 }
});
test('camera, sensor and graphics interruptions do not expose pose or placement even when restored out of order',()=>{
 let now=1000,stops=0,config=true,mode='tracking',lost=false;
 const canvas=new EventTarget();Object.assign(canvas,{clientWidth:300,clientHeight:600});
 const doc=new EventTarget(),video={requestVideoFrameCallback:()=>1,cancelVideoFrameCallback(){}},fresh=new VideoFreshness(video,{document:doc,now:()=>now});fresh.start();
 const timing=new FrameTiming(),ready=new PoseReadiness(),gate=new TrackingGate();
 let key=0;
 const frame=()=>{now+=33;fresh.observe(++key,now);timing.enqueue('motion',{t:now-1,accel:[0,9.81,0],gyro:[0,0,0]},now);const f=timing.frame(key,now,now);timing.drain(f,()=>{},()=>{},now);return ready.frame({time:now,valid:true,position:[0,0,0],quaternion:[0,0,0,1],motionAgeMs:1});};
 const provider={stop(){stops++;fresh.stop();},sample(){return {tracking:config&&fresh.sample().fresh&&ready.sample(now)?mode:'searching',metric:true,cameraMatrix:identity,placementMatrix:identity,projection,videoSize:[640,480]};}};
 const renderer={getContext:()=>({isContextLost:()=>lost}),setSize(){}};
 const view=new BrowserARView({THREE:T,canvas,renderer,provider});frame();frame();frame();
 assert.ok(gate.update(view.sample(),true).canInteract);
 const noPose=s=>{assert.equal(s.cameraMatrix,null);assert.equal(s.placementMatrix,null);assert.equal(s.ray,null);assert.equal(s.metric,false);assert.equal(gate.update(s,true).canInteract,false);};
 // Both camera and motion stale, while the provider maliciously retains a matrix.
 now+=1000;noPose(view.sample());config=false;noPose(view.sample());
 lost=true;canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));noPose(view.sample());assert.equal(stops,1);
 // Restore graphics first, then camera configuration and valid motion.
 lost=false;canvas.dispatchEvent(new Event('webglcontextrestored'));config=true;fresh.start();frame();frame();frame();noPose(view.sample());
 assert.equal(view.sample().tracking,'restart required');assert.equal(stops,1);
 // A brand new view can render; confirmation is still required by the placed board gate.
 const replacement=new BrowserARView({THREE:T,canvas,renderer,provider});assert.ok(replacement.sample().ray);
 assert.ok(gate.update(replacement.sample(),true).needsConfirmation);assert.equal(gate.confirm(),true);assert.ok(gate.update(replacement.sample(),true).canInteract);fresh.stop();
});
test('compositor clears stale pose for malformed projection and invalid dimensions',()=>{
 const canvas={clientWidth:320,clientHeight:480},renderer={setSize(){}};
 let p=projection,v=[640,480];
 const provider={sample:()=>({tracking:'tracking',metric:true,cameraMatrix:identity,placementMatrix:identity,projection:p,videoSize:v})};
 const view=new BrowserARView({THREE:T,canvas,renderer,provider});assert.ok(view.sample().ray);
 for(const [proj,size] of [[projection,[0,480]],[new Array(16).fill(0),[640,480]],[projection.map((x,i)=>i===0?NaN:x),[640,480]]]){
  p=proj;v=size;const s=view.sample();assert.equal(s.tracking,'searching');assert.equal(s.metric,false);assert.equal(s.cameraMatrix,null);assert.equal(s.placementMatrix,null);assert.equal(s.ray,null);
 }
});
test('provider invalidation releases camera resources and cannot revive on restore',async()=>{
 const {SurfaceProvider}=await import('../shared/ar/surface.mjs');
 const {video,settings,track}=fixture();let stopped=0,videoRemoved=0,loopStopped=0,ended=0;
 track.stop=()=>ended++;video.srcObject.getTracks=()=>[track];video.pause=()=>{};video.remove=()=>videoRemoved++;
 const image=new ImageProvider({THREE:T,container:null,targetUrl:'fixture'});
 image.video=video;image.loop={stop:async()=>{loopStopped++;},sample:()=>({cameraMatrix:identity})};
 image.configurationGuard=new CameraConfigurationGuard(video,{onChange:()=>image.invalidateConfiguration()});
 settings.zoom=2;video.dispatchEvent(new Event('resize'));assert.equal(ended,1);assert.equal(videoRemoved,1);
 settings.zoom=1;assert.equal(image.sample().tracking,'restart required');assert.equal(image.sample().cameraMatrix,null);assert.ok(loopStopped>=1);
 const v=fixture();const surface=new SurfaceProvider({THREE:T,container:null});
 surface.video=v.video;surface.session={stop:()=>stopped++};
 surface.configurationGuard=new CameraConfigurationGuard(v.video,{onChange:()=>surface.invalidateConfiguration()});
 v.settings.width=1280;v.video.dispatchEvent(new Event('resize'));assert.equal(stopped,1);
 v.settings.width=640;assert.equal(surface.sample().tracking,'restart required');assert.equal(surface.sample().cameraMatrix,null);await surface.stop();assert.equal(stopped,1);
});
test('orientation changes are latched even if screen returns to original angle before polling',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'screen'),orientation=new EventTarget();orientation.angle=0;
 Object.defineProperty(globalThis,'screen',{configurable:true,value:{orientation}});
 try{const {video}=fixture();let count=0;const guard=new CameraConfigurationGuard(video,{onChange:()=>count++});orientation.angle=90;orientation.dispatchEvent(new Event('change'));orientation.angle=0;assert.equal(guard.check(),false);assert.equal(count,1);guard.stop();}
 finally{if(old)Object.defineProperty(globalThis,'screen',old);else delete globalThis.screen;}
});
