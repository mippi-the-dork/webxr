// Usage: node tools/ar-visloc-replay.mjs /path/visloc_wasm.js recording.json calibration.json rotation-only|full-extrinsics
// Use a locally built, pinned single-threaded wasm-bindgen web package.
import {readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {makeRig,replayVisloc,fixtureTests} from './ar-visloc-adapter.mjs';
import {validateRecording,trajectoryMetrics,stabilityMetrics,assessReplay} from '../shared/ar/replay.mjs';
if(process.argv[2]==='--self-test'){console.log(await fixtureTests());}
else {
 const [modulePath,manifest,calibration,mode]=process.argv.slice(2);
 if(!modulePath||!manifest||!calibration||!mode)throw Error('Expected module, recording, calibration, and explicit extrinsic mode');
 const hash=b=>createHash('sha256').update(b).digest('hex');
 const manifestBytes=await readFile(manifest),calBytes=await readFile(calibration);
 const r=validateRecording(JSON.parse(manifestBytes)),rig=makeRig(r,JSON.parse(calBytes),mode);
 const wasmPath=resolve(dirname(modulePath),'visloc_wasm_bg.wasm'),wasm=await readFile(wasmPath);
 const module=await import(pathToFileURL(resolve(modulePath)).href);
 await module.default({module_or_path:wasm});
 if(module.threadedBuild()||module.threads()!==1)throw Error('Expected single-thread build');
 const {rows,processed,imuSamples,fatal}=await replayVisloc(module.Vio,r,rig,f=>readFile(resolve(dirname(manifest),f.file)));
 const tracked=rows.filter(x=>x.confidence===3),first=tracked[0],times=rows.map(x=>x.ms).filter(Number.isFinite).sort((a,b)=>a-b);
 let losses=0,recoveries=0,previous=false,ever=false;
 for(const row of rows){const ok=row.confidence===3;if(previous&&!ok)losses++;if(!previous&&ok&&ever)recoveries++;ever||=ok;previous=ok;}
 const report={engine:'visloc-wasm',mode,rig,source:r.source,hashes:{manifest:hash(manifestBytes),calibration:hash(calBytes),wasm:hash(wasm),glue:hash(await readFile(modulePath))},complete:processed===r.frames.length&&!fatal,frames:rows.length,processed,imuSamples,metricFrames:tracked.length,firstMetricSeconds:first?.t??null,metricCoverageAfterInit:first?tracked.length/(rows.length-rows.indexOf(first)):null,fullTimelineCoverage:tracked.length/rows.length,losses,recoveries,p95ProcessingMs:times.length?times[Math.floor(.95*(times.length-1))]:null,trajectory:trajectoryMetrics(rows),stability:stabilityMetrics(rows),errors:rows.filter(x=>x.code!==0).length,fatal};
 report.evaluation=assessReplay(report);
 console.log(JSON.stringify({report,rows},null,2));
 if(!report.complete)process.exitCode=1;
}
