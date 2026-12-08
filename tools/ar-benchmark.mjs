// Compare calibrated raw replay to controlled input perturbations.
// Usage: node tools/ar-benchmark.mjs recording.json [recording.json ...]
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {loadEngine} from './ar-replay.mjs';
import {replayRecording} from '../shared/ar/replay.mjs';
const reports=[];
for(const input of process.argv.slice(2)){
 const recording=JSON.parse(readFileSync(input,'utf8'));
 const read=f=>new Uint8Array(readFileSync(resolve(dirname(input),f.file)));
 const c=recording.calibration,f=.707*Math.max(recording.width,recording.height);
 const configurations=[
  ['calibrated',recording],
  ['focal-minus-15%',{...recording,calibration:{...c,fx:c.fx*.85,fy:c.fy*.85}}],
  ['focal-plus-15%',{...recording,calibration:{...c,fx:c.fx*1.15,fy:c.fy*1.15}}],
  ['browser-estimated-focal',{...recording,calibration:{...c,fx:f,fy:f}}],
  ['half-camera-rate',{...recording,frames:recording.frames.filter((_,i)=>i%2===0)}]
 ];
 for(const [variant,r] of configurations){
  const {report}=await replayRecording(await loadEngine(),r,read);
  reports.push({variant,calibration:r.calibration,...report});
 }
}
console.log(JSON.stringify(reports,null,2));
