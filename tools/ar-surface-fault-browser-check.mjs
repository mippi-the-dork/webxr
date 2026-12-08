// Genuine camera frames + real tinyvio engine. The legacy metric pose is
// deliberately injected to test the safety guard even with a stationary fixture.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--disable-gpu','--disable-software-rasterizer']});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(grid=>{
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  Object.assign(window,{sendFrames:true,sendMotion:true,zoom:1,tracks:[]});
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d'),s=c.captureStream(0),t=s.getVideoTracks()[0];tracks.push(t);const settings=t.getSettings.bind(t);t.getSettings=()=>({...settings(),deviceId:'rear-fixture',facingMode:'environment',zoom:window.zoom});
   let n=0;const draw=()=>{if(!window.sendFrames)return;ctx.fillStyle='#ddd';ctx.fillRect(0,0,640,480);ctx.fillStyle='white';ctx.fillRect(205,125,230,230);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(229+i*26,149+j*26,26,26);ctx.fillStyle=n++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);t.requestFrame();};
   draw();const timer=setInterval(draw,67),stop=t.stop.bind(t);t.stop=()=>{clearInterval(timer);stop();};return s;
  }});
  setInterval(()=>{if(!window.sendMotion)return;const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },MARKER_GRID);
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 await p.evaluate(async()=>{const T=await import('/ice-cream-park/vendor/three.module.js'),{SurfaceProvider}=await import('/shared/ar/surface.mjs'),{SensorRecording}=await import('/shared/ar/recording.mjs');const stage=document.createElement('div');document.body.append(stage);
  window.start=async marker=>{window.capture=marker?new SensorRecording({consent:true}):null;window.raw=new SurfaceProvider({THREE:T,container:stage,markerWidthMeters:marker ? .15 : null,recorder:capture});await raw.start();};
  window.sample=legacy=>{if(legacy){raw.status={state:3,confidence:3};raw.pose={state:3,matrix:new T.Matrix4().toArray(),time:performance.now(),generation:raw.freshness.generation,sequence:raw.freshness.sequence};}return raw.sample();};
 });
 const results=[];
 for(const marker of [false,true]){
  await p.evaluate(m=>window.start(m),marker);
  const sample=()=>p.evaluate(legacy=>window.sample(legacy),!marker);
  await p.waitForFunction(legacy=>sample(legacy).tracking==='tracking',!marker,{timeout:20000});
  await p.evaluate(()=>window.sendFrames=false);await p.waitForFunction(legacy=>sample(legacy).tracking==='searching',!marker,{timeout:10000});assert.equal((await sample()).cameraMatrix,null);
  await p.evaluate(()=>window.sendFrames=true);await p.waitForFunction(legacy=>sample(legacy).tracking==='tracking',!marker,{timeout:20000});
  if(!marker){await p.evaluate(()=>window.sendMotion=false);await p.waitForFunction(()=>sample(true).tracking==='searching');assert.equal((await sample()).motionFresh,false);await p.evaluate(()=>window.sendMotion=true);await p.waitForFunction(()=>sample(true).tracking==='tracking');}
  await p.evaluate(()=>window.zoom=2);assert.equal((await sample()).tracking,'restart required');await p.evaluate(()=>window.zoom=1);assert.equal((await sample()).tracking,'restart required');
  if(marker)assert.equal(await p.evaluate(()=>capture.state),'finished');
  await p.evaluate(()=>raw.stop());assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));results.push({provider:marker?'marker':'legacy surface (injected metric pose)',cameraFrozenBlocked:true,resumed:true,zoomChangeLatched:true,tracksReleased:true});
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({results},null,2));
}finally{await b.close();}
