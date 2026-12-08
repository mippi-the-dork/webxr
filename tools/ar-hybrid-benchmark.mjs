// Execute actual raw WASM tracking; feed independent truth as an ORACLE marker
// observation on a predetermined visibility schedule. Not marker imagery.
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {loadEngine} from './ar-replay.mjs';
import {replayRecording} from '../shared/ar/replay.mjs';
import {MarkerBridge} from '../shared/ar/marker-bridge.mjs';
import {PoseReadiness} from '../shared/ar/timing.mjs';
const frameQ=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),flip=new T.Quaternion(1,0,0,0),one=new T.Vector3(1,1,1);
const pack=(p,q)=>new T.Matrix4().compose(p,q,one).toArray();
const pose=r=>({p:new T.Vector3(...r.position).applyQuaternion(frameQ),q:frameQ.clone().multiply(new T.Quaternion(...r.quaternion)).multiply(flip).normalize()});
const truth=r=>({p:new T.Vector3(...r.truth.position).applyQuaternion(frameQ),q:frameQ.clone().multiply(new T.Quaternion(...r.truth.quaternion)).multiply(flip).normalize()});
const error=(p,q,ref)=>({position:p.distanceTo(ref.p),rotation:q.angleTo(ref.q)*180/Math.PI});
const add=(s,e)=>{s.n++;s.p+=e.position**2;s.q+=e.rotation**2;s.max=Math.max(s.max,e.position);};
const stat=()=>({n:0,p:0,q:0,max:0});
const summarize=s=>({samples:s.n,positionRMSEM:s.n?Math.sqrt(s.p/s.n):null,rotationRMSEDeg:s.n?Math.sqrt(s.q/s.n):null,maxPositionErrorM:s.n?s.max:null});
function compare(rows,noise){
 const b=new MarkerBridge(T),guard=new PoseReadiness(),raw=stat(),corrected=stat();let origin=null,basis=null,offset=null,eligible=0,ready=0,visible=0,bridgeFrames=0,lockFrames=0,firstLock=null,truthFrames=0;
 for(const r of rows){
  const time=r.t*1000,ok=guard.frame({time,valid:r.code===0&&r.status===2&&r.confidence===3&&r.reason===0,position:r.position,quaternion:r.quaternion,motionAgeMs:r.motionAgeMs}),v=pose(r);
  // Single rigid first-pose alignment, no fitted scale or future samples.
  // Truth may use an arbitrary world frame; the oracle is aligned at first ready pose.
  if(origin===null&&ok&&r.truth){origin=r.t;const ref=truth(r);basis=v.q.clone().multiply(ref.q.clone().invert());offset=v.p.clone().sub(ref.p.applyQuaternion(basis));}
  if(origin===null||!r.truth)continue;
  truthFrames++;const ref=truth(r);ref.p.applyQuaternion(basis).add(offset);ref.q.premultiply(basis);
  const elapsed=r.t-origin,inView=(elapsed%3)<1.5; // fixed 1.5s on/off schedule, starts at acquisition
  if(inView)visible++;else eligible++;
  if(ok)ready++;
  const m={p:ref.p.clone(),q:ref.q.clone()};
  if(noise){m.p.add(new T.Vector3(Math.sin(time*.031),Math.cos(time*.023),Math.sin(time*.019)).multiplyScalar(.003));m.q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.sin(time*.042)*Math.PI/180));}
  b.update({time,markerCamera:inView?pack(m.p,m.q):null,vioCamera:ok?pack(v.p,v.q):null,vioReady:ok});
  const out=b.sample(time);
  if(out.scale!==null){lockFrames++;firstLock??=elapsed;}
  if(!inView&&out.state==='bridged'){
   bridgeFrames++;const matrix=new T.Matrix4().fromArray(out.cameraMatrix);
   add(raw,error(v.p,v.q,ref));add(corrected,error(new T.Vector3().setFromMatrixPosition(matrix),new T.Quaternion().setFromRotationMatrix(matrix),ref));
  }
 }
 return {oracleNoise:noise?'3 mm per axis, 1 degree yaw':'none',truthFrames,readyFrames:ready,visibleFrames:visible,offMarkerFrames:eligible,bridgedFrames:bridgeFrames,lockFrames,firstLockSeconds:firstLock,sharedOffMarkerRaw:summarize(raw),sharedOffMarkerCorrected:summarize(corrected)};
}
const result=[];
for(const file of process.argv.slice(2)){
 const recording=JSON.parse(readFileSync(file,'utf8')),read=f=>new Uint8Array(readFileSync(resolve(dirname(file),f.file)));
 for(const [name,r] of [['calibrated',recording],['estimated',{...recording,calibration:{fx:Math.max(recording.width,recording.height)*.707,fy:Math.max(recording.width,recording.height)*.707,cx:recording.width/2,cy:recording.height/2}}]]){
  const {report,rows}=await replayRecording(await loadEngine(),r,read);
  result.push({variant:name,raw:report,oracle:[compare(rows,false),compare(rows,true)]});
 }
}
console.log(JSON.stringify({limitations:'Actual rectified camera and IMU WASM replay; oracle stands in for marker pose, not marker detection. Scores use identical off-marker bridge frames only. No native WebXR, MindAR, browser scheduling, physical marker, or surface boundary evidence.',results:result},null,2));
