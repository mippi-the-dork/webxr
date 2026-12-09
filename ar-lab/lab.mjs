import {graphicsState} from '../shared/ar/graphics.mjs';
import {ManagedProvider} from '../shared/ar/lifecycle.mjs';
import {ARDiagnostics,capabilityReport} from '../shared/ar/diagnostics.mjs';
import * as T from 'three';
import {NativeProvider,nativeSupported,cameraRay,containRect} from '../shared/ar/index.mjs';
import {VislocMarkerProvider,vislocInstalled} from '../shared/ar/visloc-marker.mjs';
import {SurfaceProvider} from '../shared/ar/surface.mjs';
import {ImageProvider} from '../shared/ar/image.mjs';
import {TrackingGate} from '../shared/ar/tracking-gate.mjs';
import {readCalibration} from '../shared/ar/calibration.mjs';
import {VislocRecording} from '../shared/ar/visloc-recording.mjs';
import {SensorRecording} from '../shared/ar/recording.mjs';
import {cameraAvailable} from '../shared/ar/camera.mjs';
const $=id=>document.getElementById(id),canvas=$('view'),stage=$('stage'),experience=$('experience');
let renderer,provider=null,starting=false,cancelStart=false,placed=false,latest=null,lastTime=0,fps=0,frames=0,diagnosticTime=0,rayValid=false,taps=0,report='',error='',lastSize='';
let recording=null,customTargetUrl=null,ending=false,graphicsLost=false;
let diagnostics=null,lastReport=null,anchorConfirmation=new TrackingGate();
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.01,100),board=new T.Group(),ray=new T.Raycaster();
scene.add(new T.HemisphereLight(0xffffff,0x667766,2),board);
const sun=new T.DirectionalLight(0xffffff,2);sun.position.set(1,2,1);scene.add(sun);
const tiles=[];
for(let z=0;z<5;z++)for(let x=0;x<5;x++){
  const tile=new T.Mesh(new T.BoxGeometry(.037,.012,.037),new T.MeshStandardMaterial({color:(x+z)%2?0x88c267:0xbedb83}));
  tile.position.set((x-2)*.04,.006,(z-2)*.04);board.add(tile);tiles.push(tile);
}
const pole=new T.Mesh(new T.BoxGeometry(.022,.09,.022),new T.MeshStandardMaterial({color:0xffa260}));pole.position.set(-.08,.05,-.08);board.add(pole);
board.matrixAutoUpdate=false;board.visible=false;
const ring=new T.Mesh(new T.RingGeometry(.025,.032,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xbaff83,side:T.DoubleSide}));
ring.matrixAutoUpdate=false;ring.visible=false;scene.add(ring);
canvas.addEventListener('webglcontextlost',event=>{
 event.preventDefault();graphicsLost=true;rayValid=false;anchorConfirmation.interrupt();$('place').disabled=true;
 diagnostics?.event('graphics context lost');diagnostics?.error('Graphics context lost.');
 if(provider||starting)void end('Graphics context lost. Wait for recovery, then restart tracking.');
 else $('availability').textContent='Graphics context lost. Wait for recovery, then restart tracking.';
});
canvas.addEventListener('webglcontextrestored',()=>{
 graphicsLost=false;if(!starting&&!ending&&!provider)$('availability').textContent='Graphics recovered. Start a new tracking session.';
});
function initRenderer(){
 if(graphicsLost||graphicsState(renderer,canvas).lost)throw Error('Graphics context lost. Wait for recovery.');
 if(renderer)return;
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setClearColor(0,0);
 renderer.xr.getController(0).addEventListener('select',interact);
 scene.add(renderer.xr.getController(0));
}
const selected=()=>document.querySelector('input[name=provider]:checked').value;
function setAvailability(){
 const name=selected();$('target-options').hidden=name!=='mindar';$('calibration-options').hidden=!['tinyvio','marker','mindar','visloc-marker'].includes(name);$('marker-options').hidden=!['marker','visloc-marker'].includes(name);$('sync-timing-option').hidden=['marker','visloc-marker'].includes(name);$('surface-calibration-options').hidden=name==='mindar';
 const profile=readCalibration();$('use-calibration').disabled=!profile;$('calibration-status').textContent=profile?'Local profile available. It applies only if the camera, resolution, orientation and zoom match.':name==='visloc-marker'?'No saved profile. Calibration is required for visloc.':'No saved profile. Estimated intrinsics will be used.';
 $('availability').textContent=name==='visloc-marker'?'Experimental visloc requires a matching local calibration and installed research package.':name==='native'?'Native AR requires a compatible WebXR device.':name==='marker'?'Allow camera and motion access. Keep the printed square flat and stationary.':name==='tinyvio'?'Allow camera and motion access. Use a well-lit, textured surface.':'Allow camera access. Keep the printed target in view.';
}
document.querySelectorAll('input[name=provider]').forEach(x=>x.addEventListener('change',setAvailability));setAvailability();
vislocInstalled().then(ok=>{const radio=document.querySelector('input[value=visloc-marker]');radio.disabled=!ok;document.getElementById('visloc-package-status').textContent=ok?'Research package installed; local calibration required.':'Research package not installed on this deployment.';});
nativeSupported().then(ok=>{if(!ok&&selected()==='native'){document.querySelector('input[value=tinyvio]').checked=true;setAvailability();}document.querySelector('input[value=native]').disabled=!ok;});
function resizeView(sample){
 if(!renderer||provider?.id==='native')return;
 const [sw,sh]=sample?.videoSize||[stage.clientWidth,stage.clientHeight];
 if(!sw||!sh)return;
 const r=containRect(stage.clientWidth,stage.clientHeight,sw,sh),key=JSON.stringify(r);
 if(key===lastSize)return;lastSize=key;
 const style={left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px'};
 Object.assign(canvas.style,style);if(provider?.video)Object.assign(provider.video.style,style);
 renderer.setSize(r.width,r.height,false);
}
function recordingUI(){
 const r=recording?.status(),active=r&&['armed','recording'].includes(r.state);
 $('stop-recording').hidden=!active;$('record-sensors').disabled=!!recording;
 $('download-recording').disabled=!(r?.state==='finished'&&r.frames);
 $('discard-recording').disabled=!r||!!active;
 $('recording-status').textContent=r?`Capture: ${r.state} · ${r.frames} frames · ${(r.bytes/1048576).toFixed(1)} MiB${r.reason?' · '+r.reason:''}`:'No raw recording retained.';
}
$('stop-recording').onclick=()=>{recording?.finish();recordingUI();};
$('discard-recording').onclick=()=>{recording?.discard();recording=null;$('record-sensors').checked=false;recordingUI();};
$('download-recording').onclick=()=>{try{const url=URL.createObjectURL(recording.exportBlob()),a=document.createElement('a');a.href=url;a.download=recording instanceof VislocRecording?'ar-capture.arvis':'ar-capture.arrec';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(e){$('recording-status').textContent=e.message;}};
recordingUI();
function updateDiagnostic(time,sample){
 diagnostics?.frame(sample,time);
 if(time-diagnosticTime<300&&sample?.tracking!=='restart required')return;diagnosticTime=time;recordingUI();
 const matrix=sample?.cameraMatrix;
 const stats=diagnostics?.snapshot(time);
 report=[`Provider: ${provider?.id||'none'}`,`Tracking: ${sample?.tracking||'starting'}`,`FPS: ${fps.toFixed(1)} | metric: ${sample?.metric?'yes':'no'}`,
 `Surfaces: ${sample?.planes??(sample?.placementMatrix&&provider?.mode==='surface'?'hit':'—')} | Images: ${sample?.images??'—'}`,
 `Confidence: ${sample?.confidence??'—'} | quality: ${sample?.quality?.toFixed(2)??'—'} | reason: ${['none','no gravity','move sideways','too few features','low light','excessive motion','pose failed'][sample?.reason]??'—'}`,
 `Camera: ${matrix?matrix.slice(12,15).map(n=>n.toFixed(3)).join(', '):'—'}`,
 `Video: ${sample?.videoSize?.join(' × ')??'native'} | tile taps: ${taps}`,
 `Calibration: ${sample?.calibrationSource??'provider supplied'}`,
 recording&&['armed','recording'].includes(recording.state)?`Raw capture: ${recording.frames.length} frames · ${(recording.bytes/1048576).toFixed(1)} MiB · Stop capture to finish`:'',
 sample?.marker?`Marker: ${sample.marker.state} | ${sample.marker.reason} | scale: ${sample.marker.scale?.toFixed(3)??'not locked'} | pairs: ${sample.marker.pairs} | fit error: ${sample.marker.fitError==null?'n/a':(1000*sample.marker.fitError).toFixed(1)+' mm'} | detection p95: ${sample.marker.processing?.p95Ms?.toFixed(1)??'n/a'} ms`:'',
 sample?.cameraFreshness?`Camera delivery: ${sample.cameraFreshness.fresh?'fresh':'waiting'} · ${sample.cameraFreshness.ageMs?.toFixed(0)??'n/a'} ms · ${sample.cameraFreshness.scheduler??'waiting'}`:'',
 sample?.imageTracking?`Image solver: ${sample.imageTracking.recoveries} recoveries · ${sample.imageTracking.dropped} dropped · p95 ${sample.imageTracking.processing?.p95Ms?.toFixed(1)??'n/a'} ms`:'',
 sample?.timing?`Timing: ${sample.timing.scheduler} / ${sample.timing.source??'waiting'} | frame age: ${sample.timing.frameAgeMs?.toFixed(0)??'n/a'} ms | motion age: ${sample.timing.motionAgeMs?.toFixed(0)??'n/a'} ms | dropped: ${sample.timing.busy+sample.timing.clockRejected+sample.timing.engineRejected} | readiness: ${sample.timing.readiness.reason} | tracking p95: ${sample.timing.processing?.p95Ms?.toFixed(1)??'n/a'} ms`:'',
 sample?.vislocTiming?'Visloc timing: '+JSON.stringify(sample.vislocTiming):'',
 `Placed: ${placed?'yes':'no'} | frame: ${frames} | tracked frames: ${sample?.processedFrames??'—'}`,`Tracking: ${stats?.trackingPercent?.toFixed(1)??'0'}% | lost: ${stats?.losses??0} | recovered: ${stats?.recoveries??0}`,
 `Frame p95: ${stats?.frameP95Ms?.toFixed(1)??'n/a'} ms | motion events: ${diagnostics?.motionEvents??0}`,error?`Error: ${error}`:''].filter(Boolean).join('\n');
 $('report').textContent=report;
}
function render(time,frame){
 if(!provider)return;
 if(graphicsLost||graphicsState(renderer,canvas).lost){rayValid=false;void end('Graphics context lost. Restart tracking.');return;}
 frames++;if(lastTime){const dt=time-lastTime;if(dt>=1)fps=fps?fps*.92+1000/dt*.08:1000/dt;}lastTime=time;
 try{
  latest=provider.sample(frame);resizeView(latest);
  if(provider.id!=='native'&&latest.cameraMatrix&&latest.projection){
   camera.matrixAutoUpdate=false;camera.matrix.fromArray(latest.cameraMatrix);camera.matrixWorldNeedsUpdate=true;
   camera.projectionMatrix.fromArray(latest.projection);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();camera.updateMatrixWorld(true);
  }
  const guarded=anchorConfirmation.update(latest,placed);rayValid=guarded.tracking==='tracking';
  ring.visible=!!guarded.placementMatrix;if(ring.visible){ring.matrix.fromArray(guarded.placementMatrix);ring.matrixWorldNeedsUpdate=true;}
  board.visible=guarded.visible;const alignment=guarded.needsConfirmation;$('confirm-anchor').hidden=!alignment;
  $('place').disabled=!ring.visible;$('place').hidden=placed;
  $('instruction').textContent=latest.tracking==='restart required'?(latest.error||'Camera configuration changed. Exit and restart tracking.'):latest.recovering?'Reacquiring tracking. Keep the stationary square marker in view.':!rayValid?(placed?'Tracking lost. Input is blocked. '+(['marker','visloc-marker'].includes(provider.id)?'Return to the stationary square marker.':provider.mode==='image'?'Return to the printed image.':'Keep the board area in view and move slowly.'):['marker','visloc-marker'].includes(provider.id)?'Aim at the complete stationary square marker.':provider.mode==='image'?'Aim at the complete printed image.':'Move slowly sideways over a textured surface to establish metric tracking.'):!placed?(ring.visible?'Surface ready. Tap Place board or the reticle.':'Aim at a horizontal surface.'):alignment?'Tracking recovered. Check that the board is still aligned, then Confirm board alignment or Reposition.':['marker','visloc-marker'].includes(provider.id)&&!latest.marker?.scale?'Marker aligned. Move sideways with the marker visible to lock scale.':'Aim at a tile and tap the view. Move around the board to test stability.';
  updateDiagnostic(time,latest);renderer.render(scene,camera);
 }catch(e){error=e.message;diagnostics?.error(error);void end(error);}
}
function interact(){
 if(graphicsLost||graphicsState(renderer,canvas).lost||!rayValid||!latest||anchorConfirmation.pending)return;
 if(!placed){const anchor=anchorConfirmation.update(latest,false).placementMatrix;if(anchor){board.matrix.fromArray(anchor);board.matrixWorldNeedsUpdate=true;placed=true;anchorConfirmation.update(latest,true);}return;}
 if(provider.id==='native'){const r=cameraRay(latest.cameraMatrix);if(!r)return;ray.set(new T.Vector3(...r.origin),new T.Vector3(...r.direction).normalize());}else ray.setFromCamera(new T.Vector2(0,0),camera);board.updateMatrixWorld(true);
 const hit=ray.intersectObjects(tiles)[0];if(hit){hit.object.material.color.setHex(hit.object.material.color.getHex()===0xeca7d8?0x88c267:0xeca7d8);taps++;if(diagnostics)diagnostics.taps++;}
}
$('place').onclick=interact;canvas.addEventListener('pointerup',()=>{if(provider?.id!=='native')interact();});
$('confirm-anchor').onclick=()=>{if(anchorConfirmation.confirm(rayValid))$('confirm-anchor').hidden=true;};
$('reset').onclick=()=>{placed=false;board.visible=false;anchorConfirmation.update(latest,false);$('confirm-anchor').hidden=true;};$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(report+'\n'+navigator.userAgent);$('contact').textContent='Report copied.';}catch{$('contact').textContent='Clipboard unavailable.';}};
async function end(message='Tracking stopped.'){
 if(ending)return;
 if(starting){cancelStart=true;void provider?.stop();experience.hidden=true;$('availability').textContent='Cancelling startup. Dismiss any open camera or motion permission prompt.';return;}
 ending=true;rayValid=false;recording?.finish('session ended');recordingUI();const old=provider;provider=null;renderer?.setAnimationLoop(null);try{await old?.stop();}catch(e){message+=' '+e.message;}
 if(customTargetUrl){URL.revokeObjectURL(customTargetUrl);customTargetUrl=null;}
 if(diagnostics){diagnostics.event('stop',message);lastReport=diagnostics.snapshot();$('download-last').disabled=false;}
 experience.hidden=true;board.visible=false;ring.visible=false;latest=null;rayValid=false;placed=false;lastSize='';canvas.removeAttribute('style');$('start').disabled=false;$('availability').textContent=message;ending=false;
}
$('stop').onclick=()=>void end();window.addEventListener('pagehide',()=>{void end();});
experience.addEventListener('beforexrselect',e=>{if(e.target.closest('button,.hud,.diagnostics'))e.preventDefault();});
$('start').onclick=async()=>{
 if(starting||ending||provider)return;starting=true;cancelStart=false;$('start').disabled=true;error='';report='';$('report').textContent='';$('contact').textContent='';placed=false;taps=0;frames=0;fps=0;lastTime=0;diagnosticTime=0;lastSize='';experience.hidden=false;anchorConfirmation=new TrackingGate();$('confirm-anchor').hidden=true;$('instruction').textContent='Starting tracking…';$('place').disabled=true;$('stop').disabled=false;
 try{
  initRenderer();const id=selected();if(id==='mindar'){const file=$('target-file').files[0];if(file){if(file.size>16*1024*1024||!file.size)throw Error('Choose a compiled .mind file of up to 16 MiB.');customTargetUrl=URL.createObjectURL(file);}}const capture=['tinyvio','marker','visloc-marker'].includes(id)&&$('record-sensors').checked&&!recording?(id==='visloc-marker'?new VislocRecording({consent:true}):new SensorRecording({consent:true})):null;if(capture){recording=capture;$('record-sensors').checked=false;recordingUI();}diagnostics=new ARDiagnostics({provider:id});diagnostics.event('start');$('provider-label').textContent={native:'Native surface',tinyvio:'Browser surface',mindar:'Image tracking',marker:'Marker-assisted surface','visloc-marker':'Experimental visloc marker'}[id];
  if(id==='native'){const managed=new ManagedProvider(new NativeProvider({renderer,overlay:experience,onEnd:()=>{if(!starting&&provider===managed)void end('Native AR session ended.');}}));provider=managed;}
  else{renderer.xr.enabled=false;provider=new ManagedProvider(id==='visloc-marker'?new VislocMarkerProvider({THREE:T,container:stage,recorder:capture,calibrationProfile:$('use-calibration').checked?readCalibration():null,markerWidthMeters:Number($('marker-width').value)/100}):['tinyvio','marker'].includes(id)?new SurfaceProvider({THREE:T,container:stage,calibrationProfile:$('use-calibration').checked?readCalibration():null,synchronizedTiming:$('sync-timing').checked,recorder:capture,markerWidthMeters:id==='marker'?Number($('marker-width').value)/100:null}):new ImageProvider({THREE:T,container:stage,targetUrl:customTargetUrl??new URL('./target.mind',import.meta.url),widthMeters:Number($('target-width').value)/100,calibrationProfile:$('use-calibration').checked?readCalibration():null}));}
  await provider.start();if(cancelStart){starting=false;await end('Startup cancelled.');return;}diagnostics.cameraReady();renderer.setAnimationLoop(render);$('stop').disabled=false;
 }catch(e){starting=false;if(!cancelStart)diagnostics?.error(e.message);await end(cancelStart?'Startup canceled.':'Could not start: '+(e?.message||String(e)));}
 finally{starting=false;$('stop').disabled=false;}
};

function downloadReport(data){if(!data)return;const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='ar-tracking-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('download').onclick=()=>downloadReport(diagnostics?.snapshot());
$('download-last').onclick=()=>downloadReport(lastReport);
window.addEventListener('devicemotion',()=>{if(provider&&diagnostics)diagnostics.motionEvents++;});
window.addEventListener('deviceorientation',()=>{if(provider&&diagnostics)diagnostics.orientationEvents++;});
document.addEventListener('visibilitychange',()=>{if(provider&&diagnostics){diagnostics.event('visibility',document.hidden?'hidden':'visible');if(document.hidden){recording?.finish('page hidden');recordingUI();anchorConfirmation.interrupt();rayValid=false;}}});
window.addEventListener('orientationchange',()=>{recording?.finish('orientation changed');recordingUI();if(provider&&diagnostics)diagnostics.event('orientation',String(window.screen?.orientation?.angle??window.orientation??'unknown'));});
