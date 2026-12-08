// Offline raw-sensor replay. Unlike Viro's pose playback this executes tinyvio's
// real engine for every frame. No camera permission, browser clock or game data.
import {cameraFromDeviceQuat} from './vendor/viro/dist/arSession.js';
const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
export function validateRecording(r){
 if(!r||typeof r!=='object')throw Error('Invalid recording manifest');
 const {width:w,height:h,calibration:c,frames,imu}=r;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<16||h<16||w>8192||h>8192||w*h>4000000||!c||![c.fx,c.fy,c.cx,c.cy].every(Number.isFinite)||c.fx<=0||c.fy<=0||c.fx>1e6||c.fy>1e6||Math.abs(c.cx)>1e6||Math.abs(c.cy)>1e6||['k1','k2','p1','p2'].some(k=>c[k]!=null&&(!Number.isFinite(c[k])||Math.abs(c[k])>100)))throw Error('Invalid recording calibration');
 if(!finite(r.cameraFromImu??cameraFromDeviceQuat(0),4)||Math.abs(Math.hypot(...(r.cameraFromImu??cameraFromDeviceQuat(0)))-1)>1e-3)throw Error('Invalid camera-from-IMU quaternion');
 if(!Array.isArray(frames)||!frames.length||!Array.isArray(imu))throw Error('Recording requires frames and IMU samples');
 for(const [name,list] of [['frames',frames],['imu',imu]]){
  let prev=-Infinity;for(const x of list){if(!x||!Number.isFinite(x.t)||x.t<=prev)throw Error(name+' timestamps must increase');prev=x.t;}
 }
 for(const v of imu)if(!finite(v.accel,3)||!finite(v.gyro,3)||[...v.accel,...v.gyro].some(n=>Math.abs(n)>1e5)||(v.up!=null&&(!finite(v.up,3)||Math.hypot(...v.up)>2)))throw Error('Invalid IMU vector');
 for(const f of frames)if(f.up!=null&&(!finite(f.up,3)||Math.hypot(...f.up)>2))throw Error('Invalid frame orientation');
 for(const f of frames)if(f.truth&&(!finite(f.truth.position,3)||!finite(f.truth.quaternion,4)||Math.hypot(...f.truth.quaternion)<1e-6))throw Error('Invalid ground truth');
 return r;
}
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const mul=([x,y,z,w],[a,b,c,d])=>[w*a+x*d+y*c-z*b,w*b-x*c+y*d+z*a,w*c+x*b-y*a+z*d,w*d-x*a-y*b-z*c];
const inv=([x,y,z,w])=>[-x,-y,-z,w];
const rotate=(v,q)=>mul(mul(q,[...v,0]),inv(q)).slice(0,3);
const norm=q=>{const n=Math.hypot(...q);return q.map(x=>x/n);};
// Proposed screening thresholds, not a device certification. Do not fit scale
// before evaluating raw error; the fitted scale is diagnostic only.
export const replayThresholds=Object.freeze({minExcursionM:.1,maxPositionRMSEM:.05,maxScaleError:.1,maxRotationRMSEDeg:2,minTrackingCoverage:.9,maxInitSeconds:3});
export function trajectoryMetrics(rows){
 const usable=r=>r.confidence===3&&(r.code??0)===0&&(r.status??2)===2&&r.truth&&finite(r.position,3)&&finite(r.quaternion,4)&&finite(r.truth.position,3)&&finite(r.truth.quaternion,4)&&Math.hypot(...r.quaternion)>0&&Math.hypot(...r.truth.quaternion)>0;
 const first=rows.find(usable);if(!first)return null;
 const a=inv(norm(first.quaternion)),b=inv(norm(first.truth.quaternion));
 let pe=0,qe=0,path=0,truthPath=0,last=null,max=0,n=0,excursion=0,tt=0,pt=0,pp=0,segments=0;
 for(const r of rows){
  if(!usable(r)){last=null;continue;}
  const p=rotate(r.position.map((x,i)=>x-first.position[i]),a),t=rotate(r.truth.position.map((x,i)=>x-first.truth.position[i]),b),e=distance(p,t);
  const q=mul(a,norm(r.quaternion)),v=mul(b,norm(r.truth.quaternion)),angle=2*Math.acos(Math.min(1,Math.abs(q.reduce((s,x,i)=>s+x*v[i],0))))*180/Math.PI;
  n++;pe+=e*e;qe+=angle*angle;max=Math.max(max,e);excursion=Math.max(excursion,Math.hypot(...t));
  tt+=t.reduce((sum,x)=>sum+x*x,0);pp+=p.reduce((sum,x)=>sum+x*x,0);pt+=p.reduce((sum,x,i)=>sum+x*t[i],0);
  if(last){path+=distance(r.position,last.position);truthPath+=distance(r.truth.position,last.truth.position);}else segments++;
  last=r;
 }
 if(n<2)return null;
 const observable=excursion>=replayThresholds.minExcursionM&&tt>1e-8;
 const scale=observable?pt/tt:null;
 const correction=observable&&pp>1e-8&&pt>0?pt/pp:null;
 return {samples:n,segments,positionRMSEM:Math.sqrt(pe/n),rotationRMSEDeg:Math.sqrt(qe/n),maxPositionErrorM:max,
  referenceExcursionM:excursion,referencePathM:truthPath,estimatedPathM:path,pathLengthRatio:truthPath>1e-6?path/truthPath:null,
  estimatedScale:scale,diagnosticScaleCorrection:correction,scaleFitRMSEM:correction===null?null:Math.sqrt(Math.max(0,tt-2*correction*pt+correction*correction*pp)/n)};
}
// Independently referenced drift and recovery metrics. Never label a camera
// stationary from the estimated pose itself, or equate movement after a loss
// with an anchor jump without subtracting its measured reference motion.
const metricPose=r=>r.confidence===3&&(r.code??0)===0&&(r.status??2)===2&&finite(r.position,3)&&finite(r.quaternion,4)&&Math.hypot(...r.quaternion)>0;
const good=r=>metricPose(r)&&r.truth&&finite(r.truth.position,3)&&finite(r.truth.quaternion,4)&&Math.hypot(...r.truth.quaternion)>0;
const qangle=(a,b)=>2*Math.acos(Math.min(1,Math.abs(norm(a).reduce((s,x,i)=>s+x*norm(b)[i],0))))*180/Math.PI;
function relativeError(a,b){
 const p=rotate(b.position.map((v,i)=>v-a.position[i]),inv(norm(a.quaternion))),t=rotate(b.truth.position.map((v,i)=>v-a.truth.position[i]),inv(norm(a.truth.quaternion)));
 return {positionErrorM:distance(p,t),rotationErrorDeg:qangle(mul(inv(norm(a.quaternion)),norm(b.quaternion)),mul(inv(norm(a.truth.quaternion)),norm(b.truth.quaternion))),referenceMotionM:distance(b.truth.position,a.truth.position),estimatedMotionM:distance(b.position,a.position)};
}
export function stabilityMetrics(rows){
 let previous=null,lastGood=null,lossStart=null,windows=[],recoveries=[],stationary=null,unrecovered=false;
 const finish=()=>{if(stationary&&stationary.last.t-stationary.first.t>=.5)windows.push({start:stationary.first.t,durationSeconds:stationary.last.t-stationary.first.t,positionRMSEM:Math.sqrt(stationary.pe/stationary.n),rotationRMSEDeg:Math.sqrt(stationary.qe/stationary.n),maxPositionErrorM:stationary.max,referenceExcursionM:stationary.ref});stationary=null;};
 for(const r of rows){
  if(!metricPose(r)){if(lastGood&&lossStart===null)lossStart=r.t;finish();previous=null;continue;}
  if(lossStart!==null){recoveries.push({lostAtSeconds:lossStart,recoveredAtSeconds:r.t,durationSeconds:r.t-lossStart,...(good(lastGood)&&good(r)?relativeError(lastGood,r):{positionErrorM:null,rotationErrorDeg:null,referenceMotionM:null,estimatedMotionM:distance(r.position,lastGood.position)})});lossStart=null;}
  lastGood=r;if(!good(r)){finish();previous=null;continue;}
  if(stationary&&(distance(r.truth.position,stationary.first.truth.position)>.01||qangle(r.truth.quaternion,stationary.first.truth.quaternion)>1||!previous||r.t-previous.t>.25))finish();
  if(!stationary)stationary={first:r,last:r,pe:0,qe:0,n:0,max:0,ref:0};
  const e=relativeError(stationary.first,r);stationary.last=r;stationary.n++;stationary.pe+=e.positionErrorM**2;stationary.qe+=e.rotationErrorDeg**2;stationary.max=Math.max(stationary.max,e.positionErrorM);stationary.ref=Math.max(stationary.ref,e.referenceMotionM);
  previous=r;lastGood=r;
 }
 finish();unrecovered=lossStart!==null;
 return {stationaryWindows:windows,recoveries,unrecoveredLoss:unrecovered};
}
export function assessReplay(report){
 const t=report.trajectory,k=replayThresholds,checks={
  complete:report.complete===false?'not evaluated':'pass',
  initialization:report.firstMetricSeconds===null?'fail':report.firstMetricSeconds<=k.maxInitSeconds?'pass':'fail',
  trackingCoverage:report.metricCoverageAfterInit===null?'not evaluated':report.metricCoverageAfterInit>=k.minTrackingCoverage?'pass':'fail',
  position:t?t.positionRMSEM<=k.maxPositionRMSEM?'pass':'fail':'not evaluated',
  rotation:t?t.rotationRMSEDeg<=k.maxRotationRMSEDeg?'pass':'fail':'not evaluated',
  scale:t?.estimatedScale==null?'not evaluated':Math.abs(t.estimatedScale-1)<=k.maxScaleError?'pass':'fail',
  processing:report.errors===0?'pass':'fail'
 };
 const values=Object.values(checks);
 return {thresholds:k,checks,trajectoryScreen:report.complete===false?'inconclusive':values.includes('fail')?'fail':values.includes('not evaluated')?'inconclusive':'pass',surfacePlacement:'not evaluated'};
}
export async function replayRecording(module,recording,readFrame,{onFrame=()=>{},signal}={}){
 const r=validateRecording(recording),e=new module.SlamEngine(),c=r.calibration,rows=[];let i=0;
 const t=r.tuning??{},pick=(key,fallback,min,max)=>Number.isFinite(t[key])&&t[key]>=min&&t[key]<=max?t[key]:fallback;
 try{
  e.configure(c.fx,c.fy,c.cx,c.cy,r.width,r.height,c.k1??0,c.k2??0,c.p1??0,c.p2??0,pick('fastThreshold',15,1,255),pick('gyroNoise',.005,0,10),pick('accelNoise',.05,0,100),pick('gyroBiasNoise',.0005,0,10),pick('accelBiasNoise',.01,0,100),pick('lostThreshold',8,1,10000),pick('lostRecovery',15,1,10000),pick('lostGrace',5,0,10000),...(r.cameraFromImu??cameraFromDeviceQuat(0)));
  e.start();const origin=Math.min(r.frames[0].t,r.imu[0]?.t??Infinity),engineOrigin=r.clock==='page-relative'?0:origin;
  for(const f of r.frames){
   if(signal?.aborted)break;
   while(i<r.imu.length&&r.imu[i].t<=f.t){const s=r.imu[i++];e.feedImu(s.t-engineOrigin,...s.accel,...s.gyro);if(s.up)e.setFusedUp(...s.up);}
   if(f.up)e.setFusedUp(...f.up);
   const gray=await readFrame(f);if(!(gray instanceof Uint8Array)||gray.length!==r.width*r.height)throw Error('Incorrect grayscale frame size');
   const ptr=e.allocFrameBuffer(gray.length);module.HEAPU8.set(gray,ptr);
   const begin=performance.now(),code=e.processFrame(r.width,r.height,r.width,f.t-engineOrigin),ms=performance.now()-begin;
   const row={t:f.t-origin,motionAgeMs:i?(f.t-r.imu[i-1].t)*1000:null,code,status:e.getStatus(),confidence:e.poseConfidence(),reason:e.trackingReason(),quality:e.trackingQuality(),ms,
    position:[e.posePx(),e.posePy(),e.posePz()],quaternion:[e.poseQx(),e.poseQy(),e.poseQz(),e.poseQw()],planes:e.fetchPlanes(10),truth:f.truth??null};
   rows.push(row);onFrame(row,gray,f);
  }
 }finally{try{e.stop();}finally{e.delete();}}
 const tracked=rows.filter(x=>x.confidence===3&&x.code===0&&x.status===2);
 const times=rows.map(x=>x.ms).sort((a,b)=>a-b);
 let recoveries=0,lost=0,ever=false,previous=false;
 for(const x of rows){const ok=x.confidence===3&&x.code===0&&x.status===2;if(previous&&!ok)lost++;if(!previous&&ok&&ever)recoveries++;ever||=ok;previous=ok;}
 const report={complete:rows.length===r.frames.length,source:r.source??'unspecified',frames:rows.length,imuSamples:i,metricFrames:tracked.length,firstMetricSeconds:tracked[0]?.t??null,losses:lost,recoveries,p95ProcessingMs:times.length?times[Math.floor(.95*(times.length-1))]:null,metricCoverageAfterInit:tracked.length?tracked.length/(rows.length-rows.indexOf(tracked[0])):null,trajectory:trajectoryMetrics(rows),stability:stabilityMetrics(rows),maxPlanes:rows.reduce((n,x)=>Math.max(n,x.planes),0),errors:rows.filter(x=>x.code!==0).length};
 report.evaluation=assessReplay(report);
 const observed=rows.map((row,j)=>({row,live:r.frames[j]?.observed})).filter(x=>x.live);
 if(observed.length){const delivered=observed.filter(x=>x.live.delivered&&x.row.code===0&&finite(x.live.position,3)&&finite(x.live.quaternion,4)&&Math.hypot(...x.live.quaternion)>0);report.liveComparison={frames:observed.length,statusMatches:observed.filter(({row,live})=>row.status===live.status&&row.confidence===live.confidence&&row.reason===live.reason).length,poseSamples:delivered.length,positionRMSEM:delivered.length?Math.sqrt(delivered.reduce((n,{row,live})=>n+distance(row.position,live.position)**2,0)/delivered.length):null,rotationRMSEDeg:delivered.length?Math.sqrt(delivered.reduce((n,{row,live})=>n+qangle(row.quaternion,live.quaternion)**2,0)/delivered.length):null,note:'Agreement with original tracker outputs, not independent physical ground truth.'};}
 return {report,rows};
}
