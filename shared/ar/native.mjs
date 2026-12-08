import {horizontalHit} from './math.mjs';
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
  const pose=frame?.getViewerPose(space);
  let hit=null;
  if(pose&&hitSource) {
    for(const result of frame.getHitTestResults(hitSource)) {
      const matrix=result.getPose(space)?.transform.matrix;
      if(horizontalHit(matrix)){hit=Array.from(matrix);break;}
    }
  }
  return {tracking:pose?'tracking':'searching',cameraMatrix:pose?Array.from(pose.transform.matrix):null,placementMatrix:hit,metric:true,pose:pose||null};
}
export class NativeProvider {
  id='native'; mode='surface';
  constructor({renderer,overlay,onEnd=()=>{}}){Object.assign(this,{renderer,overlay,onEnd});}
  available(){return nativeSupported();}
  async start(){
    const s=await requestNativeSession(this.overlay);this.session=s;
    s.addEventListener('end',()=>{this.hitSource?.cancel();this.hitSource=null;this.session=null;this.onEnd();},{once:true});
    try{this.renderer.xr.enabled=true;this.renderer.xr.setReferenceSpaceType('local');await this.renderer.xr.setSession(s);this.hitSource=await createNativeHitSource(s);}
    catch(e){await this.stop();throw e;}
  }
  sample(frame){return readNativeFrame(frame,this.renderer.xr.getReferenceSpace(),this.hitSource);}
  async stop(){if(this.session)await this.session.end();}
}
