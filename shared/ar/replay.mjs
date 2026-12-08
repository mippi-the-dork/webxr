// Offline raw-sensor replay. Unlike Viro's pose playback this executes tinyvio's
// real engine for every frame. No camera permission, browser clock or game data.
import {cameraFromDeviceQuat} from './vendor/viro/dist/arSession.js';
const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
export function validateRecording(r){
 const {width:w,height:h,calibration:c,frames,imu}=r;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<16||h<16||w*h>4000000||!c||![c.fx,c.fy,c.cx,c.cy].every(Number.isFinite)||c.fx<=0||c.fy<=0)throw Error('Invalid recording calibration');
 if(!finite(r.cameraFromImu??cameraFromDeviceQuat(0),4)||Math.abs(Math.hypot(...(r.cameraFromImu??cameraFromDeviceQuat(0)))-1)>1e-3)throw Error('Invalid camera-from-IMU quaternion');
 if(!Array.isArray(frames)||!frames.length||!Array.isArray(imu))throw Error('Recording requires frames and IMU samples');
 for(const [name,list] of [['frames',frames],['imu',imu]]){
  let prev=-Infinity;for(const x of list){if(!Number.isFinite(x.t)||x.t<=prev)throw Error(name+' timestamps must increase');prev=x.t;}
 }
 for(const v of imu)if(!finite(v.accel,3)||!finite(v.gyro,3)||(v.up&&!finite(v.up,3)))throw Error('Invalid IMU vector');
 for(const f of frames)if(f.truth&&(!finite(f.truth.position,3)||!finite(f.truth.quaternion,4)))throw Error('Invalid ground truth');
 return r;
}
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const mul=([x,y,z,w],[a,b,c,d])=>[w*a+x*d+y*c-z*b,w*b-x*c+y*d+z*a,w*c+x*b-y*a+z*d,w*d-x*a-y*b-z*c];
const inv=([x,y,z,w])=>[-x,-y,-z,w];
const rotate=(v,q)=>mul(mul(q,[...v,0]),inv(q)).slice(0,3);
const norm=q=>{const n=Math.hypot(...q);return q.map(x=>x/n);};
export function trajectoryMetrics(rows){
 const valid=rows.filter(r=>r.confidence===3&&r.truth&&finite(r.position,3)&&finite(r.quaternion,4)&&Math.hypot(...r.quaternion)>0&&Math.hypot(...r.truth.quaternion)>0);
 if(valid.length<2)return null;
 const first=valid[0],a=inv(norm(first.quaternion)),b=inv(norm(first.truth.quaternion));
 let pe=0,qe=0,path=0,truthPath=0,last=first,max=0;
 for(const r of valid){
  const p=rotate(r.position.map((x,i)=>x-first.position[i]),a),t=rotate(r.truth.position.map((x,i)=>x-first.truth.position[i]),b),e=distance(p,t);
  const q=mul(a,norm(r.quaternion)),v=mul(b,norm(r.truth.quaternion)),angle=2*Math.acos(Math.min(1,Math.abs(q.reduce((s,x,i)=>s+x*v[i],0))))*180/Math.PI;
  pe+=e*e;qe+=angle*angle;max=Math.max(max,e);
  path+=distance(r.position,last.position);truthPath+=distance(r.truth.position,last.truth.position);last=r;
 }
 return {samples:valid.length,positionRMSEM:Math.sqrt(pe/valid.length),rotationRMSEDeg:Math.sqrt(qe/valid.length),maxPositionErrorM:max,pathLengthRatio:truthPath>1e-6?path/truthPath:null};
}
export async function replayRecording(module,recording,readFrame,{onFrame=()=>{},signal}={}){
 const r=validateRecording(recording),e=new module.SlamEngine(),c=r.calibration,rows=[];let i=0;
 try{
  e.configure(c.fx,c.fy,c.cx,c.cy,r.width,r.height,c.k1??0,c.k2??0,c.p1??0,c.p2??0,15,.005,.05,.0005,.01,8,15,5,...(r.cameraFromImu??cameraFromDeviceQuat(0)));
  e.start();const origin=Math.min(r.frames[0].t,r.imu[0]?.t??Infinity);
  for(const f of r.frames){
   if(signal?.aborted)break;
   while(i<r.imu.length&&r.imu[i].t<=f.t){const s=r.imu[i++];e.feedImu(s.t-origin,...s.accel,...s.gyro);if(s.up)e.setFusedUp(...s.up);}
   const gray=await readFrame(f);if(!(gray instanceof Uint8Array)||gray.length!==r.width*r.height)throw Error('Incorrect grayscale frame size');
   const ptr=e.allocFrameBuffer(gray.length);module.HEAPU8.set(gray,ptr);
   const begin=performance.now(),code=e.processFrame(r.width,r.height,r.width,f.t-origin),ms=performance.now()-begin;
   const row={t:f.t-origin,code,status:e.getStatus(),confidence:e.poseConfidence(),reason:e.trackingReason(),quality:e.trackingQuality(),ms,
    position:[e.posePx(),e.posePy(),e.posePz()],quaternion:[e.poseQx(),e.poseQy(),e.poseQz(),e.poseQw()],planes:e.fetchPlanes(),truth:f.truth??null};
   rows.push(row);onFrame(row);
  }
 }finally{try{e.stop();}finally{e.delete();}}
 const tracked=rows.filter(x=>x.confidence===3&&x.code===0&&x.status===2);
 const times=rows.map(x=>x.ms).sort((a,b)=>a-b);
 let recoveries=0,lost=0,ever=false,previous=false;
 for(const x of rows){const ok=x.confidence===3&&x.code===0&&x.status===2;if(previous&&!ok)lost++;if(!previous&&ok&&ever)recoveries++;ever||=ok;previous=ok;}
 return {report:{source:r.source??'unspecified',frames:rows.length,imuSamples:i,metricFrames:tracked.length,firstMetricSeconds:tracked[0]?.t??null,losses:lost,recoveries,p95ProcessingMs:times.length?times[Math.floor(.95*(times.length-1))]:null,trajectory:trajectoryMetrics(tracked),maxPlanes:rows.reduce((n,x)=>Math.max(n,x.planes),0),errors:rows.filter(x=>x.code!==0).length},rows};
}
