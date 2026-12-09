import {checkAbort,abortError,cameraInterrupted,cameraEnded} from './lifecycle.mjs';
import {cameraAvailable,openVideo,stopVideo} from './camera.mjs';
import {rigidMatrix,projectionFromIntrinsics} from './math.mjs';
import {cameraIdentity,matchCalibration} from './calibration.mjs';
import {VideoFreshness,screenAngle,CameraConfigurationGuard} from './video-freshness.mjs';
import {validateImageTarget} from './image-target.mjs';
import {ImageFrameLoop} from './image-loop.mjs';
// Image target coordinates are pixels, XY plane, normal +Z. Convert into
// a metre-scaled, centered XZ surface; invert to obtain camera world pose.
export function targetCameraMatrix(T,worldMatrix,width,height,widthMeters){
  if(!rigidMatrix(worldMatrix)||![width,height,widthMeters].every(v=>Number.isFinite(v)&&v>0))return null;
  const m=new T.Matrix4().fromArray(worldMatrix).multiply(new T.Matrix4().makeTranslation(width/2,height/2,0)).multiply(new T.Matrix4().makeRotationX(Math.PI/2));
  const scale=widthMeters/width;
  m.elements[12]*=scale;m.elements[13]*=scale;m.elements[14]*=scale;
  return m.invert().toArray();
}
// The pinned controller copies its pixel-space intrinsics into both the GPU
// tracker and its matching worker when targets are added. Set them beforehand,
// and use our renderer's coordinate convention for the asymmetric projection.
// No vendor modification; this opt-in path is pinned-version-specific.
export function configureImageIntrinsics(controller,calibration,width,height){
 if(controller.tracker||controller.markerDimensions)throw Error('Image intrinsics must be configured before target setup.');
 const {fx,fy,cx,cy}=calibration??{};
 if(![fx,fy,cx,cy,width,height].every(Number.isFinite)||fx<=0||fy<=0||width<=0||height<=0||cx<0||cx>width||cy<0||cy>height||controller.inputWidth!==width||controller.inputHeight!==height)throw Error('Invalid image camera intrinsics.');
 const projection=projectionFromIntrinsics({fx,fy,cx,cy,width,height});
 controller.projectionTransform=[[fx,0,cx],[0,fy,cy],[0,0,1]];
 controller.projectionMatrix=projection;
 return projection;
}
// The vendored controller owns global TF/WebGL caches and offers no full GPU
// disposal API. Isolate that state per session; removing the realm releases
// its global caches without disrupting the game's renderer or image compiler.
export async function createMindARRealm(signal){
 const iframe=document.createElement('iframe');iframe.hidden=true;iframe.title='Local image tracking engine';iframe.setAttribute('aria-hidden','true');
 iframe.src=new URL('./mindar-realm.html',import.meta.url).href;
 let timer,abort;
 try{
  await new Promise((resolve,reject)=>{
   timer=setTimeout(()=>reject(Error('Image tracker failed to load.')),15000);
   abort=()=>reject(abortError());signal?.addEventListener('abort',abort,{once:true});
   iframe.onload=resolve;iframe.onerror=()=>reject(Error('Image tracker failed to load.'));document.body.append(iframe);if(signal?.aborted)abort();
  });
  checkAbort(signal);const Controller=iframe.contentWindow?.ImageTrackingController;if(!Controller)throw Error('Image tracker module unavailable.');return {iframe,Controller,Compiler:iframe.contentWindow.ImageTrackingCompiler};
 }catch(e){iframe.remove();throw e;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);iframe.onload=iframe.onerror=null;}
}
const TARGET_MAX=16*1024*1024;
export async function loadImageTarget(url,signal,{maxBytes=TARGET_MAX,timeout=15000,fetcher=fetch}={}){
 const controller=new AbortController(),cancel=()=>controller.abort(),timer=setTimeout(cancel,timeout);
 signal?.addEventListener('abort',cancel,{once:true});if(signal?.aborted)cancel();
 let reader;
 try{
  const response=await fetcher(url,{signal:controller.signal});if(!response.ok)throw new Error('Compiled image target could not be loaded.');
  if(Number(response.headers.get('content-length'))>maxBytes)throw Error('Compiled image target exceeds size limit.');
  if(!response.body?.getReader){const buffer=await response.arrayBuffer();if(buffer.byteLength>maxBytes)throw Error('Compiled image target exceeds size limit.');return buffer;}
  reader=response.body.getReader();const chunks=[];let size=0;
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>maxBytes)throw Error('Compiled image target exceeds size limit.');chunks.push(value);}
  const buffer=new Uint8Array(size);let offset=0;for(const chunk of chunks){buffer.set(chunk,offset);offset+=chunk.byteLength;}return buffer.buffer;
 }catch(e){if(controller.signal.aborted&&!signal?.aborted)throw Error('Image target loading timed out.');throw e;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',cancel);controller.abort();try{void reader?.cancel().catch(()=>{});}catch{}}
}
export class ImageProvider {
  id='mindar';mode='image';
  constructor({THREE,container,targetUrl,widthMeters=.15,targetIndex=0,calibrationProfile=null}){Object.assign(this,{THREE,container,targetUrl,widthMeters,targetIndex,calibrationProfile});}
  available(){return cameraAvailable();}
  async start(signal){
    checkAbort(signal);
    if(!Number.isFinite(this.widthMeters)||!(this.widthMeters>0)||!Number.isInteger(this.targetIndex)||this.targetIndex<0)throw new Error('Invalid image target width or index.');
    this.configurationInvalidated=false;this.error=null;
    try{
      const buffer=await loadImageTarget(this.targetUrl,signal);
      const manifest=validateImageTarget(buffer);if(this.targetIndex>=manifest.targets)throw Error('Image target index not found.');
      checkAbort(signal);this.video=await openVideo(this.container,signal);checkAbort(signal);
      this.videoSize=[this.video.videoWidth,this.video.videoHeight];
      this.configurationGuard=new CameraConfigurationGuard(this.video,{onChange:()=>this.invalidateConfiguration()});
      const {iframe,Controller}=await createMindARRealm(signal);this.realm=iframe;checkAbort(signal);
      this.trackerGraphics=iframe.contentWindow.imageGraphicsState;
      const controller=new Controller({inputWidth:this.videoSize[0],inputHeight:this.videoSize[1],maxTrack:1});
      this.controller=controller;
      const calibration=matchCalibration(this.calibrationProfile,cameraIdentity(this.video,screenAngle()));
      this.calibrationSource=calibration?'local profile':this.calibrationProfile?'profile mismatch':'estimated';
      if(calibration)configureImageIntrinsics(controller,calibration,...this.videoSize);
      const {dimensions}=controller.addImageTargetsFromBuffer(buffer);
      this.dimensions=dimensions[this.targetIndex];if(!this.dimensions?.every(v=>Number.isFinite(v)&&v>0))throw new Error('Image target index not found.');
      const p=controller.getProjectionMatrix();this.projection=Array.from(p);
      const near=.01,far=100;this.projection[10]=-(far+near)/(far-near);this.projection[14]=-2*far*near/(far-near);
      if(!this.configurationGuard.check())throw Error('Camera configuration changed. Restart AR.');
      controller.dummyRun(this.video);checkAbort(signal);if(!this.configurationGuard.check())throw Error('Camera configuration changed. Restart AR.');if(this.trackerGraphics?.lost())throw Error('Image tracker graphics context lost. Restart AR.');
      this.freshness=new VideoFreshness(this.video,{onInterrupt:()=>this.loop?.reset()});this.freshness.start();
      this.loop=new ImageFrameLoop({controller,video:this.video,freshness:this.freshness,targetIndex:this.targetIndex,THREE:this.THREE,configurationValid:()=>this.configurationGuard?.check()===true,convert:m=>targetCameraMatrix(this.THREE,m,...this.dimensions,this.widthMeters),onError:e=>this.failTracking(String(e?.message??e))});
      controller.worker.addEventListener('error',()=>this.failTracking('Image tracking worker failed. Restart AR.'));
      this.loop.start();
    }catch(e){await this.stop();throw e;}
  }
  invalidateConfiguration(){this.configurationInvalidated=true;if(this.loop)this.failTracking('Camera configuration changed. Restart AR.');}
  failTracking(message){
    if(this.error)return;this.error=message;void this.loop?.stop().catch(()=>{});this.configurationGuard?.stop();this.freshness?.stop();stopVideo(this.video);
  }
  sample(){
    this.configurationGuard?.check();
    if(this.trackerGraphics?.lost()){
      this.failTracking('Image tracker graphics context lost. Restart AR.');
    }
    const interrupted=cameraInterrupted(this.video);if(interrupted)this.freshness?.invalidate('camera interrupted');
    const data=this.loop?.sample(),changed=this.configurationInvalidated||cameraEnded(this.video)||!!this.error;
    if(changed)void this.loop?.stop();
    const valid=!changed&&!interrupted&&data?.cameraMatrix;
    return {tracking:changed?'restart required':valid?'tracking':'searching',metric:!!valid,images:valid?1:0,processedFrames:data?.processedFrames??0,imageTracking:data?{recoveries:data.recoveries,dropped:data.dropped,processing:data.processing}:null,recoveryRevision:data?.recoveries??0,cameraFreshness:data?.freshness??null,cameraMatrix:valid?data.cameraMatrix:null,projection:this.projection,placementMatrix:valid?new this.THREE.Matrix4().toArray():null,videoSize:this.videoSize,calibrationSource:this.calibrationSource,error:this.error};
  }
  async stop(){
    this.configurationGuard?.stop();this.configurationGuard=null;const c=this.controller;this.controller=null;await this.loop?.stop();this.loop=null;this.freshness?.stop();this.freshness=null;
    try{if(c){try{c.dispose();}finally{c.worker?.terminate();}}}finally{this.realm?.remove();this.realm=null;this.trackerGraphics=null;stopVideo(this.video);this.video=null;}
  }
}
