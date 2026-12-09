// Offline WASM parameter screening across independent reference trajectories.
// Never select an option merely for a low RMS on a late/short tracking segment.
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {loadEngine} from './ar-replay.mjs';
import {replayRecording} from '../shared/ar/replay.mjs';
const defaults={fastThreshold:15,gyroNoise:.005,accelNoise:.05,gyroBiasNoise:.0005,accelBiasNoise:.01,lostThreshold:8,lostRecovery:15,lostGrace:5};
const variants=[
 ['baseline',{}],['fast-8',{fastThreshold:8}],['fast-25',{fastThreshold:25}],['fast-40',{fastThreshold:40}],
 ['imu-noise-quarter',{gyroNoise:.00125,accelNoise:.0125}],['imu-noise-fourfold',{gyroNoise:.02,accelNoise:.2}],
 ['accel-noise-quarter',{accelNoise:.0125}],['accel-noise-fourfold',{accelNoise:.2}],
 ['bias-noise-quarter',{gyroBiasNoise:.000125,accelBiasNoise:.0025}],['bias-noise-fourfold',{gyroBiasNoise:.002,accelBiasNoise:.04}],
 ['accel-noise-10x',{accelNoise:.5}],['gyro-noise-10x',{gyroNoise:.05}]
];
if(process.argv.length<3)throw Error('Provide prepared independent recording manifests');
const results=[];
for(const path of process.argv.slice(2)){
 const recording=JSON.parse(readFileSync(path,'utf8')),read=f=>new Uint8Array(readFileSync(resolve(dirname(path),f.file)));
 const screen=[];
 for(const [variant,overrides] of variants){
  const tuning={...defaults,...overrides};
  const {report}=await replayRecording(await loadEngine(),{...recording,tuning},read);
  screen.push({variant,tuning,...report});console.error(recording.source,variant,report.metricFrames,report.evaluation.trajectoryScreen);
 }
 results.push({source:recording.source,variants:screen});
}
const summary=variants.map(([variant])=>{
 const runs=results.map(x=>x.variants.find(v=>v.variant===variant));
 return {variant,passes:runs.filter(r=>r.evaluation.trajectoryScreen==='pass').length,failures:runs.filter(r=>r.evaluation.trajectoryScreen==='fail').length,inconclusive:runs.filter(r=>r.evaluation.trajectoryScreen==='inconclusive').length,metricFrames:runs.reduce((n,r)=>n+r.metricFrames,0),errors:runs.reduce((n,r)=>n+r.errors,0)};
});
console.log(JSON.stringify({note:'Exploratory fixed parameter sweep. All independent trajectories screened without fitting scale or changing acceptance thresholds. No default selected. Not physical device calibration.',summary,results},null,2));
