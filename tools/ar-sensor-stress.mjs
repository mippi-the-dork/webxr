// Seeded input faults around analytic reference motion; not a physical recording.
// No tracking thresholds are tuned from these deliberately adversarial cases.
import {loadEngine,syntheticRecording} from './ar-replay.mjs';
import {readFileSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {replayRecording} from '../shared/ar/replay.mjs';
const input=process.argv[2];
const {recording,frame}=input?{recording:JSON.parse(readFileSync(input,'utf8')),frame:f=>new Uint8Array(readFileSync(resolve(dirname(input),f.file)))}:syntheticRecording({dropout:false,seconds:8});
const origin=recording.frames[0].t;
const {width:w,height:h,calibration:c}=recording;
let seed=0x23ad918;
const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const noise=()=>Math.sqrt(-2*Math.log(Math.max(1e-12,rng())))*Math.cos(2*Math.PI*rng());
const perturb=(sigmaA,sigmaG,biasA=0,biasG=0)=>recording.imu.map(s=>({...s,accel:s.accel.map((x,i)=>x+sigmaA*noise()+biasA*(i===0?1:0)),gyro:s.gyro.map((x,i)=>x+sigmaG*noise()+biasG*(i===1?1:0))}));
const distort=(f,k1)=>{
 const input=frame(f),output=new Uint8Array(w*h).fill(125);
 // Inverse mapping: r_distorted = r_ideal * (1 + k1*r_ideal^2).
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const dx=(x-c.cx)/c.fx,dy=(y-c.cy)/c.fy,rd=Math.hypot(dx,dy);let ru=rd;
  if(k1<0&&rd>2/3*Math.sqrt(-1/(3*k1)))continue;
  for(let i=0;i<12;i++)ru-=(ru*(1+k1*ru*ru)-rd)/(1+3*k1*ru*ru);
  const scale=rd?ru/rd:1,sx=Math.round(c.cx+dx*scale*c.fx),sy=Math.round(c.cy+dy*scale*c.fy);
  if(sx>=0&&sx<w&&sy>=0&&sy<h)output[y*w+x]=input[sy*w+sx];
 }
 return output;
};
const variants=[
 ['baseline',recording,frame],
 ['noise-low',{...recording,imu:perturb(.05,.005)},frame],
 ['noise-high',{...recording,imu:perturb(.3,.03)},frame],
 ['bias',{...recording,imu:perturb(0,0,.15,.02)},frame],
 ['jitter-plus-minus-3ms',{...recording,imu:recording.imu.map(s=>({...s,t:Math.max(0,s.t+(rng()-.5)*.006)})).sort((a,b)=>a.t-b.t)},frame],
 ['imu-drop-25-percent',{...recording,imu:recording.imu.filter((_,i)=>i===0||rng()>.25)},frame],
 ['imu-blackout-500ms',{...recording,imu:recording.imu.filter(s=>s.t<origin+3||s.t>=origin+3.5)},frame],
 ['camera-drop-25-percent',{...recording,frames:recording.frames.filter((_,i)=>i===0||rng()>.25)},frame],
 ['camera-blackout-500ms',recording,f=>f.t>=origin+3&&f.t<origin+3.5?new Uint8Array(w*h):frame(f)],
 ['principal-point-offset-12px',{...recording,calibration:{...c,cx:c.cx+12,cy:c.cy-12}},frame],
 ['anisotropic-focal-error',{...recording,calibration:{...c,fx:c.fx*1.1,fy:c.fy*.9}},frame],
 ['barrel-k1-minus-0.15',recording,f=>distort(f,-.15)],
 ['pincushion-k1-plus-0.15',recording,f=>distort(f,.15)]
];
const results=[];
for(const [variant,r,read] of variants){
 const {report}=await replayRecording(await loadEngine(),r,read);
 results.push({variant,calibration:r.calibration,...report});console.error(variant,'completed');
}
console.log(JSON.stringify({seed:'0x23ad918',note:'Deterministic added noise, bias, timing, dropout and radial distortion, on the specified reference recording or analytic smoke fixture. Noise is not measured from real devices. No runtime thresholds selected from these tests.',results},null,2));
