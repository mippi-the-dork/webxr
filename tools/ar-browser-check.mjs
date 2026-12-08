// Optional browser integration check. Start a static HTTP server on localhost,
// install Playwright (outside the game assets), and set AR_BASE if needed.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fresh,boardFor,build} from '../ice-cream-park/sim.mjs';
import {checkpoint} from '../ice-cream-park/progression.mjs';
const require=createRequire(import.meta.url),pw=require('playwright');
const engine=process.env.AR_BROWSER||'chromium',url=process.env.AR_BASE||'http://127.0.0.1:8773',cpuRate=Number(process.env.AR_GAME_CPU_RATE??2);
if(!Number.isFinite(cpuRate)||cpuRate<1||cpuRate>8)throw Error('AR_GAME_CPU_RATE must be 1–8');
let opts={headless:true};
if(process.env.AR_CHROMIUM_HELPER){const c=require(process.env.AR_CHROMIUM_HELPER);opts={...opts,executablePath:await c.executablePath(),args:[...c.args.filter(x=>!x.includes('proxy')),'--no-proxy-server','--enable-unsafe-swiftshader']};}
else if(process.env.AR_BROWSER_EXECUTABLE)opts.executablePath=process.env.AR_BROWSER_EXECUTABLE;
const b=await pw[engine].launch(opts);
try{
 const g=fresh();const tile=boardFor(g).tiles.find(x=>x.kind==='empty');assert.ok(build(g,tile.id,'mango'));
 const save={version:3,unlocked:0,records:{},checkpoint:null};checkpoint(save,g);
 const page=await b.newPage({viewport:{width:720,height:480}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(save=>{
  localStorage.setItem('ice-cream-park-auto','off');localStorage.setItem('ice-cream-park-controls-v1',JSON.stringify({standard:true,ar:true}));localStorage.setItem('ice-cream-park-v3',JSON.stringify(save));
  window.showTarget=true;window.cameraMode='deny';window.released=0;window.requested=0;window.tracks=[];
  async function stream(){
   const im=new Image();im.src='/ar-lab/target.png';await im.decode();
   const c=document.createElement('canvas');c.width=720;c.height=480;const ctx=c.getContext('2d');
   const s=c.captureStream(0),track=s.getVideoTracks()[0];let tick=0;
   const draw=()=>{if(window.showTarget)ctx.drawImage(im,0,0);else{ctx.fillStyle='black';ctx.fillRect(0,0,720,480);}ctx.fillStyle=tick++%2?'#222':'#333';ctx.fillRect(0,0,2,2);track.requestFrame();};
   draw();const timer=setInterval(draw,67);for(const t of s.getTracks()){window.tracks.push(t);const orig=t.stop.bind(t);let stopped=false;t.stop=()=>{if(!stopped){stopped=true;window.released++;clearInterval(timer);orig();}};}return s;
  }
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{window.requested++;if(window.cameraMode==='deny')throw new DOMException('Test permission denial','NotAllowedError');if(window.cameraMode==='pending')await new Promise(r=>window.grantCamera=r);return stream();}});
 },save);
 await page.goto(url+'/ice-cream-park/?view=3d');await page.waitForSelector('#view');
 for(let i=0;i<4&&await page.locator('#dialog').isVisible();i++){await page.locator('#closeHelp').click();await page.waitForTimeout(100);}
 const snapshot=()=>page.evaluate(()=>localStorage.getItem('ice-cream-park-v3'));
 const original=await snapshot(),credits=await page.locator('#credits').textContent();
 async function image(){await page.locator('#ar').click();await page.getByRole('button',{name:'Image tracking · Experimental'}).click();}
 const screen=()=>page.waitForFunction(()=>!document.body.classList.contains('ar-browser'));
 // Avoid repeated gameplay taps after a board has already been placed but
 // tracking is temporarily lost. Record the actual state transitions.
 async function placeBoard(label){
  const observations=[];let previous=null;const start=performance.now();
  while(performance.now()-start<45000){
   const state=await page.evaluate(()=>({mode:document.getElementById('mode').textContent,disabled:document.getElementById('start').disabled,feedback:document.getElementById('feedback').textContent}));
   const key=JSON.stringify(state);if(key!==previous){observations.push({ms:Math.round(performance.now()-start),...state});previous=key;}
   if(!state.disabled){console.log(label+': '+JSON.stringify(observations));return;}
   if(state.mode.includes('TAP TO PLACE'))await page.locator('#view').click({position:{x:360,y:225},force:true});
   await page.waitForTimeout(200);
  }
  assert.fail(label+' failed: '+JSON.stringify(observations));
 }
 await image();await screen();assert.equal(await snapshot(),original);assert.equal(await page.locator('#credits').textContent(),credits);
 assert.equal(await page.evaluate(()=>window.requested),1);console.log('Camera denial restores 3D without modifying campaign checkpoint.');
 await page.evaluate(()=>window.cameraMode='pending');await image();await page.waitForFunction(()=>!!window.grantCamera);await page.locator('#ar').click();await screen();
 await page.evaluate(()=>window.grantCamera());await page.waitForFunction(()=>window.tracks.length===1&&window.tracks.every(t=>t.readyState==='ended'));assert.equal(await snapshot(),original);assert.equal(await page.locator('video.ar-camera').count(),0);
 console.log('Unanswered permission cancels immediately; late camera grant released.');
 await page.evaluate(()=>window.cameraMode='allow');await image();await page.waitForFunction(()=>document.querySelector('video.ar-camera')?.videoWidth>0||!document.body.classList.contains('ar-browser'),{}, {timeout:30000});assert.ok(await page.locator('video.ar-camera').count(),await page.locator('#feedback').innerText());
 // Reticle placement waits for a real MindAR pose, not an injected pose.
 await placeBoard('Initial placement');
 assert.equal(await page.locator('#start').isDisabled(),false,await page.locator('#mode').textContent());assert.equal(await snapshot(),original);assert.equal(await page.locator('#credits').textContent(),credits);
 await page.evaluate(()=>window.showTarget=false);await page.waitForFunction(()=>document.querySelector('#mode').textContent.includes('TRACKING LOST'),{}, {timeout:20000});assert.ok(await page.locator('#start').isDisabled());
 await page.evaluate(()=>window.showTarget=true);await page.waitForFunction(()=>document.querySelector('#mode').textContent.includes('AIM AT A TILE'),{}, {timeout:25000});
 await page.locator('#ar').click();await screen();assert.equal(await snapshot(),original);assert.equal(await page.locator('#credits').textContent(),credits);await page.waitForFunction(()=>window.tracks.length===2&&window.tracks.every(t=>t.readyState==='ended'));
 console.log('Actual MindAR recognition, board placement, tracking loss/recovery, 3D return, unchanged checkpoint and camera cleanup passed.');
 // Repeat under constrained CPU and test actual order timing while tracking is lost.
 if(engine==='chromium'){const cdp=await page.context().newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpuRate});}
 await image();await page.waitForFunction(()=>document.querySelector('video.ar-camera')?.videoWidth>0||!document.body.classList.contains('ar-browser'),{}, {timeout:30000});assert.ok(await page.locator('video.ar-camera').count(),await page.locator('#feedback').innerText());
 await placeBoard('Throttled placement');
 assert.ok(await page.locator('#start').isEnabled());await page.locator('#start').click();
 await page.evaluate(()=>window.showTarget=false);await page.waitForFunction(()=>document.querySelector('#mode').textContent.includes('TRACKING LOST'),{}, {timeout:20000});
 const timing=()=>page.locator('#segment-fill').evaluate(e=>e.style.width);
 const frozen=await timing();await page.waitForTimeout(700);assert.equal(await timing(),frozen);
 await page.evaluate(()=>window.showTarget=true);await page.waitForFunction(()=>document.querySelector('#mode').textContent.includes('AIM AT A TILE'),{}, {timeout:30000});
 await page.waitForFunction(v=>document.getElementById('segment-fill').style.width!==v,frozen,{timeout:10000});
 await page.locator('#ar').click();await screen();await page.waitForFunction(()=>window.tracks.length===3&&window.tracks.every(t=>t.readyState==='ended'));
 console.log('Active order froze on loss, resumed on recovery, and returned to 3D'+(engine==='chromium'?' under '+cpuRate+'x CPU throttling.':'.'));
 await page.goto(url+'/ar-lab/replay.html');await page.locator('#synthetic').click();await page.waitForFunction(()=>document.querySelector('#status').textContent==='Replay finished.',{}, {timeout:30000});
 const report=JSON.parse(await page.locator('#report').textContent());assert.equal(report.frames,120);assert.equal(report.errors,0);assert.ok(await page.locator('#download').isEnabled());
 assert.deepEqual(errors,[]);console.log('Browser WASM replay and downloadable report passed.');
}finally{await b.close();}
