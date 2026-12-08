import {checkAbort,cameraInterrupted,cameraEnded} from './lifecycle.mjs';
// tinyvio via the pinned MIT Viro 1.4.1 session. The scene API adapter
// receives tracking data only; no Viro renderer or React dependency is loaded.
import {ViroArSession,requestDeviceMotionPermission} from './vendor/viro/dist/arSession.js';
import {cameraAvailable} from './camera.mjs';
import {projectionFromIntrinsics} from './math.mjs';
export class SurfaceProvider {
  id='tinyvio';mode='surface';
  constructor({THREE,container}){Object.assign(this,{THREE,container});}
  available(){return cameraAvailable()&&!!globalThis.DeviceMotionEvent;}
  async start(signal){
    checkAbort(signal);
    if(!this.available())throw new Error('Camera and motion sensors are required.');
    // Must run in the user's click handler, before other awaits.
    if(!await requestDeviceMotionPermission())throw new Error('Motion permission denied or unavailable.');
    checkAbort(signal);const T=this.THREE;this.status={state:1,quality:0,confidence:0,reason:0};this.pose=null;this.calibration=null;
    const sceneApi={
      initAR(){},getRootNode(){return 0;},setNodeVisible(){},
      arSetCameraIntrinsics:(fx,fy,cx,cy,width,height)=>{this.calibration={fx,fy,cx,cy,width,height};return true;},
      arSetPose:(qx,qy,qz,qw,px,py,pz,state)=>{this.pose={state,matrix:new T.Matrix4().compose(new T.Vector3(px,py,pz),new T.Quaternion(qx,qy,qz,qw),new T.Vector3(1,1,1)).toArray(),time:performance.now()};}
    };
    const session=new ViroArSession({sceneApi,detectPlanes:true,showCameraBackground:false,hideContentWhenLost:false,
      onStatus:(state,quality,detail)=>{this.status={state,quality,...detail};}});
    this.session=session;
    try{
      await session.start();checkAbort(signal);
      // The pinned session owns the video; attach it to the caller's stage.
      this.video=session.video;
      if(!this.video)throw new Error('Tracking session did not expose its camera.');
      this.video.removeAttribute('style');this.video.className='ar-camera';this.container.prepend(this.video);
      this.videoSize=[this.video.videoWidth,this.video.videoHeight];
      this.orientation=globalThis.screen?.orientation?.angle??globalThis.orientation??0;
    }catch(e){await this.stop();throw e;}
  }
  sample(){
    const T=this.THREE,cal=this.calibration,video=this.video;
    const changed=video&&(video.videoWidth!==this.videoSize?.[0]||video.videoHeight!==this.videoSize?.[1]||(globalThis.screen?.orientation?.angle??globalThis.orientation??0)!==this.orientation);
    const metric=this.status?.confidence===3;
    const valid=!changed&&!cameraInterrupted(video)&&metric&&this.pose?.state===3&&this.status?.state===3&&performance.now()-this.pose.time<500;
    const planes=this.session?.getPlanes()||[];
    let placementMatrix=null;
    if(valid&&cal){
      const hit=this.session.hitTest(cal.width/2,cal.height/2,cal.width,cal.height).find(h=>h.kind!=='featurePoint'&&h.normal[1]>.85);
      if(hit)placementMatrix=new T.Matrix4().compose(new T.Vector3(...hit.position),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...hit.normal).normalize()),new T.Vector3(1,1,1)).toArray();
    }
    return {tracking:changed||cameraEnded(this.video)?'restart required':valid?'tracking':'searching',metric,quality:this.status?.quality??0,confidence:this.status?.confidence,reason:this.status?.reason,planes:planes.length,cameraMatrix:valid?this.pose.matrix:null,projection:cal?projectionFromIntrinsics(cal):null,placementMatrix,videoSize:this.videoSize};
  }
  async stop(){this.session?.stop();this.session=null;this.video=null;this.pose=null;this.calibration=null;}
}
