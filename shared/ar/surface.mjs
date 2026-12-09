import {VideoFreshness,videoConfiguration,sameVideoConfiguration,CameraConfigurationGuard} from './video-freshness.mjs';
import {checkAbort,cameraInterrupted,cameraEnded} from './lifecycle.mjs';
// tinyvio via the pinned MIT Viro 1.4.1 session. The scene API adapter
// receives tracking data only; no Viro renderer or React dependency is loaded.
import {ViroArSession,requestDeviceMotionPermission,cameraFromDeviceQuat} from './vendor/viro/dist/arSession.js';
import {cameraAvailable,startCameraSession} from './camera.mjs';
import {projectionFromIntrinsics} from './math.mjs';
import {synchronizedSession} from './synchronized-session.mjs';
import {SquareMarkerDetector,markerCamera} from './marker.mjs';
import {MarkerBridge} from './marker-bridge.mjs';
import {ProcessingWindow} from './performance.mjs';
import {cameraIdentity,matchCalibration} from './calibration.mjs';
const orientationAngle=()=>globalThis.screen?.orientation?.angle??globalThis.orientation??0;
// Resolve only after the camera stream has opened, before WASM configuration.
// The vendor's default path stays intact when the exact local profile does not match.
export class CalibratedViroSession extends ViroArSession {
  constructor(opts,profile){super(opts);this.profile=profile;this.calibrationSource=profile?'profile mismatch':'estimated';}
  processFrame(){if(this.configurationGuard&&!this.configurationGuard.check())return;return super.processFrame();}
  track(...args){if(this.configurationGuard&&!this.configurationGuard.check())return;return super.track(...args);}
  resolveIntrinsics(width,height,delivered){
    const identity=cameraIdentity(this.video,orientationAngle()),c=matchCalibration(this.profile,identity);
    if(!c){this.calibrationSource=this.profile?'profile mismatch':'estimated';return super.resolveIntrinsics(width,height,delivered);}
    this.calibrationSource='local profile';
    return {fx:c.fx*width/identity.width,fy:c.fy*height/identity.height,cx:c.cx*width/identity.width,cy:c.cy*height/identity.height};
  }
}
export const SynchronizedViroSession=synchronizedSession(CalibratedViroSession);
// Viro's hitTest intersects infinite planes. A placement must instead land
// inside the observed boundary (or finite reported extents when no polygon is
// available). Never extrapolate from a single feature point or beyond an edge.
export function boundedPlaneHit(T,hit,planes){
  const finite=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
  if(hit?.kind!=='plane'||!finite(hit.position,3)||!finite(hit.normal,3)||!Number.isFinite(hit.distance)||hit.distance<=0)return false;
  const plane=planes.find(p=>p.id===hit.anchorId);
  if(!plane||!finite(plane.center,3)||!finite(plane.normal,3))return false;
  const normal=new T.Vector3(...plane.normal);
  if(normal.lengthSq()<1e-8||normal.normalize().y<=.85)return false;
  const hitNormal=new T.Vector3(...hit.normal);
  if(hitNormal.lengthSq()<1e-8||hitNormal.normalize().dot(normal)<.99)return false;
  const local=new T.Vector3(...hit.position).sub(new T.Vector3(...plane.center))
    .applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),normal).invert());
  if(Math.abs(local.y)>.02)return false;
  const polygon=plane.polygon;
  if(polygon!==undefined){
    if(!Array.isArray(polygon)||polygon.length<3||!polygon.every(p=>finite(p,2)))return false;
    let inside=false,area=0;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const [x,z]=polygon[i],[a,b]=polygon[j];area+=a*z-x*b;
      if((z>local.z)!==(b>local.z)&&local.x<(a-x)*(local.z-z)/(b-z)+x)inside=!inside;
    }
    return Math.abs(area)>1e-8&&inside;
  }
  return Number.isFinite(plane.width)&&Number.isFinite(plane.height)&&plane.width>0&&plane.height>0&&Math.abs(local.x)<plane.width/2&&Math.abs(local.z)<plane.height/2;
}
export class SurfaceProvider {
  id='tinyvio';mode='surface';
  constructor({THREE,container,calibrationProfile=null,synchronizedTiming=false,markerWidthMeters=null,recorder=null}){Object.assign(this,{THREE,container,calibrationProfile,synchronizedTiming,markerWidthMeters,recorder});if(recorder)this.synchronizedTiming=true;if(markerWidthMeters!==null){if(!Number.isFinite(markerWidthMeters)||markerWidthMeters<.02||markerWidthMeters>1)throw new Error('Marker width must be 2–100 cm.');this.id='marker';this.synchronizedTiming=true;}}
  available(){return cameraAvailable()&&!!globalThis.DeviceMotionEvent;}
  async start(signal){
    checkAbort(signal);
    if(!this.available())throw new Error('Camera and motion sensors are required.');
    // Must run in the user's click handler, before other awaits.
    if(!await requestDeviceMotionPermission())throw new Error('Motion permission denied or unavailable.');
    checkAbort(signal);const T=this.THREE;this.status={state:1,quality:0,confidence:0,reason:0};this.pose=null;this.calibration=null;this.lastMotion=-Infinity;this.configurationInvalidated=false;
    const sceneApi={
      initAR(){},getRootNode(){return 0;},setNodeVisible(){},
      arSetCameraIntrinsics:(fx,fy,cx,cy,width,height)=>{this.calibration={fx,fy,cx,cy,width,height};
        if(this.recorder?.state==='armed'){const s=this.session,v=s?.video;this.recorder.configure({width,height,calibration:this.calibration,cameraFromImu:cameraFromDeviceQuat(orientationAngle()),orientation:orientationAngle(),videoSize:v?[v.videoWidth,v.videoHeight]:null,markerWidthMeters:this.markerWidthMeters,calibrationSource:s?.calibrationSource,tuning:s?.tuning});}
        return true;},
      arSetPose:(qx,qy,qz,qw,px,py,pz,state)=>{this.pose={state,matrix:new T.Matrix4().compose(new T.Vector3(px,py,pz),new T.Quaternion(qx,qy,qz,qw),new T.Vector3(1,1,1)).toArray(),time:performance.now(),generation:this.freshness?.generation,sequence:this.freshness?.sequence};}
    };
    if(this.markerWidthMeters!==null){this.markerBridge=new MarkerBridge(T);this.markerResetSerial=0;this.markerResetBeforeFrame=false;this.markerCost=new ProcessingWindow({budgetMs:12});this.markerDetector=new SquareMarkerDetector();this.markerVisibility=()=>{if(document.hidden)this.markerBridge?.invalidate('page hidden');};globalThis.document?.addEventListener('visibilitychange',this.markerVisibility);}
    const markerOptions=this.markerBridge?{poseSmoothing:false,onProcessedFrame:({gray,width,height,time,pose,ready})=>{
      if(globalThis.document?.hidden){this.markerBridge.invalidate('page hidden');return;}
      const started=performance.now(),corners=this.markerDetector.detect(gray,width,height);
      const matrix=corners&&markerCamera(T,corners,this.calibration,this.markerWidthMeters);
      const vio=ready&&pose?new T.Matrix4().compose(new T.Vector3(...pose.position),new T.Quaternion(...pose.quaternion),new T.Vector3(1,1,1)).toArray():null;
      this.markerResetBeforeFrame=this.markerBridge.resetSerial!==this.markerResetSerial;
      this.markerBridge.update({time,markerCamera:matrix,vioCamera:vio,vioReady:ready});this.markerResetSerial=this.markerBridge.resetSerial;
      this.markerDetectionMs=performance.now()-started;this.markerCost.add(this.markerDetectionMs);
    }}:{};
    if(!this.synchronizedTiming){this.motionListener=e=>{const a=e.accelerationIncludingGravity,r=e.rotationRate;if(a&&r&&[a.x,a.y,a.z,r.alpha,r.beta,r.gamma].every(Number.isFinite)&&!globalThis.document?.hidden)this.lastMotion=performance.now();};globalThis.addEventListener?.('devicemotion',this.motionListener);}
    const Session=this.synchronizedTiming?SynchronizedViroSession:CalibratedViroSession;
    const session=new Session({sceneApi,detectPlanes:true,showCameraBackground:false,hideContentWhenLost:false,...markerOptions,
      onStatus:(state,quality,detail)=>{this.status={state,quality,...detail};},...(this.recorder?{recordingActive:()=>this.recorder.state==='recording'&&!globalThis.document?.hidden,recordFrame:f=>{const v=this.session?.video,c=this.recorder.config;if(c&&((this.configuration&&!sameVideoConfiguration(this.configuration,videoConfiguration(v)))||orientationAngle()!==c.orientation||v?.videoWidth!==c.videoSize?.[0]||v?.videoHeight!==c.videoSize?.[1]||globalThis.document?.hidden||cameraInterrupted(v))){this.recorder.finish('camera configuration or visibility changed');return;}this.recorder.capture({...f,markerReset:this.markerResetBeforeFrame,marker:this.markerBridge?.sample(f.time)});}}:{})},this.calibrationProfile);
    this.session=session;
    try{
      await startCameraSession(session,signal);checkAbort(signal);
      // The pinned session owns the video; attach it to the caller's stage.
      this.video=session.video;
      if(!this.video)throw new Error('Tracking session did not expose its camera.');
      this.video.removeAttribute('style');this.video.className='ar-camera';this.container.prepend(this.video);
      this.videoSize=[this.video.videoWidth,this.video.videoHeight];
      this.orientation=globalThis.screen?.orientation?.angle??globalThis.orientation??0;this.configuration=videoConfiguration(this.video);
      this.configurationGuard=new CameraConfigurationGuard(this.video,{onChange:()=>this.invalidateConfiguration()});session.configurationGuard=this.configurationGuard;
      this.freshness=new VideoFreshness(this.video,{onInterrupt:()=>{this.pose=null;this.session?.readiness?.invalidate('camera interrupted');this.markerBridge?.invalidate('camera interrupted');this.recorder?.finish('camera interrupted');}});this.freshness.start();
    }catch(e){await this.stop();throw e;}
  }
  invalidateConfiguration(){
    if(this.configurationInvalidated)return;this.configurationInvalidated=true;
    this.recorder?.finish('camera configuration changed');void this.stop().catch(()=>{});
  }
  sample(){
    this.configurationGuard?.check();
    if(this.session?.calibrationSource==='local profile'&&!matchCalibration(this.calibrationProfile,cameraIdentity(this.video,orientationAngle())))this.invalidateConfiguration();
    if(this.configurationInvalidated)return {tracking:'restart required',metric:false,cameraMatrix:null,placementMatrix:null,videoSize:this.videoSize,error:'Camera configuration changed. Restart AR.'};
    const T=this.THREE,cal=this.calibration,video=this.video;
    if(cameraInterrupted(video)||globalThis.document?.hidden)this.recorder?.finish('camera configuration or visibility changed');
    const metric=this.status?.confidence===3;
    const now=performance.now(),fresh=this.freshness?.sample(now),timingReady=this.session?.readiness?this.session.readiness.sample(now):true;
    if(cameraInterrupted(video))this.freshness?.invalidate('camera interrupted');
    if(this.session?.readiness&&cameraInterrupted(video))this.session.readiness.invalidate('camera interrupted');
    const motionFresh=this.synchronizedTiming||now-this.lastMotion<=250;
    const valid=fresh?.fresh&&motionFresh&&timingReady&&!cameraInterrupted(video)&&metric&&this.pose?.generation===fresh.generation&&this.pose?.state===3&&this.status?.state===3&&now-this.pose.time<500&&this.pose.matrix.every(Number.isFinite);
    const planes=this.session?.getPlanes()||[];
    let placementMatrix=null;
    if(valid&&cal){
      const hit=this.session.hitTest(cal.width/2,cal.height/2,cal.width,cal.height).find(h=>boundedPlaneHit(T,h,planes));
      if(hit)placementMatrix=new T.Matrix4().compose(new T.Vector3(...hit.position),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...hit.normal).normalize()),new T.Vector3(1,1,1)).toArray();
    }
    const base={tracking:cameraEnded(this.video)?'restart required':valid?'tracking':'searching',metric,quality:this.status?.quality??0,confidence:this.status?.confidence,reason:this.status?.reason,planes:planes.length,timing:this.session?.timingReport?.(now)??null,processedFrames:this.session?.timing?.stats.processed??null,cameraFreshness:fresh??null,motionFresh,calibrationSource:this.session?.calibrationSource??'estimated',cameraMatrix:valid?this.pose.matrix:null,projection:cal?projectionFromIntrinsics(cal):null,placementMatrix,videoSize:this.videoSize};
    if(!this.markerBridge)return base;
    if(!fresh?.fresh||cameraInterrupted(video)||globalThis.document?.hidden)this.markerBridge.invalidate('camera interrupted');
    const {cameraMatrix,...marker}=this.markerBridge.sample(now);
    const tracking=base.tracking==='restart required'?'restart required':cameraMatrix?'tracking':'searching';
    return {...base,tracking,metric:tracking==='tracking',cameraMatrix:tracking==='tracking'?cameraMatrix:null,
      placementMatrix:tracking!=='tracking'?null:marker.state==='marker'?new T.Matrix4().toArray():valid&&placementMatrix?this.markerBridge.transform(placementMatrix):null,
      marker:{...marker,detectionMs:this.markerDetectionMs??null,processing:this.markerCost.snapshot(now),widthMeters:this.markerWidthMeters}};

  }
  async stop(){this.configurationGuard?.stop();this.configurationGuard=null;if(this.motionListener)globalThis.removeEventListener?.('devicemotion',this.motionListener);this.motionListener=null;this.freshness?.stop();this.freshness=null;this.recorder?.finish('session ended');this.session?.stop();if(this.markerVisibility)globalThis.document?.removeEventListener('visibilitychange',this.markerVisibility);this.markerVisibility=null;this.markerBridge?.invalidate();this.markerBridge=null;this.markerCost=null;this.markerDetector=null;this.session=null;this.video=null;this.pose=null;this.calibration=null;}
}
