// Accelerated clock exercises bounded collections and lifecycle transitions;
// this is NOT 30/60 minutes of physical elapsed time or thermal measurement.
import assert from 'node:assert/strict';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {MarkerBridge} from '../shared/ar/marker-bridge.mjs';
import {TrackingGate} from '../shared/ar/tracking-gate.mjs';
import {ARDiagnostics} from '../shared/ar/diagnostics.mjs';
import {FrameTiming} from '../shared/ar/timing.mjs';
import {ManagedProvider} from '../shared/ar/lifecycle.mjs';
import {SquareMarkerDetector,MARKER_GRID} from '../shared/ar/marker.mjs';
const one=new T.Vector3(1,1,1),q=new T.Quaternion(),matrix=(x,y=.4,z=0)=>new T.Matrix4().compose(new T.Vector3(x,y,z),q,one).toArray();
const sessions=[];
for(const minutes of [30,60]){
 global.gc?.();const heapStart=process.memoryUsage().heapUsed,start=performance.now(),bridge=new MarkerBridge(T),diag=new ARDiagnostics({provider:'marker',now:0}),gate=new TrackingGate(),timing=new FrameTiming();
 let placed=false,seenBridge=0,seenLoss=0,seenConfirmation=0,stops=0;
 for(let i=1;i<=minutes*60*15;i++){
  const time=i*1000/15,cycle=i%120,x=(cycle<60?cycle:120-cycle)*.004,marker=cycle<55||cycle>105,vio=cycle!==80;
  timing.enqueue('motion',{t:time-2,accel:[0,9.81,0],gyro:[0,0,0]},time);
  timing.drain(timing.frame(i,time),()=>{},()=>{},time);
  bridge.update({time,markerCamera:marker?matrix(x):null,vioCamera:vio?matrix(x/1.5,.4/1.5):null,vioReady:vio});
  const b=bridge.sample(time),sample={tracking:b.cameraMatrix?'tracking':'searching',cameraMatrix:b.cameraMatrix,placementMatrix:b.state==='marker'?matrix(0,0):null,metric:!!b.cameraMatrix,marker:{...b,cameraMatrix:undefined}};
  const result=gate.update(sample,placed);if(result.placementMatrix)placed=true;if(b.state==='bridged')seenBridge++;if(!b.cameraMatrix){seenLoss++;assert.equal(result.canInteract,false);}
  if(result.needsConfirmation){seenConfirmation++;assert.equal(result.canInteract,false);gate.confirm();}
  diag.frame(sample,time);
  assert.ok(bridge.pairs.length<=20&&diag.intervals.length<=600&&diag.transitions.length<=100&&timing.motion.length<=512);
  if(i%900===0){const p=new ManagedProvider({id:'fixture',start:async()=>{},stop:async()=>{stops++;},sample:()=>sample});await p.start();await p.stop();assert.equal(p.sample().tracking,'searching');}
 }
 global.gc?.();sessions.push({virtualMinutes:minutes,frames:diag.frames,actualElapsedMs:performance.now()-start,heapChangeBytes:process.memoryUsage().heapUsed-heapStart,bridgeFrames:seenBridge,untrackedFrames:seenLoss,confirmations:seenConfirmation,lifecycleCycles:stops,diagnosticIntervals:diag.intervals.length,diagnosticEvents:diag.transitions.length});
 assert.ok(seenBridge>0&&seenLoss>0&&seenConfirmation>0);
}
// Real wall-clock processing time for bounded detector workload.
const detector=new SquareMarkerDetector(),w=640,h=480,gray=new Uint8Array(w*h).fill(230),times=[];
for(let y=0;y<7;y++)for(let x=0;x<7;x++)if(MARKER_GRID[y][x]==='1')for(let r=0;r<25;r++)gray.fill(20,(150+y*25+r)*w+230+x*25,(150+y*25+r)*w+230+(x+1)*25);
for(let i=0;i<600;i++){const start=performance.now();assert.ok(detector.detect(gray,w,h));times.push(performance.now()-start);}
times.sort((a,b)=>a-b);
console.log(JSON.stringify({sessions,detector:{frames:times.length,resolution:[w,h],p50Ms:times[299],p95Ms:times[569],maxMs:times.at(-1),workingBufferBytes:detector.seen.byteLength+detector.queue.byteLength},limitations:'Accelerated virtual 30/60-minute state-machine sessions, not elapsed or physical endurance; detector CPU measured on this host; no GPU, battery, or thermals.'},null,2));
