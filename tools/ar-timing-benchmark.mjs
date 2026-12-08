// Timing perturbations on synchronized real sensor recordings. Positive IMU
// offset means the motion sample is labeled later than its original time.
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {loadEngine} from './ar-replay.mjs';
import {replayRecording} from '../shared/ar/replay.mjs';
const reports=[];
for(const input of process.argv.slice(2)){
 const recording=JSON.parse(readFileSync(input,'utf8'));
 const read=f=>new Uint8Array(readFileSync(resolve(dirname(input),f.file)));
 const baseline=await replayRecording(await loadEngine(),recording,read);
 const start=baseline.report.firstMetricSeconds;
 const origin=Math.min(recording.frames[0].t,recording.imu[0]?.t??Infinity);
 const configurations=[...[-50,-20,20,50].map(offsetMs=>({variant:'imu-offset-'+offsetMs+'ms',offsetMs,r:{...recording,imu:recording.imu.map(s=>({...s,t:s.t+offsetMs/1000}))},read})),
  {variant:'imu-approx-60Hz',r:{...recording,imu:recording.imu.filter((s,i,a)=>i===0||Math.floor(s.t*60)!==Math.floor(a[i-1].t*60))},read},
  {variant:'imu-approx-100Hz',r:{...recording,imu:recording.imu.filter((s,i,a)=>i===0||Math.floor(s.t*100)!==Math.floor(a[i-1].t*100))},read}];
 if(start!==null&&recording.frames.at(-1).t-origin>start+.8){
  const blackoutStart=start+.25,blackoutEnd=blackoutStart+.5;
  configurations.push({variant:'visual-blackout-500ms',blackoutStart,blackoutEnd,r:recording,read:f=>f.t-origin>=blackoutStart&&f.t-origin<blackoutEnd?new Uint8Array(recording.width*recording.height):read(f)});
 }
 reports.push({variant:'synchronized-reference',...baseline.report});
 for(const {variant,r,read:reader,...metadata} of configurations){
  const {report}=await replayRecording(await loadEngine(),r,reader);
  reports.push({variant,...metadata,...report});
 }
}
console.log(JSON.stringify(reports,null,2));
