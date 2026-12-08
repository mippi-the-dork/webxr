import {graphicsState} from './graphics.mjs';
import {horizontalHit,rigidMatrix} from './math.mjs';
import {checkAbort,abortError} from './lifecycle.mjs';
export async function nativeSupported(xr=globalThis.navigator?.xr,secure=globalThis.isSecureContext) {
  if(!xr||!secure)return false;
  try{return !!await xr.isSessionSupported('immersive-ar');}catch{return false;}
}
export function requestNativeSession(overlay,xr=globalThis.navigator?.xr) {
  if(!xr)throw new Error('Native WebXR unavailable');
  return xr.requestSession('immersive-ar',{requiredFeatures:['hit-test','dom-overlay'],domOverlay:{root:overlay},optionalFeatures:['local-floor']});
}
export async function createNativeHitSource(session) {
  const viewer=await session.requestReferenceSpace('viewer');
  return session.requestHitTestSource({space:viewer});
}
export function readNativeFrame(frame,space,hitSource) {
  const empty={tracking:'searching',cameraMatrix:null,placementMatrix:null,metric:false,pose:null};
  if(!frame||!space)return empty;
  try{
    const pose=frame.getViewerPose(space),matrix=pose?.transform?.matrix;
    if(!rigidMatrix(matrix))return empty;
    let hit=null;
    if(hitSource)for(const result of frame.getHitTestResults(hitSource)){
      const m=result.getPose(space)?.transform.matrix;
      if(horizontalHit(m)){hit=Array.from(m);break;}
    }
    return {tracking:'tracking',cameraMatrix:Array.from(matrix),placementMatrix:hit,metric:true,pose};
  }catch(e){
    // XRFrame/session may be invalidated asynchronously by the browser.
    if(e?.name==='InvalidStateError'||e?.name==='OperationError')return empty;
    throw e;
  }
}
export class NativeProvider {
  id='native';mode='surface';
  constructor({renderer,overlay,onEnd=()=>{},xr}){Object.assign(this,{renderer,overlay,onEnd,xr});this.session=null;this.hitSource=null;this.closed=false;}
  available(){return nativeSupported(this.xr);}
  async start(signal){
    checkAbort(signal);if(this.closed)throw abortError();this.graphicsRevision=graphicsState(this.renderer).revision;if(graphicsState(this.renderer).lost)throw Error('Graphics context lost. Restart AR.');
    const s=await requestNativeSession(this.overlay,this.xr);
    if(signal?.aborted||this.closed||this.graphicsInterrupted()){try{await s.end();}catch{}if(this.graphicsInterrupted())throw Error('Graphics context lost. Restart AR.');throw abortError();}
    this.session=s;this.previousEnabled=this.renderer.xr.enabled;
    this.endHandler=()=>{if(this.session!==s)return;this.closed=true;this.releaseHit();this.session=null;this.renderer.xr.enabled=this.previousEnabled;this.onEnd();};
    s.addEventListener('end',this.endHandler,{once:true});
    const abort=()=>{void this.stop().catch(()=>{});};signal?.addEventListener('abort',abort,{once:true});
    try{
      checkAbort(signal);if(this.closed)throw abortError();
      this.renderer.xr.enabled=true;this.renderer.xr.setReferenceSpaceType('local');
      await this.renderer.xr.setSession(s);checkAbort(signal);if(this.graphicsInterrupted())throw Error('Graphics context lost. Restart AR.');if(this.closed||this.session!==s)throw abortError();
      const hit=await createNativeHitSource(s);
      if(signal?.aborted||this.closed||this.session!==s||this.graphicsInterrupted()){try{hit.cancel();}catch{}if(this.graphicsInterrupted())throw Error('Graphics context lost. Restart AR.');throw abortError();}
      this.hitSource=hit;
    }catch(e){await this.stop();throw e;}
    finally{signal?.removeEventListener('abort',abort);}
  }
  releaseHit(){const hit=this.hitSource;this.hitSource=null;if(hit)try{hit.cancel();}catch{}}
  graphicsInterrupted(){const graphics=graphicsState(this.renderer);return graphics.lost||graphics.revision!==this.graphicsRevision;}
  sample(frame){
    if(!this.graphicsFailed&&(this.closed||!this.session))return readNativeFrame(null);
    if(this.graphicsFailed||this.graphicsInterrupted()){
      if(!this.graphicsFailed){this.graphicsFailed=true;void this.stop().catch(()=>{});}
      return {...readNativeFrame(null),tracking:'restart required',error:'Graphics context lost. Restart AR.'};
    }
    return readNativeFrame(frame,this.renderer.xr.getReferenceSpace(),this.hitSource);
  }
  async stop(){
    this.closed=true;this.releaseHit();
    const s=this.session;if(!s)return;
    if(this.endTask)return this.endTask;
    this.endTask=(async()=>{try{await s.end();}catch(e){if(e?.name!=='InvalidStateError')throw e;}finally{if(this.session===s){s.removeEventListener('end',this.endHandler);this.session=null;this.renderer.xr.enabled=this.previousEnabled;}}})();return this.endTask;
  }
}
