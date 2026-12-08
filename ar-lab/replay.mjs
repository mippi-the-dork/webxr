import {loadBundledSlam,slamLocateFile} from '../shared/ar/vendor/viro/dist/slamLoader.js';
import {replayRecording} from '../shared/ar/replay.mjs';
import {syntheticRecording} from '../shared/ar/synthetic-recording.mjs';
const $=id=>document.getElementById(id);let active=null,result=null;
async function run(recording,reader){
 if(active)return;active=new AbortController();$('stop').disabled=false;$('run').disabled=$('synthetic').disabled=true;$('download').disabled=true;
 try{
  $('status').textContent='Loading tracker…';const factory=await loadBundledSlam(),module=await factory({locateFile:slamLocateFile()});let count=0;
  result=await replayRecording(module,recording,async f=>{if(count++%4===0){$('status').textContent='Processing frame '+count+' of '+recording.frames.length;await new Promise(r=>setTimeout(r,0));}return reader(f);},{signal:active.signal});
  $('report').textContent=JSON.stringify(result.report,null,2);$('status').textContent=active.signal.aborted?'Replay stopped. Partial report available.':'Replay finished.';$('download').disabled=false;
 }catch(e){$('status').textContent='Replay failed: '+e.message;}
 finally{active=null;$('stop').disabled=true;$('run').disabled=$('synthetic').disabled=false;}
}
$('synthetic').onclick=()=>{const {recording,frame}=syntheticRecording();void run(recording,frame);};
$('run').onclick=async()=>{try{const file=$('manifest').files[0];if(!file)throw Error('Choose a manifest first.');const r=JSON.parse(await file.text()),files=new Map([...$('frames').files].map(f=>[f.name,f]));await run(r,async f=>{const blob=files.get(f.file?.split('/').pop());if(!blob)throw Error('Missing frame '+f.file);return new Uint8Array(await blob.arrayBuffer());});}catch(e){$('status').textContent=e.message;}};
$('stop').onclick=()=>active?.abort();
$('download').onclick=()=>{if(!result)return;const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ar-replay-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
