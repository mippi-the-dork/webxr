import test from 'node:test';
import assert from 'node:assert/strict';
import {SensorRecording,parseSensorRecording,recordingLimits} from '../shared/ar/recording.mjs';
import {loadEngine} from '../tools/ar-replay.mjs';
import {replayRecording} from '../shared/ar/replay.mjs';
const make=limits=>{const r=new SensorRecording({consent:true,limits});r.configure({width:32,height:32,calibration:{fx:30,fy:30,cx:16,cy:16},cameraFromImu:[0,0,0,1],videoSize:[32,32]});return r;};
const sample=(gray,time)=>({gray,width:32,height:32,time,motion:[{t:time-1,accel:[0,0,9.81],gyro:[0,0,0]}],up:[0,0,1],raw:{status:1,confidence:0,reason:1},ready:false});
test('consented bounded recording preserves engine inputs, not the mutable capture buffer',async()=>{
 assert.throws(()=>new SensorRecording(),/consent/);const r=make({...recordingLimits,frames:2}),pixel=new Uint8Array(1024).fill(17);
 assert.ok(r.capture(sample(pixel,100)));pixel.fill(42);assert.ok(r.capture({...sample(pixel,170),markerReset:true}));assert.equal(r.capture(sample(pixel,240)),false);assert.equal(r.state,'finished');
 const bytes=new Uint8Array(await r.exportBlob().arrayBuffer()),{recording,frame}=parseSensorRecording(bytes);
 assert.equal(recording.frames.length,2);assert.equal(recording.frames[1].markerReset,true);assert.equal(recording.imu.length,2);assert.deepEqual(recording.frames[0].up,[0,0,1]);assert.equal(frame(recording.frames[0])[0],17);assert.equal(frame(recording.frames[1])[0],42);assert.equal(recording.frames[0].truth,undefined);assert.throws(()=>parseSensorRecording(bytes.subarray(0,-1)),/size/);
 const {report}=await replayRecording(await loadEngine(),recording,frame);assert.equal(report.frames,2);assert.equal(report.liveComparison.frames,2);assert.equal(report.trajectory,null);
 r.discard();assert.equal(r.bytes,0);assert.throws(()=>r.exportBlob(),/Stop/);
});
test('recording refuses invalid motion order and mismatched frame dimensions',()=>{const r=make();assert.ok(r.capture(sample(new Uint8Array(1024),100)));assert.equal(r.capture({...sample(new Uint8Array(1024),200),motion:[{t:90,accel:[0,0,9.81],gyro:[0,0,0]}]}),false);assert.equal(r.reason,'invalid motion order');const s=make();assert.equal(s.capture({...sample(new Uint8Array(1024),100),width:64}),false);assert.equal(s.state,'finished');});
test('recording parser rejects hostile manifest and sensor values before starting WASM',async()=>{
 const r=make();r.capture(sample(new Uint8Array(1024),100));r.finish();
 const original=new Uint8Array(await r.exportBlob().arrayBuffer()),n=new DataView(original.buffer).getUint32(8,true),json=JSON.parse(new TextDecoder().decode(original.subarray(12,12+n)));
 function encode(modify){const header=structuredClone(json);const value=modify(header)??header;const data=new TextEncoder().encode(JSON.stringify(value));const b=new Uint8Array(12+data.length+1024);b.set(original.subarray(0,8));new DataView(b.buffer).setUint32(8,data.length,true);b.set(data,12);return b;}
 for(const modify of [r=>{r.calibration.k1='x';},r=>{r.calibration.fx=1e100;},r=>{r.imu[0].gyro[0]=1e100;},r=>{r.imu[0].t=99;},r=>{r.frames[0].t=-1;},r=>{r.frames[0].markerReset='yes';},r=>{r.frames[0].marker={state:'tracking',cameraMatrix:Array(16).fill(0)};},r=>{r.frames[0].observed.quaternion=[0,0,0];},r=>{r.width=90000;},r=>{r.frames[0]=null;}]){
  assert.throws(()=>parseSensorRecording(encode(modify)));
 }
 let seed=7;for(let i=0;i<1000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const b=original.slice();b[seed%12]^=1<<(seed%8);assert.throws(()=>parseSensorRecording(b));}
});
