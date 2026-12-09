// Replay exactly the recorded submitted IMU batches and frames, not inferred batches.
import {validateVislocCapture} from './visloc-recording.mjs';
import {SquareMarkerDetector,markerCamera} from './marker.mjs';
import {VislocHybridCore} from '../../tools/ar-visloc-hybrid-core.mjs';
export async function replayVislocCapture(T,Vio,r,read,{signal,onProgress=()=>{}}={}){
 validateVislocCapture(r);const engine=new Vio(r.rig,{}),core=new VislocHybridCore(T),detector=new SquareMarkerDetector(),rows=[];let lastImu=-1,compared=0,statusMatches=0,fusionCompared=0,fusionMatches=0,poseCount=0,positionSquared=0,rotationSquared=0,unobserved=0;
 try{for(let i=0;i<r.frames.length;i++){
  if(signal?.aborted)break;
  const f=r.frames[i],gray=await read(i);if(!(gray instanceof Uint8Array)||gray.length!==r.rig.width*r.rig.height)throw Error('Invalid replay image');
  for(let j=0;j<f.imu.length;j+=7){const sample=new Float64Array(f.imu.slice(j,j+7));if(engine.pushImu(sample)!==1)throw Error('Replay IMU rejected');lastImu=sample[0];}
  const t=f.t,started=performance.now(),u=engine.ready(t)?engine.process(t,gray):{t,status:'wait',camera:null};
  if(u.t!==t)throw Error('Replay timestamp mismatch');const ms=performance.now()-started;
  const corners=detector.detect(gray,r.rig.width,r.rig.height),marker=corners&&markerCamera(T,corners,r.rig,r.markerWidthMeters);
  const s=core.update({time:t/1e6,result:u,markerCamera:marker,motionLeadMs:(lastImu-t)/1e6});
  if(f.observed){compared++;if(u.status===f.observed.status)statusMatches++;}else unobserved++;
  if(f.fusion&&s){fusionCompared++;if(s.state===f.fusion.state)fusionMatches++;
   if(s.cameraMatrix&&f.fusion.cameraMatrix){const a=new T.Matrix4().fromArray(s.cameraMatrix),b=new T.Matrix4().fromArray(f.fusion.cameraMatrix);positionSquared+=new T.Vector3().setFromMatrixPosition(a).distanceToSquared(new T.Vector3().setFromMatrixPosition(b));rotationSquared+=(new T.Quaternion().setFromRotationMatrix(a).angleTo(new T.Quaternion().setFromRotationMatrix(b))*180/Math.PI)**2;poseCount++;}
  }
  rows.push({t,status:u.status,resets:u.resets??null,connected:u.connected??null,marker:s?.state??null,ms});if(i%4===0){onProgress(i+1,r.frames.length);await new Promise(resolve=>setTimeout(resolve,0));}
 }}finally{engine.free();}
 return {report:{engine:'visloc',frames:rows.length,expected:r.frames.length,complete:rows.length===r.frames.length,compared,statusMatches,unobserved,fusionCompared,fusionMatches,poseCount,positionRMSEM:poseCount?Math.sqrt(positionSquared/poseCount):null,rotationRMSEDeg:poseCount?Math.sqrt(rotationSquared/poseCount):null,note:'Exact submitted batches; agreement is not ground truth. Runtime interruption, render polling and unobserved in-flight results may differ.'},rows};
}
