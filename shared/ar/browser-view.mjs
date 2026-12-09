import {graphicsState} from './graphics.mjs';
import {rigidMatrix} from './math.mjs';
// Common camera compositor for browser tracking providers. The video and
// transparent WebGL canvas fill the same viewport using centered cover crop.
export function coverProjection(projection, videoSize, width, height){
  if(!projection||projection.length!==16||!projection.every(Number.isFinite)||videoSize?.length!==2||![...videoSize,width,height].every(v=>Number.isFinite(v)&&v>0))return null;
  const [vw,vh]=videoSize,s=Math.max(width/vw,height/vh),x=vw*s/width,y=vh*s/height;
  const p=Array.from(projection);p[0]*=x;p[4]*=x;p[8]*=x;p[12]*=x;p[1]*=y;p[5]*=y;p[9]*=y;p[13]*=y;
  return p;
}
export class BrowserARView {
  constructor({THREE,provider,canvas,renderer}){
    Object.assign(this,{provider,canvas,renderer});
    this.camera=new THREE.PerspectiveCamera();this.camera.matrixAutoUpdate=false;
    this.pointer=new THREE.Vector2();this.raycaster=new THREE.Raycaster();
    this.width=0;this.height=0;const graphics=graphicsState(renderer,canvas);this.graphicsRevision=graphics.revision-Number(graphics.lost);this.graphicsFailed=false;
  }
  sample(){
    const graphics=graphicsState(this.renderer,this.canvas);
    if(!this.graphicsFailed&&(graphics.lost||graphics.revision!==this.graphicsRevision)){
      this.graphicsFailed=true;try{void Promise.resolve(this.provider.stop?.()).catch(()=>{});}catch{}
    }
    if(this.graphicsFailed)return {tracking:'restart required',metric:false,cameraMatrix:null,placementMatrix:null,ray:null,error:'Graphics context lost. Exit and restart AR.'};
    const width=this.canvas.clientWidth,height=this.canvas.clientHeight;
    if(width>0&&height>0&&(width!==this.width||height!==this.height)){
      this.width=width;this.height=height;this.renderer.setSize(width,height,false);
    }
    const frame=this.provider.sample(),p=coverProjection(frame.projection,frame.videoSize,width,height);
    const valid=frame.tracking==='tracking'&&p&&rigidMatrix(frame.cameraMatrix);
    if(!valid)return {...frame,tracking:frame.tracking==='restart required'?'restart required':'searching',metric:false,cameraMatrix:null,placementMatrix:null,ray:null};
    const c=this.camera;c.matrix.fromArray(frame.cameraMatrix);c.projectionMatrix.fromArray(p);
    if(Math.abs(c.matrix.determinant())<1e-10||Math.abs(c.projectionMatrix.determinant())<1e-10)return {...frame,tracking:'searching',metric:false,cameraMatrix:null,placementMatrix:null,ray:null};
    c.updateMatrixWorld(true);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.raycaster.setFromCamera(this.pointer,c);
    const ray=this.raycaster.ray;
    if(![...ray.origin.toArray(),...ray.direction.toArray()].every(Number.isFinite)||ray.direction.lengthSq()<.99)return {...frame,tracking:'searching',metric:false,cameraMatrix:null,placementMatrix:null,ray:null};
    const anchor=frame.placementMatrix;
    const placementMatrix=rigidMatrix(anchor)&&anchor[5]>.85?anchor:null;
    return {...frame,placementMatrix,ray};
  }
}
