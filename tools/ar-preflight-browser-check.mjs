// Real browser + pinned WASM, synthetic camera/motion and guided report UI.
// AR_DURATION_SECONDS=1800 or 3600 enables wall-clock endurance (not thermals).
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const require=createRequire(import.meta.url),pw=require('playwright'),engine=process.env.AR_BROWSER||'chromium',base=process.env.AR_BASE||'http://127.0.0.1:8773',duration=Number(process.env.AR_DURATION_SECONDS??15);
const opts={headless:true,args:engine==='chromium'?['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-proxy-server','--no-zygote','--single-process']:[]};
if(process.env.AR_BROWSER_EXECUTABLE)opts.executablePath=process.env.AR_BROWSER_EXECUTABLE;
const browser=await pw[engine].launch(opts),errors=[],repeatFailures=[];
try{
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({grid,webkit})=>{
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  Object.assign(window,{showMarker:true,sendFrames:true,tracks:[],denied:false,portrait:false,stallPlay:false});
  localStorage.setItem('ice-cream-park-v3','preflight-unchanged');
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){return window.stallPlay&&this.srcObject?new Promise(()=>{}):play.call(this);};
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   if(window.denied)throw new DOMException('Fixture permission denied','NotAllowedError');
   const c=document.createElement('canvas');c.style.cssText='position:fixed;left:-2000px;top:0';document.body.append(c);c.width=window.portrait?480:640;c.height=window.portrait?640:480;const ctx=c.getContext('2d'),stream=c.captureStream(webkit?15:0),track=stream.getVideoTracks()[0];window.tracks.push(track);
   let tick=0;const draw=()=>{if(!window.sendFrames)return;const x=Math.round(c.width/2-91),y=Math.round(c.height/2-91);ctx.fillStyle='#ddd';ctx.fillRect(0,0,c.width,c.height);
    if(window.showMarker){ctx.fillStyle='white';ctx.fillRect(x-24,y-24,230,230);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(x+i*26,y+j*26,26,26);}
    ctx.fillStyle=tick++%2?'#dedede':'#dcdcdc';ctx.fillRect(0,0,2,2);if(!webkit)track.requestFrame();};
   draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();c.remove();};return stream;
  }});
  setInterval(()=>{const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },{grid:MARKER_GRID,webkit:engine==='webkit'});
 await page.goto(base+'/ar-lab/calibration.html');
 await page.evaluate(async()=>{
  const {makeProvider,ManagedProvider,TrackingGate}=await import('/shared/ar/index.mjs'),T=await import('/ice-cream-park/vendor/three.module.js'),{ARDiagnostics}=await import('/shared/ar/diagnostics.mjs');
  const stage=document.createElement('div');document.body.append(stage);
  window.start=async()=>{window.provider=new ManagedProvider(await makeProvider('marker',{THREE:T,container:stage,markerWidthMeters:.15}));await provider.start();window.gate=new TrackingGate();window.diag=new ARDiagnostics({provider:'marker'});};
  window.stop=async()=>{await provider.stop();};
 });
 const start=()=>page.evaluate(()=>window.start()),stop=()=>page.evaluate(()=>window.stop()),state=()=>page.evaluate(()=>provider.sample().tracking);
 const waitMarker=()=>page.waitForFunction(()=>provider.sample().marker?.state==='marker',{},{timeout:20000});
 await page.evaluate(()=>window.denied=true);await assert.rejects(start(),/denied/i);await page.evaluate(()=>window.denied=false);
 await start();await waitMarker();let first=await page.evaluate(()=>provider.sample());
 assert.ok(first.placementMatrix&&first.cameraMatrix);
 await page.evaluate(()=>{gate.update(provider.sample(),true);window.showMarker=false;});
 await page.waitForFunction(()=>provider.sample().tracking==='searching',{},{timeout:10000});
 assert.equal(await page.evaluate(()=>gate.update(provider.sample(),true).canInteract),false);
 await page.evaluate(()=>window.showMarker=true);await waitMarker();assert.equal(await page.evaluate(()=>gate.update(provider.sample(),true).needsConfirmation),true);
 await page.evaluate(()=>gate.confirm());
 // Background visibility is a fixture, not actual OS suspension.
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));gate.interrupt();});
 assert.equal(await state(),'searching');await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});await waitMarker();
 assert.equal(await page.evaluate(()=>gate.update(provider.sample(),true).needsConfirmation),true);
 await page.evaluate(()=>gate.confirm());
 // Actual wall-clock smoke/endurance; collect samples, check bounded telemetry.
 const begun=Date.now();let checkpoint=0;while(Date.now()-begun<duration*1000){await page.evaluate(()=>{const s=provider.sample();diag.frame(s);});await page.waitForTimeout(100);const elapsed=(Date.now()-begun)/1000;if(process.env.AR_CHECKPOINT_FILE&&Math.floor(elapsed/30)>checkpoint){checkpoint=Math.floor(elapsed/30);writeFileSync(process.env.AR_CHECKPOINT_FILE,JSON.stringify({elapsedSeconds:elapsed,requestedSeconds:duration,diagnostic:await page.evaluate(()=>diag.snapshot())},null,2));}}
 const report=await page.evaluate(()=>diag.snapshot());assert.ok(report.trackedFrames>0);assert.ok(report.events.length<=100);
 await page.evaluate(()=>tracks.at(-1).stop());assert.equal(await state(),'restart required');await stop();
 for(const portrait of [true,false]){await page.evaluate(p=>window.portrait=p,portrait);try{await start();await waitMarker();assert.deepEqual(await page.evaluate(()=>provider.sample().videoSize),portrait?[480,640]:[640,480]);if(portrait){await page.evaluate(()=>{const angle=screen.orientation?.angle??window.orientation??0;Object.defineProperty(screen,'orientation',{configurable:true,value:{angle:angle+90}});});assert.equal(await state(),'restart required');await page.evaluate(()=>delete screen.orientation);}}catch(e){if(engine!=='webkit')throw e;repeatFailures.push({step:portrait?'portrait restart':'landscape restart',error:e.message});}finally{await stop();}}
 assert.ok(await page.evaluate(()=>tracks.every(t=>t.readyState==='ended')));
 // Hang in video.play() and verify bounded failure plus orphan-video cleanup.
 await page.evaluate(()=>window.stallPlay=true);
 await assert.rejects(start(),/did not start delivering video/i);
 assert.ok(await page.evaluate(()=>tracks.every(t=>t.readyState==='ended')&&document.querySelectorAll('video:not(#camera)').length===0&&!document.getElementById('camera').srcObject));
 await page.evaluate(()=>window.stallPlay=false);
 try{await start();await waitMarker();}catch(e){if(engine!=='webkit')throw e;repeatFailures.push({step:'post-timeout restart',error:e.message});}finally{await stop();}
 assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),'preflight-unchanged');
 await page.goto(base+'/ar-lab/validate.html');
 await page.selectOption('#mode','marker');await page.locator('input[name=check-placement][value=pass]').check();await page.locator('#widthMm').evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));},'197');await page.locator('#widthMm').blur();
 await page.locator('#report-file').setInputFiles({name:'lab.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(report))});
 await page.waitForFunction(()=>document.querySelector('#reports').children.length===1);
 await page.selectOption('#mode','native');await page.locator('input[name=check-permissions][value=skipped]').press('Space');await page.selectOption('#mode','marker');assert.ok(await page.locator('input[name=check-placement][value=pass]').isChecked());
 const downloaded=page.waitForEvent('download');await page.locator('#download-validation').press('Enter');const file=await (await downloaded).path(),result=JSON.parse(readFileSync(file,'utf8'));
 assert.equal(result.runs.length,2);const m=result.runs.find(r=>r.variant==='marker');assert.equal(m.measurements.widthMm,197);assert.equal(m.diagnostics.length,1);
 assert.deepEqual(errors,[]);console.log(JSON.stringify({browser:engine,elapsedEnduranceSeconds:duration,repeatFailures,diagnostic:report,checksAttempted:['denial','marker loss/recovery','background fixture','ended track','portrait/landscape restart and configuration invalidation','stalled startup timeout','post-timeout restart','progress unchanged','guided report export']},null,2));if(repeatFailures.length)process.exitCode=1;
}finally{await browser.close();}
