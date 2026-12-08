// Explicitly enabled, in-memory recording of the exact synchronized engine inputs.
// No audio, network, localStorage, device identifier or wall-clock date.
import {rigidMatrix} from './math.mjs';
import {validateRecording} from './replay.mjs';
export const recordingLimits=Object.freeze({bytes:64*1024*1024,seconds:30,frames:900,imu:12000,headerBytes:4*1024*1024});
const magic=new Uint8Array([65,82,82,69,67,49,10,0]);
const finite=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
const vec=(a,n)=>finite(a,n)?[...a]:null;
export class SensorRecording{
 constructor({consent=false,limits=recordingLimits}={}){
  if(consent!==true)throw Error('Explicit consent is required to record camera and sensor data.');
  this.limits=limits;this.frames=[];this.imu=[];this.pixels=[];this.bytes=0;this.state='armed';this.reason=null;this.config=null;
 }
 configure({width,height,calibration,cameraFromImu,orientation,videoSize,markerWidthMeters,calibrationSource,tuning}){
  if(this.config||this.state!=='armed')return;
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<16||height<16||width*height>this.limits.bytes||!finite(cameraFromImu,4)||![calibration?.fx,calibration?.fy,calibration?.cx,calibration?.cy].every(Number.isFinite))throw Error('Invalid recording configuration');
  this.config={width,height,calibration:{fx:calibration.fx,fy:calibration.fy,cx:calibration.cx,cy:calibration.cy},cameraFromImu:[...cameraFromImu],orientation:Number.isFinite(orientation)?orientation:0,videoSize:vec(videoSize,2),markerWidthMeters:Number.isFinite(markerWidthMeters)?markerWidthMeters:null,calibrationSource:String(calibrationSource??'unknown'),...(tuning?{tuning:{...tuning}}:{})};
  this.state='recording';
 }
 capture({gray,width,height,time,motion=[],up,raw,pose,ready,marker,markerReset=false,timingSource}){
  if(this.state!=='recording')return false;
  const {width:w,height:h}=this.config;
  if(width!==w||height!==h||!(gray instanceof Uint8Array)||gray.length!==w*h){this.finish('camera configuration changed');return false;}
  if(!Number.isFinite(time)||time<0||this.frames.length&&time<=this.frames.at(-1).t*1000){this.finish('invalid frame timestamp');return false;}
  if(this.frames.length>=this.limits.frames||this.bytes+gray.length>this.limits.bytes||this.imu.length+motion.length>this.limits.imu||(this.frames.length&&time-this.frames[0].t*1000>this.limits.seconds*1000)){this.finish('recording limit reached');return false;}
  const normalized=motion.map(s=>({t:s.t/1000,accel:vec(s.accel,3),gyro:vec(s.gyro,3)}));
  if(normalized.some((s,i)=>!Number.isFinite(s.t)||s.t>time/1000||!s.accel||!s.gyro||s.t<=(i?normalized[i-1].t:this.imu.at(-1)?.t??-Infinity))){this.finish('invalid motion order');return false;}
  const observed={delivered:!!pose,ready:!!ready,status:raw?.status??null,confidence:raw?.confidence??null,reason:raw?.reason??null,position:vec(raw?.position,3),quaternion:vec(raw?.quaternion,4)};
  const entry={t:time/1000,...(markerReset?{markerReset:true}:{}),up:vec(up,3),observed,marker:marker?{state:String(marker.state??''),cameraMatrix:vec(marker.cameraMatrix,16),scale:Number.isFinite(marker.scale)?marker.scale:null}:null};
  this.timingSource??=timingSource??null;this.frames.push(entry);this.imu.push(...normalized);this.pixels.push(gray.slice());this.bytes+=gray.length;return true;
 }
 finish(reason='stopped by tester'){if(this.state==='armed'||this.state==='recording'){this.state='finished';this.reason=reason;}}
 discard(){this.frames=[];this.imu=[];this.pixels=[];this.bytes=0;this.config=null;this.state='discarded';this.reason='discarded';}
 status(){return {state:this.state,reason:this.reason,frames:this.frames.length,imu:this.imu.length,bytes:this.bytes,seconds:this.frames.length>1?this.frames.at(-1).t-this.frames[0].t:0};}
 exportBlob(){
  if(this.state!=='finished'||!this.frames.length)throw Error('Stop the recording before exporting.');
  const recording={schema:'arrec-1',source:'Consented browser synchronized engine input',clock:'page-relative',timingSource:this.timingSource,...this.config,frames:this.frames,imu:this.imu,stopReason:this.reason};
  validateRecording(recording);
  const header=new TextEncoder().encode(JSON.stringify(recording));if(header.length>this.limits.headerBytes)throw Error('Recording header too large');
  const length=new Uint8Array(4);new DataView(length.buffer).setUint32(0,header.length,true);
  return new Blob([magic,length,header,...this.pixels],{type:'application/octet-stream'});
 }
}
export function parseSensorRecording(data){
 const bytes=data instanceof Uint8Array?data:new Uint8Array(data);
 if(bytes.length<12||bytes.length>12+recordingLimits.headerBytes+recordingLimits.bytes||!magic.every((v,i)=>bytes[i]===v))throw Error('Invalid AR recording file');
 const n=new DataView(bytes.buffer,bytes.byteOffset+8,4).getUint32(0,true);
 if(n===0||n>recordingLimits.headerBytes||12+n>bytes.length)throw Error('Invalid recording header size');
 const recording=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(12,12+n)));
 if(!recording||recording.schema!=='arrec-1'||recording.clock!=='page-relative'||!Array.isArray(recording.frames)||recording.frames.length>recordingLimits.frames||!Array.isArray(recording.imu)||recording.imu.length>recordingLimits.imu)throw Error('Unsupported recording format');
 validateRecording(recording);
 if(recording.frames[0].t<0||recording.frames.at(-1).t-recording.frames[0].t>recordingLimits.seconds+1e-6||recording.imu.some(s=>s.t<0||s.t>recording.frames.at(-1).t))throw Error('Invalid recording time range');
 if(recording.markerWidthMeters!=null&&(!Number.isFinite(recording.markerWidthMeters)||recording.markerWidthMeters<.02||recording.markerWidthMeters>1))throw Error('Invalid marker width');
 for(const f of recording.frames){
  if(f.markerReset!=null&&typeof f.markerReset!=='boolean')throw Error('Invalid marker reset');
  if(f.marker!=null&&(typeof f.marker.state!=='string'||f.marker.state.length>128||(f.marker.cameraMatrix!=null&&!rigidMatrix(f.marker.cameraMatrix))||(f.marker.scale!=null&&(!Number.isFinite(f.marker.scale)||f.marker.scale<=0))))throw Error('Invalid observed marker');
  const o=f.observed;if(o!=null&&(typeof o.delivered!=='boolean'||typeof o.ready!=='boolean'||(o.position!=null&&!finite(o.position,3))||(o.quaternion!=null&&!finite(o.quaternion,4))||['status','confidence','reason'].some(k=>o[k]!=null&&!Number.isInteger(o[k]))))throw Error('Invalid observed pose');
 }
 const stride=recording.width*recording.height,offset=12+n;
 if(stride*recording.frames.length>recordingLimits.bytes||offset+stride*recording.frames.length!==bytes.length)throw Error('Recording payload size does not match manifest');
 const indexes=new Map(recording.frames.map((f,i)=>[f,i]));
 return {recording,frame:f=>{const i=indexes.get(f);if(i===undefined)throw Error('Unknown recording frame');return bytes.subarray(offset+i*stride,offset+(i+1)*stride);}};
}
