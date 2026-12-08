// Same Scoop Loop reference order, actual 3D gameplay, tracking off/on.
// Host comparative signal only: software WebGL, synthetic camera, not mobile FPS.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
import {fresh} from '../ice-cream-park/sim.mjs';
import {checkpoint,loadProgress} from '../ice-cream-park/progression.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const save=loadProgress(null);checkpoint(save,fresh());const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({save,grid})=>{
  localStorage.setItem('ice-cream-park-v3',JSON.stringify(save));localStorage.setItem('ice-cream-park-controls-v1',JSON.stringify({standard:true,ar:true}));
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});window.tracks=[];
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d'),stream=c.captureStream(0),track=stream.getVideoTracks()[0];tracks.push(track);
   let tick=0;const draw=()=>{ctx.fillStyle='#ddd';ctx.fillRect(0,0,640,480);ctx.fillStyle='white';ctx.fillRect(206,125,230,230);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(229+i*26,149+j*26,26,26);ctx.fillStyle=tick++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);track.requestFrame();};
   draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();};return stream;
  }});
  setInterval(()=>{const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },{save,grid:MARKER_GRID});
 const results=[];
 for(const tracking of [false,true]){
  await page.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ice-cream-park/?view=3d');
  const original=await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3'));
  if(await page.locator('#closeHelp').isVisible())await page.locator('#closeHelp').click();
  // Keep game and provider independent; no changes to gameplay inputs or save state.
  if(tracking){await page.evaluate(async()=>{const T=await import('/ice-cream-park/vendor/three.module.js'),{SurfaceProvider}=await import('/shared/ar/surface.mjs');const stage=document.createElement('div');stage.style.cssText='position:fixed;left:-2000px;top:0;width:640px;height:480px';document.body.append(stage);window.provider=new SurfaceProvider({THREE:T,container:stage,markerWidthMeters:.15});await provider.start();});await page.waitForFunction(()=>provider.sample().tracking==='tracking');}
  const help=page.locator('#help');const box=await help.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(10200);await page.mouse.up();
  await page.locator('[data-debug="replay"]').click();await page.waitForFunction(()=>document.body.dataset.phase==='run',{},{timeout:10000});
  const stats=await page.evaluate(async()=>{const frames=[];let last=performance.now(),start=last,tracked=0;await new Promise(resolve=>{function sample(t){frames.push(t-last);last=t;if(window.provider?.sample().tracking==='tracking')tracked++;if(t-start<5000)requestAnimationFrame(sample);else resolve();}requestAnimationFrame(sample);});frames.shift();frames.sort((a,b)=>a-b);return {frames:frames.length,meanFps:1000/(frames.reduce((a,b)=>a+b,0)/frames.length),p95Ms:frames[Math.floor(.95*(frames.length-1))],phase:document.body.dataset.phase,tracked,provider:window.provider?.sample().timing??null};});
  if(tracking)await page.evaluate(()=>provider.stop());assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),original);assert.ok(await page.evaluate(()=>tracks.every(t=>t.readyState==='ended')));results.push({tracking,...stats});
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({results,note:'Comparative actual game frame cadence on host software renderer; marker provider running beside the game, not game AR mode or physical tracking.'},null,2));
}finally{await browser.close();}
