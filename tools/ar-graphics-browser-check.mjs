// Real WebGL context loss and restoration. Desktop software GPU, no physical sensor.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:390,height:844}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.__fixtureContexts=[];
  for(const Canvas of [window.HTMLCanvasElement,window.OffscreenCanvas]){
   if(!Canvas)continue;const get=Canvas.prototype.getContext;
   Canvas.prototype.getContext=function(...args){const c=get.apply(this,args);if(c?.isContextLost&&!window.__fixtureContexts.includes(c))window.__fixtureContexts.push(c);return c;};
  }
  window.activeTracks=new Set();
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,value:async()=>{
   const im=new Image();im.src='/ar-lab/target.png';await im.decode();const c=document.createElement('canvas');c.width=720;c.height=480;const ctx=c.getContext('2d'),s=c.captureStream(0),track=s.getVideoTracks()[0];activeTracks.add(track);
   let tick=0;const draw=()=>{ctx.drawImage(im,0,0);ctx.fillStyle=tick++%2?'#222':'#333';ctx.fillRect(0,0,2,2);track.requestFrame();};draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();activeTracks.delete(track);};return s;
  }});
 });
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/');
 await p.locator('input[value=mindar]').check();
 const start=async()=>{await p.locator('#start').click();try{await p.waitForFunction(()=>!document.getElementById('place').disabled,{},{timeout:30000});}catch(e){console.error(await p.locator('#availability').textContent(),await p.locator('#report').textContent(),errors);throw e;}};
 const stopped=async()=>{await p.waitForFunction(()=>document.getElementById('experience').hidden&&!document.getElementById('start').disabled);assert.equal(await p.locator('iframe').count(),0);assert.equal(await p.locator('video.ar-camera').count(),0);assert.equal(await p.evaluate(()=>activeTracks.size),0);};
 await start();await p.locator('#place').click();
 await p.evaluate(()=>{const gl=window.__fixtureContexts.find(c=>c.canvas.id==='view');window.lostExtension=gl.getExtension('WEBGL_lose_context');lostExtension.loseContext();});
 await stopped();assert.match(await p.locator('#availability').textContent(),/Graphics context lost/);
 await p.evaluate(()=>lostExtension.restoreContext());await p.waitForFunction(()=>!window.__fixtureContexts.find(c=>c.canvas.id==='view').isContextLost());await p.waitForTimeout(400);
 await start();
 const frame=p.frames().find(f=>f.url().includes('mindar-realm'));assert.ok(frame);
 await frame.evaluate(()=>{const gl=window.__fixtureContexts.find(c=>typeof c.getExtension==='function'&&!c.isContextLost());if(!gl)throw Error('No tracker GPU context');gl.getExtension('WEBGL_lose_context').loseContext();});
 await p.waitForFunction(()=>document.getElementById('instruction').textContent.includes('graphics context lost'),{},{timeout:10000});
 assert.equal(await p.evaluate(()=>activeTracks.size),0);assert.ok(await p.locator('#place').isDisabled());
 await p.locator('#stop').click();await stopped();
 await start();await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));await stopped();
 assert.deepEqual(errors,[]);console.log(JSON.stringify({checks:['renderer GPU loss closed tracking and released camera','graphics restored only via new session','isolated tracker GPU loss blocked placement and released camera','all realms cleaned','new tracking session after both faults','pagehide lifecycle event released camera and realm'],errors,note:'Actual WEBGL_lose_context on desktop software GPU, synthetic video.'},null,2));
}finally{await b.close();}
