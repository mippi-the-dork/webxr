import assert from 'node:assert/strict';
import {VislocRecording,parseVislocCapture} from '../shared/ar/visloc-recording.mjs';
assert.throws(()=>new VislocRecording());
const r=new VislocRecording({consent:true}),rig={width:64,height:64,fx:48,fy:48,cx:32,cy:32,distortion:[0,0,0,0],imuFromCamera:[0,1,0,0,0,0,0],imuRateHz:60,frameRateHz:30,accelNoise:.0144,gyroNoise:.0072,accelBiasWalk:2.1e-5,gyroBiasWalk:5.1e-6};
r.configure(rig,.15);const image=new Uint8Array(4096).fill(42),sample=new Float64Array([0,0,0,0,0,0,9.81,20000000,0,0,0,0,0,9.81]);
const a=r.submit(10000000,image,sample);r.result(a,{status:'wait',camera:null},{state:'searching',cameraMatrix:null});r.submit(15000000,image,new Float64Array());image.fill(0);r.finish();
const bytes=new Uint8Array(await r.exportBlob().arrayBuffer()),p=parseVislocCapture(bytes);assert.equal(p.recording.frames.length,2);assert.equal(p.frame(0)[0],42);assert.equal(p.recording.frames[1].imu.length,0);assert.throws(()=>parseVislocCapture(bytes.subarray(0,bytes.length-1)));assert.throws(()=>p.frame(2));r.discard();assert.equal(r.bytes,0);console.log('Visloc capture consent, exact brackets, immutable pixels, empty batch, truncation and discard passed');
