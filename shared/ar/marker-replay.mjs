// Replay the hybrid detector and bridge, independently of the original outputs.
import {SquareMarkerDetector,markerCamera} from './marker.mjs';
import {MarkerBridge} from './marker-bridge.mjs';
import {PoseReadiness} from './timing.mjs';
export function markerReplay(T,recording){
 if(!Number.isFinite(recording.markerWidthMeters)||recording.markerWidthMeters<.02||recording.markerWidthMeters>1)return null;
 const detector=new SquareMarkerDetector(),bridge=new MarkerBridge(T),gate=new PoseReadiness(),cal={...recording.calibration,width:recording.width,height:recording.height};
 const frameQ=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),flip=new T.Quaternion(1,0,0,0);
 let frames=0,matches=0,poses=0,squared=0,angleSquared=0;const states={};
 return {observe(row,gray,f){
  const time=f.t*1000,valid=row.code===0&&row.status===2&&row.confidence===3&&row.reason===0;
  gate.frame({time,valid,position:row.position,quaternion:row.quaternion,motionAgeMs:row.motionAgeMs});
  const vio=gate.ready?new T.Matrix4().compose(new T.Vector3(...row.position).applyQuaternion(frameQ),frameQ.clone().multiply(new T.Quaternion(...row.quaternion)).multiply(flip),new T.Vector3(1,1,1)).toArray():null;
  if(f.markerReset===true)bridge.invalidate('recorded interruption');
  const corners=detector.detect(gray,recording.width,recording.height);
  bridge.update({time,markerCamera:corners&&markerCamera(T,corners,cal,recording.markerWidthMeters),vioCamera:vio,vioReady:gate.ready});
  const s=bridge.sample(time);states[s.state]=(states[s.state]??0)+1;
  if(f.marker){frames++;if(f.marker.state===s.state)matches++;if(s.cameraMatrix&&Array.isArray(f.marker.cameraMatrix)&&f.marker.cameraMatrix.length===16&&f.marker.cameraMatrix.every(Number.isFinite)){
   const a=new T.Matrix4().fromArray(s.cameraMatrix),b=new T.Matrix4().fromArray(f.marker.cameraMatrix),pa=new T.Vector3().setFromMatrixPosition(a),pb=new T.Vector3().setFromMatrixPosition(b);
   squared+=pa.distanceToSquared(pb);angleSquared+=(new T.Quaternion().setFromRotationMatrix(a).angleTo(new T.Quaternion().setFromRotationMatrix(b))*180/Math.PI)**2;poses++;
  }}
 },summary(){return {states,comparedFrames:frames,stateMatches:matches,poseSamples:poses,positionRMSEM:poses?Math.sqrt(squared/poses):null,rotationRMSEDeg:poses?Math.sqrt(angleSquared/poses):null,note:'Recomputed detector and bridge agreement; not physical accuracy. Recorded bridge resets are reproduced. Other runtime interruptions outside recorded frames are not reproduced.'};}};
}
