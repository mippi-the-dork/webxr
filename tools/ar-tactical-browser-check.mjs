// Second real game consumer: image AR, placement, frozen input, exit and saves.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fresh,SAVE_KEY} from '../tactical-gym/sim.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:720,height:900}}),errors=[],external=[];p.on('pageerror',e=>errors.push(e.message));
 const base=process.env.AR_BASE||'http://127.0.0.1:8773';
 await p.route(/^https?:\/\//,r=>{const url=r.request().url();if(url.startsWith(base)||url.startsWith('blob:')||url.startsWith('data:'))return r.continue();external.push(url);return r.abort();});
 await p.addInitScript(({initial,key})=>{
  localStorage.setItem(key,JSON.stringify(initial));window.sendFrames=true;window.tracks=[];window.deny=false;
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   if(window.deny)throw new DOMException('Test permission denial','NotAllowedError');
   const im=new Image();im.src='/ar-lab/target.png';await im.decode();const c=document.createElement('canvas');c.width=720;c.height=480;const ctx=c.getContext('2d'),s=c.captureStream(0),t=s.getVideoTracks()[0];tracks.push(t);
   let n=0;const draw=()=>{if(!window.sendFrames)return;ctx.drawImage(im,0,0,720,480);ctx.fillStyle=n++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);t.requestFrame();};draw();const timer=setInterval(draw,67),stop=t.stop.bind(t);t.stop=()=>{clearInterval(timer);stop();};return s;
  }});
 },{initial:fresh(),key:SAVE_KEY});
 await p.goto(base+'/tactical-gym/');const snapshot=()=>p.evaluate(key=>localStorage.getItem(key),SAVE_KEY),initial=await snapshot();
 const open=async()=>{await p.locator('#ar').click();await p.getByRole('button',{name:'Image tracking · Experimental'}).click();};
 await p.evaluate(()=>window.deny=true);await open();await p.waitForFunction(()=>!document.body.classList.contains('ar-active'));assert.equal(await snapshot(),initial);
 await p.evaluate(()=>window.deny=false);await p.locator('#view-mode').click();assert.ok(await p.locator('#flat-board').isVisible());await open();
 await p.locator('#place').waitFor({state:'visible',timeout:30000});await p.locator('#place').click();await p.waitForFunction(()=>!document.getElementById('end').disabled);
 const before=await snapshot();assert.equal(before,initial);
 await p.evaluate(()=>window.sendFrames=false);await p.waitForFunction(()=>document.getElementById('end').disabled&&document.getElementById('tracking-status').textContent.includes('Acquiring tracking'));
 assert.ok(await p.locator('#end').isDisabled());assert.ok(await p.locator('[data-unit="v"]').isDisabled());assert.equal(await snapshot(),before);
 await p.evaluate(()=>window.sendFrames=true);await p.waitForFunction(()=>!document.getElementById('end').disabled,{},{timeout:30000});
 await p.locator('#ar').click();await p.locator('#flat-board').waitFor({state:'visible'});assert.equal(await snapshot(),initial);
 assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));assert.equal(await p.locator('iframe').count(),0);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({denial:true,flatToAR:true,placement:true,frozenInputBlocked:true,recovery:true,returnedToFlat:true,saveUnchanged:true,allTracksEnded:true,externalRequests:external},null,2));
}finally{await b.close();}
