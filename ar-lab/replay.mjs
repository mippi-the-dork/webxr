import * as T from '../ice-cream-park/vendor/three.module.js';
import {parseVislocCapture} from '../shared/ar/visloc-recording.mjs';
import {replayVislocCapture} from '../shared/ar/visloc-replay.mjs';
import {markerReplay} from '../shared/ar/marker-replay.mjs';
import {loadBundledSlam,slamLocateFile} from '../shared/ar/vendor/viro/dist/slamLoader.js';
import {replayRecording} from '../shared/ar/replay.mjs';
import {syntheticRecording} from '../shared/ar/synthetic-recording.mjs';
import {parseSensorRecording,recordingLimits} from '../shared/ar/recording.mjs';
const $=id=>document.getElementById(id);let active=null,result=null;
async function run(recording,reader){
 if(active)return;active=new AbortController();$('stop').disabled=false;$('run').disabled=$('synthetic').disabled=true;$('download').disabled=true;
 try{
  if(recording.schema==='arvis-1'){ $('status').textContent='Loading visloc tracker…';const m=await import('../pkg/visloc_wasm.js');await m.default();if(m.threadedBuild()||m.threads()!==1)throw Error('Wrong visloc build');result=await replayVislocCapture(T,m.Vio,recording,reader,{signal:active.signal,onProgress:(n,total)=>{$('status').textContent='Processing frame '+n+' of '+total;}});$('report').textContent=JSON.stringify(result.report,null,2);$('status').textContent=active.signal.aborted?'Replay stopped. Partial report available.':'Replay finished.';$('download').disabled=false;return;}
  $('status').textContent='Loading tracker…';const factory=await loadBundledSlam(),module=await factory({locateFile:slamLocateFile()});let count=0;const marker=markerReplay(T,recording);
  result=await replayRecording(module,recording,async f=>{if(count++%4===0){$('status').textContent='Processing frame '+count+' of '+recording.frames.length;await new Promise(r=>setTimeout(r,0));}return reader(f);},{signal:active.signal,onFrame:(...args)=>marker?.observe(...args)});if(marker)result.report.markerReplay=marker.summary();
  $('report').textContent=JSON.stringify(result.report,null,2);$('status').textContent=active.signal.aborted?'Replay stopped. Partial report available.':'Replay finished.';$('download').disabled=false;
 }catch(e){$('status').textContent='Replay failed: '+e.message;}
 finally{active=null;$('stop').disabled=true;$('run').disabled=$('synthetic').disabled=false;}
}
$('synthetic').onclick=()=>{const {recording,frame}=syntheticRecording();void run(recording,frame);};
$('run').onclick=async()=>{try{const file=$('manifest').files[0];if(!file)throw Error('Choose a manifest first.');if(file.name.endsWith('.arvis')){if(file.size>12+recordingLimits.headerBytes+recordingLimits.bytes)throw Error('Capture exceeds size limit.');const {recording,frame}=parseVislocCapture(await file.arrayBuffer());await run(recording,frame);return;}if(file.name.endsWith('.arrec')){if(file.size>12+recordingLimits.headerBytes+recordingLimits.bytes)throw Error('Capture exceeds size limit.');const {recording,frame}=parseSensorRecording(await file.arrayBuffer());await run(recording,frame);return;}const r=JSON.parse(await file.text()),files=new Map([...$('frames').files].map(f=>[f.name,f]));await run(r,async f=>{const blob=files.get(f.file?.split('/').pop());if(!blob)throw Error('Missing frame '+f.file);return new Uint8Array(await blob.arrayBuffer());});}catch(e){$('status').textContent=e.message;}};
$('stop').onclick=()=>active?.abort();
$('download').onclick=()=>{if(!result)return;const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ar-replay-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
