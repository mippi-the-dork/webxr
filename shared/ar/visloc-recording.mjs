// Separate exact-input format: visloc needs the motion sample AFTER exposure.
// All times are integer nanoseconds relative to the first accepted IMU sample.
// No raw data is retained unless the tester explicitly opts in.
import {recordingLimits} from './recording.mjs';
import {rigidMatrix} from './math.mjs';
const magic=new Uint8Array([65,82,86,73,83,49,10,0]);
const finite=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(Number.isFinite);
const ns=t=>Number.isSafeInteger(t)&&t>=0;
const positive=v=>Number.isFinite(v)&&v>0;
const status=s=>typeof s==='string'&&s.length<=80&&/^(wait|init|track|coast|reset)(:.*)?$/.test(s);
export const vislocSchema='arvis-1',vislocRevision='ec628ee84d8d7355f90e1a1ad686573ee4184f35';
export function validateVislocCapture(r){
 if(r?.schema!==vislocSchema||r.revision!==vislocRevision||r.clock!=='relative-ns')throw Error('Unsupported visloc capture');
 const g=r.rig;
 if(!g||!Number.isInteger(g.width)||!Number.isInteger(g.height)||g.width<50||g.height<50||g.width>480||g.height>480||![g.fx,g.fy,g.imuRateHz,g.frameRateHz,g.accelNoise,g.gyroNoise,g.accelBiasWalk,g.gyroBiasWalk].every(positive)||!Number.isFinite(g.cx)||!Number.isFinite(g.cy)||g.cx<0||g.cx>g.width||g.cy<0||g.cy>g.height||!finite(g.distortion,4)||!finite(g.imuFromCamera,7)||Math.abs(Math.hypot(...g.imuFromCamera.slice(0,4))-1)>.001)throw Error('Invalid visloc rig');
 if(!Number.isFinite(r.markerWidthMeters)||r.markerWidthMeters<.02||r.markerWidthMeters>1)throw Error('Invalid marker width');
 if(!Array.isArray(r.frames)||!r.frames.length||r.frames.length>recordingLimits.frames||r.frames.length*g.width*g.height>recordingLimits.bytes)throw Error('Invalid frame count');
 let lastFrame=-1,lastImu=-1,count=0;
 for(const f of r.frames){
  if(!ns(f.t)||f.t<=lastFrame||f.t-r.frames[0].t>30e9||!Array.isArray(f.imu)||f.imu.length%7||f.imu.length>512*7||!f.imu.every(Number.isFinite))throw Error('Invalid visloc frame');
  for(let i=0;i<f.imu.length;i+=7){const t=f.imu[i];if(!ns(t)||t<=lastImu||t>f.t+120e6)throw Error('Invalid motion bracket');lastImu=t;count++;}
  if(lastImu<f.t||lastImu-f.t>120e6||count>recordingLimits.imu)throw Error('Missing or excessive motion');
  if(f.observed!==null&&(!status(f.observed?.status)||f.observed.camera!==null&&!finite(f.observed.camera,7)||f.observed.resets!==null&&(!Number.isInteger(f.observed.resets)||f.observed.resets<0)||f.observed.connected!==null&&(!Number.isInteger(f.observed.connected)||f.observed.connected<0)))throw Error('Invalid observed result');
  if(f.fusion!==null&&(!['searching','marker','bridged'].includes(f.fusion?.state)||f.fusion.cameraMatrix!==null&&!rigidMatrix(f.fusion.cameraMatrix)))throw Error('Invalid fusion observation');
  lastFrame=f.t;
 }
 return r;
}
export class VislocRecording{
 constructor({consent=false}={}){if(consent!==true)throw Error('Explicit consent required');this.state='armed';this.frames=[];this.pixels=[];this.bytes=0;this.imuCount=0;this.reason=null;this.config=null;}
 configure(rig,markerWidthMeters){if(this.state!=='armed')return;const {width,height,fx,fy,cx,cy,distortion,imuFromCamera,imuRateHz,frameRateHz,accelNoise,gyroNoise,accelBiasWalk,gyroBiasWalk}=rig;this.config={rig:{width,height,fx,fy,cx,cy,distortion:[...distortion],imuFromCamera:[...imuFromCamera],imuRateHz,frameRateHz,accelNoise,gyroNoise,accelBiasWalk,gyroBiasWalk},markerWidthMeters};this.state='recording';}
 submit(t,gray,imu){if(this.state!=='recording')return null;
  if(this.frames.length>=recordingLimits.frames||this.bytes+gray.length>recordingLimits.bytes||this.imuCount+imu.length/7>recordingLimits.imu||(this.frames.length&&t-this.frames[0].t>30e9)){this.finish('recording limit reached');return null;}
  const entry={t,imu:Array.from(imu),observed:null,fusion:null};this.frames.push(entry);this.pixels.push(gray.slice());this.bytes+=gray.length;this.imuCount+=imu.length/7;return entry;
 }
 result(entry,result,fusion){if(this.state!=='recording'||!entry||!result)return;const camera=Array.from(result.camera??[]);entry.observed={status:result.status,camera:finite(camera,7)?camera:null,resets:Number.isInteger(result.resets)?result.resets:null,connected:Number.isInteger(result.connected)?result.connected:null};if(fusion)entry.fusion={state:fusion.state,cameraMatrix:fusion.cameraMatrix?.slice()??null};}
 finish(reason='stopped by tester'){if(['armed','recording'].includes(this.state)){this.state='finished';this.reason=String(reason).slice(0,240);}}
 discard(){this.frames=[];this.pixels=[];this.bytes=0;this.imuCount=0;this.config=null;this.state='discarded';this.reason='discarded';}
 status(){return {state:this.state,reason:this.reason,frames:this.frames.length,imu:this.imuCount,bytes:this.bytes,seconds:this.frames.length>1?(this.frames.at(-1).t-this.frames[0].t)/1e9:0};}
 exportBlob(){if(this.state!=='finished'||!this.frames.length)throw Error('Stop recording before exporting');const r=validateVislocCapture({schema:vislocSchema,revision:vislocRevision,clock:'relative-ns',...this.config,frames:this.frames,stopReason:this.reason});const h=new TextEncoder().encode(JSON.stringify(r));if(h.length>recordingLimits.headerBytes)throw Error('Header too large');const n=new Uint8Array(4);new DataView(n.buffer).setUint32(0,h.length,true);return new Blob([magic,n,h,...this.pixels],{type:'application/octet-stream'});}
}
export function parseVislocCapture(data){const b=data instanceof Uint8Array?data:new Uint8Array(data);if(b.length<12||b.length>12+recordingLimits.headerBytes+recordingLimits.bytes||!magic.every((v,i)=>b[i]===v))throw Error('Invalid visloc capture');const n=new DataView(b.buffer,b.byteOffset+8,4).getUint32(0,true);if(!n||n>recordingLimits.headerBytes||12+n>b.length)throw Error('Invalid capture header');const r=validateVislocCapture(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b.subarray(12,12+n))));const stride=r.rig.width*r.rig.height;if(12+n+stride*r.frames.length!==b.length)throw Error('Invalid image payload');return {recording:r,frame:i=>{if(!Number.isInteger(i)||i<0||i>=r.frames.length)throw Error('Invalid frame index');return b.subarray(12+n+i*stride,12+n+(i+1)*stride);}};}
