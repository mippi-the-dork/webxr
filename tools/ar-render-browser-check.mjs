// Actual SwiftShader WebGL rendering, camera crop/reticle alignment, depth and lab interaction.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
import {parseSensorRecording} from '../shared/ar/recording.mjs';
import {replayRecording} from '../shared/ar/replay.mjs';
import {markerReplay} from '../shared/ar/marker-replay.mjs';
import {loadEngine} from './ar-replay.mjs';
import * as T from '../ice-cream-park/vendor/three.module.js';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(grid=>{
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});window.showMarker=true;window.tracks=[];
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d'),stream=c.captureStream(0),track=stream.getVideoTracks()[0];tracks.push(track);
   let tick=0;const draw=()=>{ctx.fillStyle='#ddd';ctx.fillRect(0,0,640,480);if(window.showMarker){ctx.fillStyle='white';ctx.fillRect(206,125,230,230);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(229+i*26,149+j*26,26,26);}ctx.fillStyle=tick++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);track.requestFrame();};
   draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();};return stream;
  }});
  setInterval(()=>{const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },MARKER_GRID);
 await page.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/');
 const pixels=await page.evaluate(async()=>{
  const T=await import('/ice-cream-park/vendor/three.module.js'),{BrowserARView}=await import('/shared/ar/browser-view.mjs'),{projectionFromIntrinsics}=await import('/shared/ar/math.mjs');
  const result=[];
  for(const [width,height] of [[360,640],[640,360]]){
   const canvas=document.createElement('canvas');canvas.style.cssText='position:absolute;left:-2000px;top:0;width:'+width+'px;height:'+height+'px';document.body.append(canvas);
   const renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:true,antialias:false});renderer.setPixelRatio(1);
   const intr={fx:510,fy:525,cx:290,cy:210,width:640,height:480};
   const projection=projectionFromIntrinsics(intr),provider={sample:()=>({tracking:'tracking',projection,videoSize:[640,480],cameraMatrix:new T.Matrix4().toArray()})};
   const view=new BrowserARView({THREE:T,provider,canvas,renderer}),sample=view.sample(),scene=new T.Scene();renderer.setClearColor(0x000000,1);
   const scale=Math.max(width/640,height/480),cropX=(640*scale-width)/2,cropY=(480*scale-height)/2;
   const x=.10,y=.07,z=1;
   const expected=[Math.round((intr.fx*x/z+intr.cx)*scale-cropX),height-1-Math.round((intr.cy-intr.fy*y/z)*scale-cropY)];
   const mesh=(x,y,z,color,size)=>{const o=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({color}));o.position.set(x,y,z);scene.add(o);return o;};
   mesh(x,y,-1,0x00ff00,.045);mesh(2*x,2*y,-2,0xff0000,.17); // back plane larger, front must win depth
   const center=sample.ray.at(1/(-sample.ray.direction.z),new T.Vector3());mesh(center.x,center.y,-1,0x0000ff,.03);
   renderer.render(scene,view.camera);const gl=renderer.getContext(),read=(a,b)=>{const p=new Uint8Array(4);gl.readPixels(a,b,1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);return [...p];};
   result.push({width,height,expected,projectionPixel:read(...expected),centerPixel:read(width/2,height/2),rayCenter:center.toArray(),renderer:gl.getParameter(gl.RENDERER)});
   renderer.dispose();renderer.forceContextLoss();canvas.remove();
  }return result;
 });
 for(const p of pixels){assert.ok(p.projectionPixel[1]>240&&p.projectionPixel[0]<10,JSON.stringify(p));assert.ok(p.centerPixel[2]>240&&p.centerPixel[1]<10,JSON.stringify(p));}
 await page.locator('input[value=marker]').check();await page.locator('#record-sensors').check();await page.locator('#start').click();
 await page.waitForFunction(()=>!document.getElementById('place').disabled,{},{timeout:25000});await page.locator('#place').click();await page.waitForFunction(()=>document.getElementById('place').hidden);
 await page.waitForFunction(()=>/Marker aligned|Aim at a tile/.test(document.getElementById('instruction').textContent)||!document.getElementById('confirm-anchor').hidden);if(await page.locator('#confirm-anchor').isVisible())await page.locator('#confirm-anchor').click();
 const tap=()=>page.locator('#view').evaluate(e=>e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})));
 const waitTaps=n=>page.waitForFunction(n=>document.querySelector('#report').textContent.includes('tile taps: '+n),n,{timeout:10000});
 await tap();try{await waitTaps(1);}catch(e){console.error(await page.locator('#report').textContent(),await page.locator('#instruction').textContent());throw e;}await page.evaluate(()=>window.showMarker=false);await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Tracking: searching'));
 await tap();await waitTaps(1);await page.evaluate(()=>window.showMarker=true);await page.locator('#confirm-anchor').waitFor({state:'visible'});await tap();await waitTaps(1);
 await page.locator('#confirm-anchor').click();await tap();await waitTaps(2);
 await page.locator('#stop-recording').click();await page.locator('#stop').click();await page.locator('#download-recording').waitFor({state:'visible'});
 const pending=page.waitForEvent('download');await page.locator('#download-recording').click();const download=await pending;
 const capture=readFileSync(await download.path()),{recording,frame}=parseSensorRecording(capture),marker=markerReplay(T,recording);
 const result=await replayRecording(await loadEngine(),recording,frame,{onFrame:(...a)=>marker.observe(...a)});assert.ok(result.report.frames>=3);assert.ok(marker.summary().stateMatches>=1);assert.ok(await page.evaluate(()=>tracks.every(t=>t.readyState==='ended')));
 await page.locator('#discard-recording').click();assert.ok(await page.locator('#download-recording').isDisabled());
 await page.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/replay.html');await page.locator('#manifest').setInputFiles({name:'ar-capture.arrec',mimeType:'application/octet-stream',buffer:capture});await page.locator('#run').click();await page.waitForFunction(()=>document.querySelector('#status').textContent==='Replay finished.',{},{timeout:15000});const browserReport=JSON.parse(await page.locator('#report').textContent());assert.equal(browserReport.frames,recording.frames.length);assert.equal(browserReport.markerReplay.stateMatches,marker.summary().stateMatches);assert.deepEqual(errors,[]);console.log(JSON.stringify({pixels,lab:{taps:2,lossBlocked:true,confirmationBlocked:true,tracksReleased:true,recordingFrames:recording.frames.length,browserReplay:true,rawReplay:result.report.liveComparison,markerReplay:marker.summary()}},null,2));
}finally{await browser.close();}
