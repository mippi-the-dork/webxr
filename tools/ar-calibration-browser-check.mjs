// Run against a local static server with Playwright available; no hardware.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),pw=require('playwright'),engine=process.env.AR_BROWSER||'chromium',url=process.env.AR_BASE||'http://127.0.0.1:8773';
let opts={headless:true};
if(process.env.AR_CHROMIUM_HELPER){const c=require(process.env.AR_CHROMIUM_HELPER);opts={...opts,executablePath:await c.executablePath(),args:[...c.args.filter(x=>!x.includes('proxy')),'--no-proxy-server','--enable-unsafe-swiftshader']};}
else if(process.env.AR_BROWSER_EXECUTABLE)opts.executablePath=process.env.AR_BROWSER_EXECUTABLE;
const b=await pw[engine].launch(opts);
try{
 const page=await b.newPage({viewport:{width:480,height:800}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  window.mode='deny';window.tracks=[];window.dots=[];window.zoomFixture=1;
  const storageKey='ice-cream-park-v3';if(!localStorage.getItem(storageKey))localStorage.setItem(storageKey,'unaltered-calibration-fixture');
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   if(window.mode==='deny')throw new DOMException('Camera denied fixture','NotAllowedError');
   if(window.mode==='pending')await new Promise(r=>window.grant=r);
   const c=document.createElement('canvas');c.width=1280;c.height=960;const ctx=c.getContext('2d');
   const draw=()=>{ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='black';for(const [x,y] of window.dots){ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fill();}};
   draw();const timer=setInterval(draw,33),s=c.captureStream(30);
   for(const t of s.getTracks()){window.tracks.push(t);t.getSettings=()=>({width:1280,height:960,deviceId:'test-camera',zoom:window.zoomFixture,facingMode:'environment'});const old=t.stop.bind(t);t.stop=()=>{clearInterval(timer);old();};}
   return s;
  }});
 });
 await page.goto(url+'/ar-lab/calibration.html');
 await page.locator('#square').check();await page.locator('#start-camera').click();await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('Camera denied'));
 await page.evaluate(()=>window.mode='pending');await page.locator('#start-camera').click();await page.waitForFunction(()=>!!window.grant);await page.locator('#stop-camera').click();await page.evaluate(()=>window.grant());await page.waitForFunction(()=>window.tracks.length===1&&window.tracks[0].readyState==='ended');
 console.log('Calibration permission denial, unanswered cancellation and late camera release passed.');
 await page.evaluate(()=>window.mode='allow');await page.locator('#start-camera').click();await page.waitForFunction(()=>!document.querySelector('#capture').disabled);
 const rotations=[[-.48,-.36],[.50,.32],[-.10,.52],[.42,-.44],[-.55,.13],[.18,-.55],[.40,.47],[-.34,-.47],[.1,.28],[-.37,.22]];
 for(let i=0;i<rotations.length;i++){
  const [ax,ay]=rotations[i],cx=Math.cos(ax),sx=Math.sin(ax),cy=Math.cos(ay),sy=Math.sin(ay),z=4.6+(i%3)*.3,tx=[-1.2,1.2,0][i%3],ty=[-.6,.7,0,.6][i%4];
  const points=[-1,0,1].flatMap(y=>[-1,0,1].map(x=>{const X=cy*x+sy*sx*y+tx,Y=cx*y+ty,Z=-sy*x+cy*sx*y+z;return [910*X/Z+633,898*Y/Z+487];}));
  await page.evaluate(p=>window.dots=p,points);await page.waitForTimeout(180);await page.locator('#capture').click();
  await page.locator('#snapshot').scrollIntoViewIfNeeded();
  const rect=await page.locator('#snapshot').boundingBox();
  for(const [x,y] of points)await page.mouse.click(rect.x+(x/1280)*rect.width+1,rect.y+(y/960)*rect.height+1);
  assert.ok(await page.locator('#add-view').isEnabled());await page.locator('#add-view').click();assert.equal(await page.locator('#views li').count(),i+1,await page.locator('#status').innerText());
 }
 await page.locator('#evaluate').click();const result=JSON.parse(await page.locator('#result').textContent());assert.ok(result.accepted,JSON.stringify(result));
 assert.ok(Math.abs(result.intrinsics.fx-910)<15,JSON.stringify(result));assert.ok(Math.abs(result.intrinsics.fy-898)<15);assert.ok(Math.abs(result.intrinsics.cx-633)<6);assert.ok(Math.abs(result.intrinsics.cy-487)<6);
 await page.locator('#save').click();const profile=await page.evaluate(()=>JSON.parse(localStorage.getItem('webxr.ar.camera-calibration.v1')));assert.ok(profile?.quality?.checks?.holdoutError);assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),'unaltered-calibration-fixture');
 await page.locator('#stop-camera').click();await page.waitForFunction(()=>window.tracks.every(t=>t.readyState==='ended'));
 console.log('Ten real canvas-stream captures, dot refinement, fit, local save and camera cleanup passed.',JSON.stringify(result.intrinsics));
 await page.goto(url+'/ar-lab/');await page.locator('input[value=tinyvio]').check();assert.ok(await page.locator('#use-calibration').isEnabled());assert.equal(await page.locator('#use-calibration').isChecked(),false);
 await page.locator('#use-calibration').check();await page.evaluate(()=>window.mode='allow');await page.locator('#start').click();
 await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Calibration: local profile'),{}, {timeout:30000});
 await page.evaluate(()=>window.zoomFixture=2);await page.waitForFunction(()=>document.querySelector('#instruction').textContent.includes('configuration changed'),{}, {timeout:10000});
 await page.evaluate(()=>window.zoomFixture=1);await page.waitForTimeout(400);assert.ok((await page.locator('#instruction').textContent()).includes('configuration changed'));
 await page.locator('#stop').click();await page.waitForFunction(()=>window.tracks.every(t=>t.readyState==='ended'));
 await page.evaluate(()=>window.zoomFixture=2);
 // A profile mismatch must keep the normal estimated optics rather than applying stale calibration.
 await page.locator('#start').click();await page.waitForFunction(()=>document.querySelector('#report').textContent.includes('Calibration: profile mismatch'),{}, {timeout:30000});
 await page.locator('#stop').click();await page.waitForFunction(()=>window.tracks.every(t=>t.readyState==='ended'));
 assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),'unaltered-calibration-fixture');assert.deepEqual(errors,[]);
 console.log('Actual WASM surface startup uses opt-in matched optics; zoom change requires restart, mismatched profile falls back; game save unchanged.');
 await page.goto(url+'/ar-lab/calibration.html');await page.locator('#clear-profile').click();assert.equal(await page.evaluate(()=>localStorage.getItem('webxr.ar.camera-calibration.v1')),null);
 console.log('Local profile removal passed.');
}finally{await b.close();}
