// Compile an image, download it, load the local .mind file into the actual
// rendered lab and recognize the corresponding camera image, all offline.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright'),base=process.env.AR_BASE||'http://127.0.0.1:8773';
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));await p.route(/^https?:\/\//,r=>{const url=r.request().url();if(url.startsWith(base)||url.startsWith('blob:')||url.startsWith('data:'))return r.continue();external.push(url);return r.abort();});
 await p.addInitScript(()=>{window.tracks=[];Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
  const im=new Image();im.src='/ar-lab/target.png';await im.decode();const c=document.createElement('canvas');c.width=720;c.height=480;const ctx=c.getContext('2d'),s=c.captureStream(0),t=s.getVideoTracks()[0];tracks.push(t);
  let n=0;const draw=()=>{ctx.drawImage(im,0,0,720,480);ctx.fillStyle=n++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);t.requestFrame();};draw();const timer=setInterval(draw,67),stop=t.stop.bind(t);t.stop=()=>{clearInterval(timer);stop();};return s;
 }});});
 await p.goto(base+'/ar-lab/compiler.html');await p.locator('#source').setInputFiles({name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('invalid image')});await p.locator('#compile').click();await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Compilation failed'));assert.equal(await p.locator('iframe').count(),0);
 const fixture={name:'fixture.png',mimeType:'image/png',buffer:readFileSync(new URL('../ar-lab/target.png',import.meta.url))};await p.locator('#source').setInputFiles(fixture);await p.locator('#compile').evaluate(e=>{e.click();document.getElementById('cancel').click();});await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Compilation canceled'));assert.equal(await p.locator('iframe').count(),0);
 await p.locator('#compile').click();
 await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Compiled successfully')||document.querySelector('#status').textContent.includes('Compilation failed'),{},{timeout:120000});assert.match(await p.locator('#status').textContent(),/Compiled successfully/);
 const pending=p.waitForEvent('download');await p.locator('#download').click();const bytes=readFileSync(await (await pending).path());assert.ok(bytes.length>1000&&bytes.length<16*1024*1024);
 await p.goto(base+'/ar-lab/');await p.locator('input[value=mindar]').check();
 await p.locator('#target-file').setInputFiles({name:'invalid.mind',mimeType:'application/octet-stream',buffer:Buffer.from([0xdd,255,255,255,255])});await p.locator('#start').click();
 await p.waitForFunction(()=>document.getElementById('availability').textContent.includes('Invalid or unsupported compiled image target'));assert.equal(await p.evaluate(()=>tracks.length),0);assert.equal(await p.locator('iframe').count(),0);
 await p.locator('#target-file').setInputFiles({name:'compiled.mind',mimeType:'application/octet-stream',buffer:bytes});await p.locator('#start').click();
 await p.waitForFunction(()=>!document.getElementById('place').disabled,{},{timeout:40000});await p.locator('#place').click();await p.waitForFunction(()=>document.getElementById('report').textContent.includes('Placed: yes'));
 await p.locator('#stop').click();assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));assert.equal(await p.locator('iframe').count(),0);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({compiledBytes:bytes.length,invalidInputHandled:true,malformedTargetRejectedBeforeCamera:true,canceledAndCleaned:true,compiledLocally:true,localFileRecognized:true,boardPlaced:true,cameraReleased:true,externalRequests:external},null,2));
}finally{await b.close();}
