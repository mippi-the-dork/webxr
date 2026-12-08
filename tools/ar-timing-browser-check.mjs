// Real browser / actual tinyvio WASM with a controlled canvas camera and motion
// events. This validates scheduling and cleanup, not physical metric tracking.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),pw=require('playwright'),engine=process.env.AR_BROWSER||'chromium',url=process.env.AR_BASE||'http://127.0.0.1:8773';
const opts={headless:true,args:engine==='chromium'?['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-proxy-server','--no-zygote','--single-process']:[]};
if(process.env.AR_BROWSER_EXECUTABLE)opts.executablePath=process.env.AR_BROWSER_EXECUTABLE;
if(process.env.AR_CHROMIUM_HELPER){const c=require(process.env.AR_CHROMIUM_HELPER);opts.executablePath=await c.executablePath();}
const browser=await pw[engine].launch(opts);
try{
 const page=await browser.newPage({viewport:{width:720,height:540}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 const fallback=process.env.AR_TIMING_FALLBACK==='1';
 await page.addInitScript(fallback=>{
  if(fallback)Object.defineProperty(HTMLVideoElement.prototype,'requestVideoFrameCallback',{configurable:true,value:undefined});
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});window.tracks=[];window.sendFrames=true;window.sendMotion=true;window.sent=0;
  localStorage.setItem('ice-cream-park-v3','timing-fixture-unchanged');
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d');const stream=c.captureStream(0),track=stream.getVideoTracks()[0];window.tracks.push(track);
   const draw=()=>{if(!window.sendFrames)return;ctx.fillStyle='#bbb';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#333';for(let i=0;i<200;i++)ctx.fillRect((i*79+window.sent)%640,(i*113)%480,6,6);track.requestFrame();window.sent++;};
   draw();const timer=setInterval(draw,67);const original=track.stop.bind(track);track.stop=()=>{clearInterval(timer);original();};return stream;
  }});
  setInterval(()=>{if(!window.sendMotion)return;const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },fallback);
 // Exercise the shared surface provider directly, without requiring WebGL
 // on the test host. The lab consumes the same sample/diagnostic contract.
 await page.goto(url+'/ar-lab/calibration.html');
 await page.evaluate(async()=>{
  const {SurfaceProvider}=await import('/shared/ar/surface.mjs'),{ARDiagnostics}=await import('/shared/ar/diagnostics.mjs'),T=await import('/ice-cream-park/vendor/three.module.js');
  const stage=document.createElement('div');document.body.append(stage);
  window.provider=new SurfaceProvider({THREE:T,container:stage,synchronizedTiming:true});
  await window.provider.start();window.diag=new ARDiagnostics({provider:'tinyvio'});
  window.poll=setInterval(()=>window.diag.frame(window.provider.sample()),16);
 });
 await page.waitForFunction(expected=>window.diag?.lastSample?.timing?.scheduler===expected,fallback?'video frame counter':'video callback',{timeout:30000});
 const read=()=>page.evaluate(()=>window.diag.snapshot());
 await page.waitForTimeout(1500);const a=await read(),t=a.lastSample.timing;
 assert.ok(t.processed>=8,JSON.stringify(t));assert.ok(t.processed<=await page.evaluate(()=>window.sent),JSON.stringify(t));assert.ok(t.eventClock+t.arrivalClock>0);assert.ok(t.queuedMotion<=512);assert.equal(a.lastSample.tracking,'searching','synthetic motion must not establish false metric confidence');
 await page.evaluate(()=>window.sendFrames=false);await page.waitForTimeout(600);const stalled=await read();await page.waitForTimeout(400);const again=await read();
 assert.equal(stalled.lastSample.timing.processed,again.lastSample.timing.processed);assert.ok(again.lastSample.timing.frameAgeMs>250);assert.equal(again.lastSample.timing.readiness.ready,false);
 await page.evaluate(()=>{window.sendFrames=true;window.sendMotion=false;});await page.waitForTimeout(900);const motionStopped=await read();
 assert.ok(motionStopped.lastSample.timing.processed>again.lastSample.timing.processed);assert.ok(motionStopped.lastSample.timing.motionAgeMs>120);assert.equal(motionStopped.lastSample.timing.readiness.ready,false);
 await page.evaluate(async()=>{clearInterval(window.poll);await window.provider.stop();});await page.waitForFunction(()=>window.tracks.every(t=>t.readyState==='ended'));assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),'timing-fixture-unchanged');assert.deepEqual(errors,[]);
 console.log('Actual WASM fresh-camera scheduler, finite buffered motion, no duplicate processing while stalled, stale-motion suppression and cleanup passed.',JSON.stringify({start:t,stalled:again.lastSample.timing,motionStopped:motionStopped.lastSample.timing}));
}finally{await browser.close();}
