// Real canvas video + actual pinned WASM + marker detector in a browser.
// The generated camera is not physical evidence of SLAM accuracy.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const require=createRequire(import.meta.url),pw=require('playwright'),engine=process.env.AR_BROWSER||'chromium',url=process.env.AR_BASE||'http://127.0.0.1:8773';
const opts={headless:true,args:engine==='chromium'?['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-proxy-server','--no-zygote','--single-process']:[]};
if(process.env.AR_BROWSER_EXECUTABLE)opts.executablePath=process.env.AR_BROWSER_EXECUTABLE;
const browser=await pw[engine].launch(opts);
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(grid=>{
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  window.showMarker=true;window.sendFrames=true;window.tracks=[];localStorage.setItem('ice-cream-park-v3','marker-fixture-unchanged');
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d'),stream=c.captureStream(0),track=stream.getVideoTracks()[0];window.tracks.push(track);
   const draw=()=>{if(!window.sendFrames)return;ctx.fillStyle='#ddd';ctx.fillRect(0,0,640,480);
    if(window.showMarker){ctx.fillStyle='white';ctx.fillRect(206,126,228,228);ctx.fillStyle='black';for(let y=0;y<7;y++)for(let x=0;x<7;x++)if(grid[y][x]==='1')ctx.fillRect(229+x*26,149+y*26,26,26);}
    track.requestFrame();};
   draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();};return stream;
  }});
  setInterval(()=>{const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },MARKER_GRID);
 await page.goto(url+'/ar-lab/calibration.html');
 await page.evaluate(async()=>{
  const {makeProvider}=await import('/shared/ar/index.mjs'),T=await import('/ice-cream-park/vendor/three.module.js');
  const stage=document.createElement('div');document.body.append(stage);
  window.provider=await makeProvider('marker',{THREE:T,container:stage,markerWidthMeters:.15});
  await window.provider.start();
 });
 const wait=state=>page.waitForFunction(s=>window.provider.sample().marker?.state===s,state,{timeout:30000});
 await wait('marker');const first=await page.evaluate(()=>({sample:provider.sample(),cal:provider.calibration}));assert.equal(first.sample.tracking,'tracking');assert.ok(first.sample.placementMatrix);assert.equal(first.sample.marker.scale,null);
 const expected=first.cal.fx*.15/(182*first.cal.width/640);assert.ok(Math.abs(first.sample.cameraMatrix[13]-expected)<.03,JSON.stringify(first));
 await page.evaluate(()=>window.showMarker=false);await wait('searching');assert.equal(await page.evaluate(()=>provider.sample().cameraMatrix),null);
 await page.evaluate(()=>window.showMarker=true);await wait('marker');assert.ok(await page.evaluate(()=>provider.sample().marker.recoveries)>0);
 await page.evaluate(()=>window.sendFrames=false);await wait('searching');assert.equal(await page.evaluate(()=>provider.sample().placementMatrix),null);
 await page.evaluate(()=>provider.stop());await page.waitForFunction(()=>window.tracks.every(t=>t.readyState==='ended'));assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),'marker-fixture-unchanged');assert.deepEqual(errors,[]);
 console.log('Actual WASM/camera pipeline: detected metric marker, missing marker suppressed pose, reacquired marker, stale frames suppressed pose, camera released, progress untouched.',JSON.stringify({height:first.sample.cameraMatrix[13],expected,calibration:first.sample.calibrationSource,detectionMs:first.sample.marker.detectionMs}));
}finally{await browser.close();}
