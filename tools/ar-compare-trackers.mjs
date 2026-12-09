// Research only: compare on the exact intersection of reference-backed metric frames.
import {readFileSync} from 'node:fs';
import {trajectoryMetrics,stabilityMetrics} from '../shared/ar/replay.mjs';
export function compare(a,b){
 const valid=r=>r.code===0&&r.status===2&&r.confidence===3&&r.truth&&Array.isArray(r.position)&&Array.isArray(r.quaternion);
 if(a.rows.length!==b.rows.length)throw Error('Different timeline lengths');
 const ar=[],br=[];
 for(let i=0;i<a.rows.length;i++){
  const x=a.rows[i],y=b.rows[i];
  if(Math.abs(x.t-y.t)>1e-8||JSON.stringify(x.truth)!==JSON.stringify(y.truth))throw Error('Reference mismatch at '+i);
  if(valid(x)&&valid(y)){ar.push(x);br.push(y);}
  else {ar.push({...x,confidence:0});br.push({...y,confidence:0});}
 }
 const n=ar.filter(valid).length;
 return {frames:a.rows.length,sharedMetricFrames:n,sharedCoverage:n/a.rows.length,
  tinyvio:{full:a.report,matched:trajectoryMetrics(ar),matchedStability:stabilityMetrics(ar)},
  visloc:{full:b.report,matched:trajectoryMetrics(br),matchedStability:stabilityMetrics(br)},
  note:'First shared pose rigid alignment only, no scale fit. Matched accuracy does not replace whole-timeline initialization and coverage. Processing timings are sequential same-run host measurements, not mobile render performance.'};
}
const [a,b]=process.argv.slice(2);
if(a==='--self-test'){
 const row=(t,p,c=3)=>({t,code:0,status:2,confidence:c,position:[p,0,0],quaternion:[0,0,0,1],truth:{position:[t,0,0],quaternion:[0,0,0,1]}});
 const x={rows:[row(0,0),row(1,1),row(2,2),row(3,3)]},y={rows:[row(0,99,0),row(1,10),row(2,99,0),row(3,12)]};
 const r=compare(x,y);
 if(r.sharedMetricFrames!==2||r.tinyvio.matched.positionRMSEM!==0||r.visloc.matched.positionRMSEM!==0||r.visloc.matched.segments!==2)throw Error('Intersection test failed');
 let rejected=false;try{compare(x,{rows:y.rows.map((r,i)=>i===2?{...r,t:2.1}:r)});}catch{rejected=true;}if(!rejected)throw Error('Timestamp mismatch accepted');
 console.log('Matched-frame fixtures passed');
}else if(a&&b){console.log(JSON.stringify(compare(JSON.parse(readFileSync(a)),JSON.parse(readFileSync(b))),null,2));}
