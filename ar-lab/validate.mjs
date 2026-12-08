import {physicalTargets,measurementLimits} from '../shared/ar/acceptance.mjs';
import {PhysicalValidation,applicableChecks} from '../shared/ar/device-validation.mjs';
import {capabilityReport} from '../shared/ar/diagnostics.mjs';
import {nativeSupported} from '../shared/ar/native.mjs';
const $=id=>document.getElementById(id),runs=new Map(),mode=$('mode');
const descriptions={native:'Select Native surface in the lab. If unavailable, mark startup as skipped and note that it is unsupported.',tinyvio:'Select Browser surface. Leave synchronized timing and calibration unchecked.','tinyvio-sync':'Select Browser surface and check synchronized timing. Leave calibration unchecked.','tinyvio-calibrated':'Calibrate the camera in the lab first, then select Browser surface and enable the saved local profile. Leave synchronized timing unchecked for a direct comparison.',mindar:'Select Image tracking. Print or display the target. Measure its full width and enter it in the lab.',marker:'Select Marker-assisted surface. Print the square, measure the black square width, enter it and keep the marker flat and stationary.'};
let currentRun=null;
const measurementIds=physicalTargets.map(x=>x.id);
for(const target of physicalTargets){if($(target.id))continue;const label=document.createElement('label'),input=document.createElement('input');label.textContent=target.label;input.type='number';input.id=target.id;input.min=measurementLimits[target.id][0];input.max=measurementLimits[target.id][1];input.step=['cameraLeaks','progressLosses'].includes(target.id)?'1':'.1';input.placeholder=target.expected;label.append(input);$('measurements').append(label);}

const run=()=>{if(!runs.has(mode.value))runs.set(mode.value,new PhysicalValidation(mode.value));return runs.get(mode.value);};
function progress(){const r=run().snapshot();$('acceptance-status').textContent='Physical screening: '+r.acceptance.status;$('acceptance-checks').replaceChildren(...r.acceptance.checks.map(c=>{const li=document.createElement('li');li.textContent=c.label+' · '+c.expected+' · '+c.outcome;return li;}));$('progress').textContent=r.completed+' of '+r.total+' checks recorded. Skipped checks are not passes.';$('report-status').textContent=r.diagnostics.length+' report(s) attached to this mode.';$('reports').replaceChildren(...r.diagnostics.map((x,i)=>{const li=document.createElement('li');li.textContent='Report '+(i+1)+': '+x.frames+' rendered frames, '+Math.round(x.durationMs/1000)+' s, '+(x.trackingPercent?.toFixed(1)??'unknown')+'% tracking';return li;}));}
function saveMeasurements(){if(!currentRun)return;for(const key of measurementIds){const input=$(key);try{currentRun.measure(key,input.value);input.setCustomValidity('');}catch(e){currentRun.measure(key,'');input.setCustomValidity(e.message);}}}
function render(){
 const r=run();currentRun=r;$('setup').textContent=descriptions[mode.value];$('checks').replaceChildren();
 for(const [id,title,instruction] of applicableChecks(mode.value)){
  const field=document.createElement('fieldset'),legend=document.createElement('legend'),p=document.createElement('p'),group=document.createElement('div'),notes=document.createElement('textarea');legend.textContent=title;p.textContent=instruction;group.className='validation-options';notes.placeholder='Optional observation or failure details';notes.setAttribute('aria-label',title+' notes');notes.maxLength=1000;notes.value=r.results[id]?.notes??'';
  for(const value of ['pass','fail','skipped']){const label=document.createElement('label'),input=document.createElement('input');input.type='radio';input.name='check-'+id;input.value=value;input.checked=r.results[id]?.outcome===value;input.onchange=()=>{r.record(id,value,notes.value);progress();};label.append(input,document.createTextNode(value==='skipped'?'Not applicable / skipped':value==='pass'?'Pass':'Fail'));group.append(label);}
  notes.oninput=()=>{const outcome=r.results[id]?.outcome;if(outcome)r.record(id,outcome,notes.value);};field.append(legend,p,group,notes);$('checks').append(field);
 }
 for(const key of measurementIds){const input=$(key);input.value=r.measurements[key]??'';input.oninput=()=>{try{r.measure(key,input.value);input.setCustomValidity('');progress();}catch(e){r.measure(key,'');input.setCustomValidity(e.message);progress();}};input.onchange=()=>{input.reportValidity();};}
 progress();
}
mode.onchange=()=>{saveMeasurements();render();window.scrollTo(0,0);};
$('report-file').onchange=async e=>{const current=run(),errors=[];for(const file of e.target.files){try{if(file.size>1024*1024)throw Error('Report exceeds 1 MB.');current.addReport(JSON.parse(await file.text()));}catch(err){errors.push(file.name+': '+err.message);}}e.target.value='';progress();if(errors.length)$('report-status').textContent+=' '+errors.join(' ');};
$('download-validation').onclick=()=>{saveMeasurements();const data={schema:'webxr-physical-comparison-1',capabilities:{...caps,nativeImmersiveAR:native},runs:[...runs.values()].map(r=>r.snapshot())};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='webxr-device-validation.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
render();

const caps=capabilityReport();let native=null;nativeSupported().then(ok=>{native=ok;$('capabilities').textContent='Camera API: '+(caps.camera?'available':'unavailable')+' · Motion API: '+(caps.motion?'available':'unavailable')+' · Native immersive AR: '+(ok?'available':'unavailable')+' (permission and tracking still need testing).';});
