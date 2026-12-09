// Research: estimate on prefix, apply once to a fresh replay, score only held-out suffix.
import {readFile,writeFile} from 'node:fs/promises';
import {dirname,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {makeRig,replayVisloc} from './ar-visloc-adapter.mjs';
import {validateRecording,trajectoryMetrics} from '../shared/ar/replay.mjs';
const [modulePath,manifest,calibration,output]=process.argv.slice(2);
const original=validateRecording(JSON.parse(await readFile(manifest,'utf8'))),cal=JSON.parse(await readFile(calibration,'utf8'));
const mod=await import(pathToFileURL(resolve(modulePath)).href);
await mod.default({module_or_path:await readFile(resolve(dirname(modulePath),'visloc_wasm_bg.wasm'))});
const read=f=>readFile(resolve(dirname(manifest),f.file)),rig=makeRig(original,cal,'full-extrinsics');
const split=original.frames[Math.floor(original.frames.length*.5)].t;
const run=async(r,options={})=>{const out=await replayVisloc(mod.Vio,r,rig,read,()=>performance.now(),options);if(out.fatal)throw Error(out.fatal);return out;};
const baseline=await run(original),results=[];
for(const injectedMs of [0,-3,3,-5,5,-10,10,-20,20,'drift']){
 const input=structuredClone(original);input.imu=input.imu.map(s=>({...s,t:s.t+(injectedMs==='drift'?(-20+40*Math.max(0,Math.min(1,(s.t-original.frames[0].t)/(original.frames.at(-1).t-original.frames[0].t)))):injectedMs)/1000}));
 const candidates=[];let last=-Infinity;
 const raw=await run(input,{inspect:true,observe(session,row,f){
  if(f.t>=split||f.t-last<.25)return;last=f.t;
  const s=session.timeSync();if(s&&Number.isFinite(s.offsetMs)&&Math.abs(s.offsetMs)<=50&&s.correlation>=.95&&s.intervals>=10)candidates.push({t:f.t,offsetMs:s.offsetMs,correlation:s.correlation});
 }});
 const recent=candidates.slice(-3),offsets=recent.map(s=>s.offsetMs).sort((a,b)=>a-b);
 const consistent=offsets.length===3&&offsets[2]-offsets[0]<=3;
 const accepted=consistent&&Math.abs(offsets[1])>=5;
 const correctionMs=accepted?offsets[1]:null;
 const correctedInput=structuredClone(input);if(accepted)correctedInput.imu=correctedInput.imu.map(s=>({...s,t:s.t-correctionMs/1000}));
 const corrected=accepted?await run(correctedInput):null;
 const start=Math.floor(original.frames.length*.5);
 const variants=[baseline,raw,...(corrected?[corrected]:[])];
 const matched=variants.map(v=>v.rows.map((row,i)=>i>=start&&variants.every(x=>x.rows[i]?.confidence===3&&x.rows[i]?.truth)?row:{...row,confidence:0}));
 results.push({injectedMs,split,accepted,consistent,correctionMs,candidates,heldOutFrames:original.frames.length-start,matchedFrames:matched[0].filter(x=>x.confidence===3).length,baseline:trajectoryMetrics(matched[0]),uncorrected:trajectoryMetrics(matched[1]),corrected:corrected?trajectoryMetrics(matched[2]):null,coverage:variants.map(v=>v.rows.slice(start).filter(x=>x.confidence===3).length/(original.frames.length-start)),note:'Correction fitted from first half only; fresh replay uses fixed correction throughout, held-out scoring on same frame indices. Not live correction.'});
}
await writeFile(output,JSON.stringify({source:original.source,results},null,2));
