import {checkAbort,cameraInterrupted,cameraEnded} from './lifecycle.mjs';
import {cameraAvailable,openVideo,stopVideo} from './camera.mjs';
// Image target coordinates are pixels, XY plane, normal +Z. Convert into
// a metre-scaled, centered XZ surface; invert to obtain camera world pose.
export function targetCameraMatrix(T,worldMatrix,width,height,widthMeters){
  const m=new T.Matrix4().fromArray(worldMatrix).multiply(new T.Matrix4().makeTranslation(width/2,height/2,0)).multiply(new T.Matrix4().makeRotationX(Math.PI/2));
  const scale=widthMeters/width;
  m.elements[12]*=scale;m.elements[13]*=scale;m.elements[14]*=scale;
  return m.invert().toArray();
}
export class ImageProvider {
  id='mindar';mode='image';
  constructor({THREE,container,targetUrl,widthMeters=.15,targetIndex=0}){Object.assign(this,{THREE,container,targetUrl,widthMeters,targetIndex});}
  available(){return cameraAvailable();}
  async start(signal){
    checkAbort(signal);
    if(!Number.isFinite(this.widthMeters)||!(this.widthMeters>0))throw new Error('Image width must be positive.');
    this.cameraMatrix=null;this.lastFrame=0;this.processedFrames=0;
    try{
      const {Controller}=await import('./vendor/mindar/mindar-image.prod.js');
      checkAbort(signal);const response=await fetch(this.targetUrl,{signal});if(!response.ok)throw new Error('Compiled image target could not be loaded.');
      const buffer=await response.arrayBuffer();
      checkAbort(signal);this.video=await openVideo(this.container,signal);checkAbort(signal);
      this.videoSize=[this.video.videoWidth,this.video.videoHeight];
      const controller=new Controller({inputWidth:this.videoSize[0],inputHeight:this.videoSize[1],maxTrack:1,warmupTolerance:2,missTolerance:0,onUpdate:data=>{
        if(data.type==='processDone'&&this.controller===controller)this.processedFrames++;
        if(this.controller!==controller||data.type!=='updateMatrix'||data.targetIndex!==this.targetIndex)return;
        this.cameraMatrix=data.worldMatrix?targetCameraMatrix(this.THREE,data.worldMatrix,...this.dimensions,this.widthMeters):null;
        this.lastFrame=performance.now();
      }});
      this.controller=controller;
      const {dimensions}=controller.addImageTargetsFromBuffer(buffer);
      this.dimensions=dimensions[this.targetIndex];if(!this.dimensions?.[0])throw new Error('Image target index not found.');
      const p=controller.getProjectionMatrix();this.projection=Array.from(p);
      // Replace pixel-space clipping planes with metre-space equivalents.
      const near=.01,far=100;this.projection[10]=-(far+near)/(far-near);this.projection[14]=-2*far*near/(far-near);
      controller.dummyRun(this.video);controller.processVideo(this.video);
    }catch(e){await this.stop();throw e;}
  }
  sample(){
    const changed=this.video&&(this.video.videoWidth!==this.videoSize[0]||this.video.videoHeight!==this.videoSize[1]);
    const valid=!changed&&!cameraInterrupted(this.video)&&this.cameraMatrix&&performance.now()-this.lastFrame<500;
    return {tracking:changed||cameraEnded(this.video)?'restart required':valid?'tracking':'searching',metric:!!valid,images:valid?1:0,processedFrames:this.processedFrames,cameraMatrix:valid?this.cameraMatrix:null,projection:this.projection,placementMatrix:valid?new this.THREE.Matrix4().toArray():null,videoSize:this.videoSize};
  }
  async stop(){
    const c=this.controller;this.controller=null;
    try{if(c){try{c.stopProcessVideo();}finally{try{c.dispose();}finally{c.worker?.terminate();}}}}finally{stopVideo(this.video);this.video=null;this.cameraMatrix=null;}
  }
}
