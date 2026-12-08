// Actual image recognition using pinned MindAR GPU and an injected camera.
// Fault injection changes only browser inputs and a deliberately hung worker.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.sendFrames=true;window.showTarget=true;window.tracks=[];window.zoom=1;
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const im=new Image();im.src='/ar-lab/target.png';await im.decode();const c=document.createElement('canvas');c.width=720;c.height=480;const ctx=c.getContext('2d'),s=c.captureStream(0),track=s.getVideoTracks()[0];tracks.push(track);
   const settings=track.getSettings.bind(track);track.getSettings=()=>({...settings(),zoom:window.zoom,deviceId:'fixture-camera',facingMode:'environment'});
   let tick=0;const draw=()=>{if(!window.sendFrames)return;if(window.showTarget)ctx.drawImage(im,0,0,720,480);else{ctx.fillStyle='black';ctx.fillRect(0,0,720,480);}ctx.fillStyle=tick++%2?'#222':'#333';ctx.fillRect(0,0,2,2);track.requestFrame();};draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();};return s;
  }});
 });
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 await p.evaluate(async()=>{const T=await import('/ice-cream-park/vendor/three.module.js'),{ImageProvider}=await import('/shared/ar/image.mjs'),{ManagedProvider}=await import('/shared/ar/lifecycle.mjs');const stage=document.createElement('div');document.body.append(stage);
  window.start=async(calibrationProfile=null)=>{window.raw=new ImageProvider({THREE:T,container:stage,targetUrl:'/ar-lab/target.mind',widthMeters:.15,calibrationProfile});window.provider=new ManagedProvider(raw);await provider.start();};
  window.stop=()=>provider.stop();window.sample=()=>provider.sample();
 });
 const start=()=>p.evaluate(()=>window.start()),stop=()=>p.evaluate(()=>window.stop()),sample=()=>p.evaluate(()=>window.sample()),ready=()=>p.waitForFunction(()=>sample().tracking==='tracking',{},{timeout:30000});
 const sessions=[];let defaultProjection;
 for(let i=0;i<3;i++){
  await start();await ready();const initial=await sample();assert.ok(initial.cameraFreshness.fresh&&initial.processedFrames>=3);
  if(i===0){
   assert.equal(initial.calibrationSource,'estimated');defaultProjection=initial.projection;
   await p.evaluate(()=>window.showTarget=false);await p.waitForFunction(()=>sample().tracking==='searching'&&sample().cameraFreshness.fresh,{},{timeout:10000});
   const hidden=await sample();assert.equal(hidden.cameraMatrix,null);assert.equal(hidden.placementMatrix,null);
   await p.evaluate(()=>window.showTarget=true);await ready();assert.ok((await sample()).recoveryRevision>=1);
   await p.evaluate(()=>window.sendFrames=false);await p.waitForFunction(()=>sample().tracking==='searching');await p.waitForTimeout(200);const frozen=await sample();await p.waitForTimeout(650);const after=await sample();assert.equal(after.processedFrames,frozen.processedFrames);assert.equal(after.cameraMatrix,null);
   await p.evaluate(()=>window.sendFrames=true);await ready();assert.ok((await sample()).recoveryRevision>=1);
   await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});assert.equal((await sample()).tracking,'searching');
   await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});await ready();
   await p.evaluate(()=>window.zoom=2);assert.equal((await sample()).tracking,'restart required');await p.evaluate(()=>window.zoom=1);assert.equal((await sample()).tracking,'restart required');
  }else if(i===1){
   await p.evaluate(()=>{raw.loop.timeout=250;raw.controller._trackAndUpdate=()=>new Promise(()=>{});});
   await p.waitForFunction(()=>sample().tracking==='restart required',{},{timeout:10000});assert.match((await sample()).error,/timed out/);assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));
  }else{
   await p.evaluate(()=>{raw.controller._trackAndUpdate=()=>new Promise(()=>{});});await p.waitForFunction(()=>!!raw.loop.cancelWorker);const t=Date.now();await stop();assert.ok(Date.now()-t<2000);
  }
  await stop();assert.equal(await p.locator('iframe').count(),0);assert.equal(await p.locator('video.ar-camera').count(),0);assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));sessions.push({iteration:i,initialFrames:initial.processedFrames,tracking:true,cleaned:true});
 }
 const profiles=await p.evaluate(async(projection)=>{
  const {screenAngle}=await import('/shared/ar/video-freshness.mjs');
  const profile={version:1,camera:{deviceId:'fixture-camera',width:720,height:480,angle:screenAngle(),zoom:1,facing:'environment'},intrinsics:{fx:projection[0]*360*.95,fy:projection[5]*240*.95,cx:350,cy:250},quality:{views:10,checks:Object.fromEntries(['poseDiversity','frameCoverage','fitStability','fitError','holdoutError'].map(k=>[k,true]))}};
  return {matched:profile,mismatched:{...profile,camera:{...profile.camera,deviceId:'wrong-camera'}}};
 },defaultProjection);
 const calibrationChecks=[];
 for(const [kind,profile] of Object.entries(profiles)){
  await p.evaluate(profile=>window.start(profile),profile);await ready();const s=await sample();
  assert.equal(s.calibrationSource,kind==='matched'?'local profile':'profile mismatch');
  if(kind==='matched'){const c=profile.intrinsics;assert.ok(Math.abs(s.projection[0]-2*c.fx/720)<1e-9);assert.ok(Math.abs(s.projection[9]-(2*c.cy/480-1))<1e-9);}
  else assert.deepEqual(s.projection,defaultProjection);
  await stop();assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));assert.equal(await p.locator('iframe').count(),0);calibrationChecks.push({kind,source:s.calibrationSource,tracking:true});
 }
 await p.evaluate(profile=>localStorage.setItem('webxr.ar.camera-calibration.v1',JSON.stringify(profile)),profiles.matched);
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/');await p.locator('input[value=mindar]').check();
 assert.ok(await p.locator('#use-calibration').isVisible());assert.ok(await p.locator('#record-sensors').isHidden());await p.locator('#use-calibration').check();await p.locator('#start').click();await p.waitForFunction(()=>!document.getElementById('place').disabled,{},{timeout:30000});
 await p.waitForFunction(()=>document.getElementById('report').textContent.includes('Calibration: local profile'));
 await p.locator('#stop').click();await p.waitForFunction(()=>document.getElementById('experience').hidden);assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));assert.equal(await p.locator('iframe').count(),0);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({sessions,calibrationChecks,labCalibrationUI:true,checks:['full visual obstruction with fresh video blocked placement and recovered','frozen camera stopped solver and input','fresh-frame reconfirmation','visibility interruption','latched zoom change','worker timeout released camera','stop during hung worker','all realms, videos and tracks released'],note:'Synthetic camera, actual WASM/TF GPU image engine (software renderer), no physical truth.'},null,2));
}finally{await b.close();}
