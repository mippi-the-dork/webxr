// Research only. No camera permission, no runtime provider, no ground truth passed to Vio.
import {readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {makeRig,replayVisloc} from './ar-visloc-adapter.mjs';
import {applyVariant} from './ar-visloc-variants.mjs';
import {validateRecording} from '../shared/ar/replay.mjs';
import {MarkerBridge} from '../shared/ar/marker-bridge.mjs';
import * as T from '../ice-cream-park/vendor/three.module.js';
const [modulePath,manifest,calibration,output]=process.argv.slice(2);
const r=validateRecording(JSON.parse(await readFile(manifest,'utf8'))),cal=JSON.parse(await readFile(calibration,'utf8'));
const mod=await import(pathToFileURL(resolve(modulePath)).href);
await mod.default({module_or_path:await readFile(resolve(dirname(modulePath),'visloc_wasm_bg.wasm'))});
const read=f=>readFile(resolve(dirname(manifest),f.file));
const worldQ=new T.Quaternion(-Math.SQRT1_2,0,0,Math.SQRT1_2),flip=new T.Quaternion(1,0,0,0);
const pose=(p,q)=>new T.Matrix4().compose(new T.Vector3(...p).applyQuaternion(worldQ),worldQ.clone().multiply(new T.Quaternion(...q)).multiply(flip),new T.Vector3(1,1,1));
const unpack=m=>({p:new T.Vector3().setFromMatrixPosition(m),q:new T.Quaternion().setFromRotationMatrix(m)});
const result={source:r.source,calibrationEstimates:{},landmarks:[],hybrid:[]};
for(const variant of ['baseline','imu-minus20ms','imu-plus20ms','focal-minus15','focal-plus15']){
 const rec=structuredClone(r),rig=makeRig(rec,cal,'full-extrinsics'),{options}=applyVariant(rec,rig,variant);
 const estimates=[];let previous=-Infinity;
 const replay=await replayVisloc(mod.Vio,rec,rig,read,()=>performance.now(),{...options,inspect:true,observe(session,row,f){
  if(f.t-previous<.25)return;previous=f.t;
  const s=session.timeSync();if(s)estimates.push({t:f.t,offsetMs:s.offsetMs,correlation:s.correlation,axisSpread:s.axisSpread,focalScale:s.focalScale,rotationErrorDeg:s.rotationErrorDeg,intervals:s.intervals,rateRadS:s.rateRadS});
  if(variant==='baseline'){
   const points=Array.from(session.landmarks());
   if(points.length%3||!points.every(Number.isFinite))throw Error('Invalid landmarks');
   // Horizontal height bins, +Z up. Evidence of coplanar support only, not a plane hit.
   const bins=new Map();for(let i=0;i<points.length;i+=3){const [x,y,z]=points.slice(i,i+3),k=Math.floor(z/.04);const b=bins.get(k)??{n:0,minX:x,maxX:x,minY:y,maxY:y};b.n++;b.minX=Math.min(b.minX,x);b.maxX=Math.max(b.maxX,x);b.minY=Math.min(b.minY,y);b.maxY=Math.max(b.maxY,y);bins.set(k,b);}
   const candidates=[...bins].map(([k,b])=>({heightM:(k+.5)*.04,count:b.n,extentX:b.maxX-b.minX,extentY:b.maxY-b.minY})).filter(b=>b.count>=8&&b.extentX>=.2&&b.extentY>=.2).sort((a,b)=>b.count-a.count).slice(0,5);
   result.landmarks.push({t:f.t,ready:row.confidence===3,points:points.length/3,candidates});
  }
 }});
 result.calibrationEstimates[variant]={estimates,processed:replay.processed,fatal:replay.fatal};
 if(replay.fatal||replay.processed!==rec.frames.length)throw Error('Incomplete replay '+variant+': '+replay.fatal);
 if(variant!=='baseline')continue;
 for(const noisy of [false,true]){
  const bridge=new MarkerBridge(T);let alignment=null,prevReset=null,origin=null,off=0,bridged=0,rawSq=0,correctedSq=0;const states={};
  for(const row of replay.rows){
   const valid=row.confidence===3&&row.truth;const v=valid?pose(row.position,row.quaternion):null;
   const truth=row.truth?pose(row.truth.position,row.truth.quaternion):null;
   if(valid&&!alignment){alignment=v.clone().multiply(truth.clone().invert());origin=row.t;}
   const reference=alignment&&truth?alignment.clone().multiply(truth):null;
   if(prevReset!==null&&row.resets!==prevReset)bridge.invalidate('estimator reset');
   prevReset=row.resets??prevReset;
   const visible=origin!==null&&Math.floor((row.t-origin)/1.5)%2===0;
   const marker=visible&&reference?reference.clone():null;
   if(marker&&noisy){const p=unpack(marker);p.p.add(new T.Vector3(.003*Math.sin(row.t*31),.003*Math.cos(row.t*23),.003*Math.sin(row.t*17)));p.q.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI/180*Math.sin(row.t*19)));marker.compose(p.p,p.q,new T.Vector3(1,1,1));}
   bridge.update({time:row.t*1000,markerCamera:marker?.toArray(),vioCamera:v?.toArray(),vioReady:!!v});
   const s=bridge.sample(row.t*1000);states[s.state]=(states[s.state]??0)+1;
   if(!visible&&valid&&reference){off++;if(s.state==='bridged'){bridged++;const ref=unpack(reference).p;rawSq+=unpack(v).p.distanceToSquared(ref);correctedSq+=unpack(new T.Matrix4().fromArray(s.cameraMatrix)).p.distanceToSquared(ref);}}
  }
  result.hybrid.push({noisy,offMarkerMetricFrames:off,bridged,states,rawRMSEM:bridged?Math.sqrt(rawSq/bridged):null,bridgedRMSEM:bridged?Math.sqrt(correctedSq/bridged):null,note:'Simulated marker oracle only; first pose alignment, no fitted global scale, no physical marker or surface claim.'});
 }
}
await writeFile(output,JSON.stringify(result,null,2));
