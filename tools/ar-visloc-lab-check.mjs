// End-to-end browser lab with real WASM, synthetic camera and motion. No injected tracking pose.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {reportMatches} from './ar-visloc-test-report.mjs';
import {readFile,writeFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {parseVislocCapture} from '../shared/ar/visloc-recording.mjs';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const [build,output,engine='chromium',mode='standard']=process.argv.slice(2),root=resolve('.'),pkg=resolve(build,'pkg');
const server=createServer(async(req,res)=>{try{
 let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const base=path.startsWith('/pkg/')?pkg:root;
 if(base===pkg)path=path.slice(4);
 let file=resolve(base,'.'+path);
 if(file!==base&&!file.startsWith(base+sep))throw Error('Invalid path');
 if((await stat(file)).isDirectory())file=resolve(file,'index.html');
 const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
 res.setHeader('Content-Type',types[extname(file)]??'application/octet-stream');
 if(req.method==='HEAD'){res.end();return;}res.end(await readFile(file));
 }catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const report={engine,mode,checks:[],errors:[],external:0,cycles:[]};let browser;
try{
 browser=await (engine==='webkit'?webkit:chromium).launch(engine==='webkit'?{headless:true}:{headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});const p=await context.newPage();
 p.on('pageerror',e=>report.errors.push(e.message));
 await p.route('**/*',r=>{if(!r.request().url().startsWith(url+'/')){report.external++;return r.abort();}return r.continue();});
 await p.addInitScript(grid=>{
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  Object.assign(window,{showMarker:true,sendFrames:true,sendMotion:true,zoom:1,tracks:[],workerCreated:0,workerTerminated:0,deny:false,fault:null,framePeriod:67,motionPeriod:10,lastFault:null,holdInit:false,heldInitCount:0,motionDispatchCount:0,maxMotionDispatchGap:0,lastMotionDispatch:null,fixtureWidth:640,fixtureHeight:480,jitter:false,trackCreated:0,trackReleased:0});
  const NativeWorker=window.Worker;
  window.Worker=class extends NativeWorker{constructor(...a){super(...a);window.workerCreated++;this.dead=false;}postMessage(m,...a){if(m.kind==='init'&&window.holdInit){window.heldInitCount++;return;}if(m.kind==='frame'&&window.fault){const fault=window.fault;window.fault=null;window.lastFault=fault;if(fault==='hang')return;if(fault==='terminate'){this.terminate();return;}if(fault==='timestamp'){queueMicrotask(()=>this.onmessage?.({data:{id:m.id,t:m.t+1,status:'wait'}}));return;}if(fault==='malformed'){queueMicrotask(()=>this.onmessage?.({data:{id:m.id,t:m.t,status:'invalid'}}));return;}if(fault==='late'){setTimeout(()=>this.onmessage?.({data:{id:m.id,t:m.t,status:'wait',markerCorners:null,markerMs:0}}),350);return;}}return super.postMessage(m,...a);}terminate(){if(!this.dead){this.dead=true;window.workerTerminated++;}return super.terminate();}};
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   if(window.deny)throw new DOMException('Fixture denial','NotAllowedError');
   const c=document.createElement('canvas');c.width=window.fixtureWidth;c.height=window.fixtureHeight;const ctx=c.getContext('2d'),s=c.captureStream(0),t=s.getVideoTracks()[0];window.tracks.push(t);window.trackCreated++;
   const settings=t.getSettings.bind(t);t.getSettings=()=>({...settings(),deviceId:'visloc-rear-fixture',facingMode:'environment',zoom:window.zoom});
   let n=0;const draw=()=>{if(!window.sendFrames)return;ctx.fillStyle='#ddd';ctx.fillRect(0,0,c.width,c.height);
    if(window.showMarker){const cell=Math.floor(Math.min(c.width,c.height)*.055),x0=Math.floor((c.width-7*cell)/2),y0=Math.floor((c.height-7*cell)/2);ctx.fillStyle='white';ctx.fillRect(x0-cell,y0-cell,9*cell,9*cell);ctx.fillStyle='black';for(let y=0;y<7;y++)for(let x=0;x<7;x++)if(grid[y][x]==='1')ctx.fillRect(x0+x*cell,y0+y*cell,cell,cell);}
    ctx.fillStyle=n++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);t.requestFrame();};
   draw();let timer,ended=false;const schedule=()=>{timer=setTimeout(()=>{draw();if(!ended)schedule();},window.framePeriod+(window.jitter?(n%3-1)*Math.min(12,window.framePeriod/3):0));};schedule();const stop=t.stop.bind(t);t.stop=()=>{ended=true;clearTimeout(timer);stop();};return s;
  }});
  let lastMotion=0,motionIndex=0;setInterval(()=>{const period=window.motionPeriod+(window.jitter?(motionIndex%3-1)*Math.min(8,window.motionPeriod/3):0);if(!window.sendMotion||performance.now()-lastMotion<period)return;lastMotion=performance.now();if(window.lastMotionDispatch!==null)window.maxMotionDispatchGap=Math.max(window.maxMotionDispatchGap,lastMotion-window.lastMotionDispatch);window.lastMotionDispatch=lastMotion;window.motionDispatchCount++;motionIndex++;const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:0,z:9.81}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},5);
  window.setFixtureCalibration=()=>{const w=window.fixtureWidth,h=window.fixtureHeight,f=Math.max(w,h)*.625;localStorage.setItem('webxr.ar.camera-calibration.v1',JSON.stringify({version:1,camera:{deviceId:'visloc-rear-fixture',width:w,height:h,angle:screen.orientation?.angle??window.orientation??0,zoom:1,facing:'environment'},intrinsics:{fx:f,fy:f,cx:w/2,cy:h/2},quality:{views:8,checks:{poseDiversity:true,frameCoverage:true,fitStability:true,fitError:true,holdoutError:true}}}));};window.setFixtureCalibration();
 },MARKER_GRID);
 await p.goto(url+'/ar-lab/');
 const radio=p.locator('input[value=visloc-marker]');await p.waitForFunction(()=>!document.querySelector('input[value=visloc-marker]').disabled);await radio.check();await p.locator('#use-calibration').check();
 const start=()=>p.locator('#start').click(),stop=()=>p.locator('#stop').click();
 const waitReport=expected=>p.waitForFunction(reportMatches,{expected},{timeout:20000});
 const waitPlace=async()=>{await p.waitForFunction(()=>!document.querySelector('#place').disabled||document.querySelector('#instruction').textContent.includes('Restart AR.'),null,{timeout:20000});if(await p.locator('#place').isDisabled())throw Error('Placement unavailable: '+await p.locator('#instruction').textContent());};
 const waitExit=()=>p.waitForFunction(()=>document.querySelector('#experience').hidden&&!document.querySelector('#start').disabled);
 const released=async()=>{const a=await p.evaluate(()=>{const tracks=window.tracks.every(t=>t.readyState==='ended');if(tracks){window.trackReleased+=window.tracks.length;window.tracks.length=0;}return {tracks,trackCreated:window.trackCreated,trackReleased:window.trackReleased,retainedTracks:window.tracks.length,created:window.workerCreated,terminated:window.workerTerminated,videos:document.querySelectorAll('video.ar-camera').length};});assert(a.tracks&&a.trackCreated===a.trackReleased&&!a.retainedTracks&&a.created===a.terminated&&!a.videos,JSON.stringify(a));return a;};
 const tap=()=>p.locator('#view').evaluate(e=>e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})));
 // Confirm only when the current UI requests it. Keep explicit fault tests separate.
 const confirmAndTap=async()=>{
  await p.waitForFunction(()=>{const s=document.querySelector('#instruction').textContent;return /Aim at a tile|Marker aligned|Tracking recovered|Restart AR\./.test(s)||document.querySelector('#report').textContent.includes('Tracking: restart required');},null,{timeout:10000});
  const outcome=await p.evaluate(()=>{
   const instruction=document.querySelector('#instruction').textContent;
   if(/Restart AR\./.test(instruction)||document.querySelector('#report').textContent.includes('Tracking: restart required'))return {terminal:instruction};
   if(!/Aim at a tile|Marker aligned|Tracking recovered/.test(instruction))return {retry:true};
   const confirm=document.querySelector('#confirm-anchor'),confirmed=!confirm.hidden;
   // No rendering update can occur between these two synchronous DOM actions.
   if(confirmed)confirm.click();
   document.querySelector('#view').dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
   return {confirmed};
  });
  if(outcome.terminal)throw Error('Interaction unavailable: '+outcome.terminal);
  if(outcome.retry)throw Error('Tracking changed before interaction');
  if(outcome.confirmed)report.recoveryConfirmations=(report.recoveryConfirmations??0)+1;
 };
 if(mode==='standard'){
 await p.evaluate(()=>window.deny=true);await start();await waitExit();await released();report.checks.push('permission denial');
 await p.evaluate(()=>window.deny=false);await start();await waitPlace();await waitReport('Marker: marker');await p.locator('#place').click();await waitReport('Placed: yes');await confirmAndTap();await waitReport('tile taps: 1');report.checks.push('actual marker placement and tile interaction');
 await p.evaluate(()=>window.showMarker=false);await waitReport('Tracking: searching');await tap();await waitReport('tile taps: 1');
 await p.evaluate(()=>window.showMarker=true);await p.locator('#confirm-anchor').waitFor({state:'visible',timeout:20000});await tap();await waitReport('tile taps: 1');await p.locator('#confirm-anchor').click();await tap();await waitReport('tile taps: 2');report.checks.push('marker loss, reacquisition and anchor confirmation');
 await p.evaluate(()=>window.sendFrames=false);await waitReport('Tracking: searching');await tap();await waitReport('tile taps: 2');report.checks.push('frozen camera blocked');
 await p.evaluate(()=>{window.sendFrames=true;window.sendMotion=false;});await waitReport('Tracking: restart required');await released();await stop();await waitExit();report.checks.push('motion interruption terminates session');
 await p.evaluate(()=>{window.sendMotion=true;window.zoom=1;});await start();await waitPlace();await p.evaluate(()=>window.zoom=2);await waitReport('Tracking: restart required');await released();await p.evaluate(()=>window.zoom=1);await waitReport('Tracking: restart required');await stop();await waitExit();report.checks.push('camera configuration invalidation latched');
 await start();await waitPlace();await stop();await waitExit();report.resources=await released();report.checks.push('restart and normal exit');
 }else if(mode==='faults'){
 for(const fault of ['hang','terminate','timestamp','malformed']){
  await start();await waitPlace();await p.locator('#place').click();await waitReport('Placed: yes');await p.evaluate(f=>{window.lastFault=null;window.fault=f;},fault);await p.waitForFunction(f=>window.lastFault===f,fault);await waitReport('Tracking: restart required');await tap();await waitReport('tile taps: 0');await released();await stop();await waitExit();report.checks.push('worker '+fault);
 }
 await start();await waitPlace();await p.evaluate(()=>{window.sendFrames=false;window.sendMotion=false;window.zoom=2;});await waitReport('Tracking: restart required');await released();await stop();await waitExit();report.checks.push('combined camera, motion and configuration fault');
 await p.evaluate(()=>{window.sendFrames=true;window.sendMotion=true;window.zoom=1;});await start();await waitPlace();await p.evaluate(()=>{const gl=document.querySelector('#view').getContext('webgl2'),ext=gl?.getExtension('WEBGL_lose_context');if(!ext)throw Error('Graphics loss extension unavailable');ext.loseContext();});await waitExit();await released();report.checks.push('graphics context loss');
 }else if(mode==='recovery'){
 await start();await waitPlace();await p.locator('#place').click();await waitReport('Placed: yes');await confirmAndTap();await waitReport('tile taps: 1');
 const verifyRecovery=async(kind)=>{
  const before=await p.evaluate(()=>window.workerCreated);await p.evaluate(k=>{if(k==='motion')window.sendMotion=false;else{window.lastFault=null;window.fault='late';}},kind);
  await p.waitForFunction(()=>document.querySelector('#instruction').textContent.includes('Reacquiring tracking'),null,{timeout:10000});await tap();
  if(kind==='motion')await p.evaluate(()=>window.sendMotion=true);
  await p.locator('#confirm-anchor').waitFor({state:'visible',timeout:10000});await tap();await waitReport('tile taps: '+(kind==='motion'?1:2));
  const after=await p.evaluate(()=>({created:window.workerCreated,terminated:window.workerTerminated}));assert.equal(after.created,before+1);assert.equal(after.terminated,after.created-1);
  await p.locator('#confirm-anchor').click();await tap();await waitReport('tile taps: '+(kind==='motion'?2:3));report.checks.push(kind+' interruption: fresh worker, marker confirmation and preserved board');
 };
 await verifyRecovery('motion');await verifyRecovery('late');await stop();await waitExit();await released();
 // A sustained motion outage must not keep the camera indefinitely.
 await start();await waitPlace();await p.evaluate(()=>window.sendMotion=false);await waitReport('Tracking: restart required');await released();await stop();await waitExit();await p.evaluate(()=>window.sendMotion=true);report.checks.push('sustained motion outage requires restart and releases resources');
 }else if(mode==='recovery-edges'){
 await p.locator('#record-sensors').check();await start();await waitPlace();await p.locator('#place').click();await waitReport('Placed: yes');await confirmAndTap();await waitReport('tile taps: 1');
 // A capture must contain input before intentionally interrupting it.
 await p.waitForFunction(()=>{const s=document.querySelector('#recording-status').textContent;return s.includes('finished')||Number(s.match(/recording · ([0-9]+) frames/)?.[1]??0)>=3;},null,{timeout:5000});
 const initial=await p.locator('#recording-status').textContent();assert.match(initial,/Capture: recording/,'Capture ended before intentional interruption: '+initial);
 const before=await p.evaluate(()=>window.workerCreated);await p.evaluate(()=>window.sendFrames=false);
 // Freeze the exported Blob and resume camera delivery in the same browser task.
 // Do not serialize a multi-megabyte recording during the recovery deadline.
 const frozen=await p.evaluate(async()=>{
  const until=performance.now()+2000;
  while(performance.now()<until){
   const instruction=document.querySelector('#instruction').textContent;
   if(instruction.includes('Restart AR.'))throw Error(instruction);
   if(instruction.includes('Reacquiring tracking')&&!document.querySelector('#download-recording').disabled)break;
   await new Promise(r=>setTimeout(r,10));
  }
  if(!document.querySelector('#instruction').textContent.includes('Reacquiring tracking')||document.querySelector('#download-recording').disabled)throw Error('Expected recovery and finished capture: '+document.querySelector('#recording-status').textContent);
  let blob=null;const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
  try{
   document.querySelector('#view').dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));
   URL.createObjectURL=b=>{blob=b;return original.call(URL,b);};HTMLAnchorElement.prototype.click=function(){};
   document.querySelector('#download-recording').click();
   if(!blob)throw Error('Export failed: '+document.querySelector('#recording-status').textContent);
   window.frozenCapture=blob;return {size:blob.size,status:document.querySelector('#recording-status').textContent};
  }finally{URL.createObjectURL=original;HTMLAnchorElement.prototype.click=click;window.sendFrames=true;}
 });
 assert(frozen.size>12);assert.match(frozen.status,/camera frame stale|camera frozen|camera interrupted/);
 await p.locator('#confirm-anchor').waitFor({state:'visible',timeout:10000});await tap();
 assert.equal(await p.evaluate(()=>window.workerCreated),before+1);await waitReport('tile taps: 1');
 await p.locator('#confirm-anchor').click();await tap();await waitReport('tile taps: 2');
 await stop();await waitExit();await released();
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#download-recording').click()]);const bytes=await readFile(await download.path());
 const digest=await p.evaluate(async()=>{const hash=await crypto.subtle.digest('SHA-256',await window.frozenCapture.arrayBuffer());delete window.frozenCapture;return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');});
 assert.equal(bytes.length,frozen.size);assert.equal(createHash('sha256').update(bytes).digest('hex'),digest);
 const parsed=parseVislocCapture(bytes);assert(parsed.recording.frames.length>=3);await p.locator('#discard-recording').click();
 report.captureBoundary={frames:parsed.recording.frames.length,bytes:bytes.length,digest,stopReason:parsed.recording.stopReason};
 report.checks.push('camera gap replaces estimator and preserves immutable capture prefix');
 await start();await waitPlace();await p.evaluate(()=>{window.holdInit=true;window.sendMotion=false;});
 await p.waitForFunction(()=>document.querySelector('#instruction').textContent.includes('Reacquiring tracking'));await p.evaluate(()=>window.sendMotion=true);
 await p.waitForFunction(()=>window.heldInitCount===1);await stop();await waitExit();await released();
 await p.evaluate(()=>window.holdInit=false);await start();await waitPlace();await stop();await waitExit();await released();
 report.checks.push('cancel replacement initialization, release and restart');
 await start();await waitPlace();await p.locator('#place').click();await waitReport('Placed: yes');
 const baseline=await p.evaluate(()=>window.workerCreated);
 for(let i=1;i<=3;i++){
  await p.evaluate(()=>window.sendMotion=false);await p.waitForFunction(()=>document.querySelector('#instruction').textContent.includes('Reacquiring tracking'));await p.evaluate(()=>window.sendMotion=true);
  await p.locator('#confirm-anchor').waitFor({state:'visible',timeout:10000});assert.equal(await p.evaluate(()=>window.workerCreated),baseline+i);await tap();await waitReport('tile taps: '+(i-1));await p.locator('#confirm-anchor').click();await tap();await waitReport('tile taps: '+i);
 }
 await p.evaluate(()=>window.sendMotion=false);await waitReport('Tracking: restart required');assert.match(await p.locator('#instruction').textContent(),/Repeated tracking interruptions/);assert.equal(await p.evaluate(()=>window.workerCreated),baseline+3);await released();await stop();await waitExit();await p.evaluate(()=>window.sendMotion=true);
 report.checks.push('three recovery attempts permitted, fourth terminal');
 await start();await waitPlace();await p.evaluate(()=>{window.heldInitCount=0;window.holdInit=true;window.sendMotion=false;});
 await p.waitForFunction(()=>document.querySelector('#instruction').textContent.includes('Reacquiring tracking'));await p.evaluate(()=>window.sendMotion=true);await p.waitForFunction(()=>window.heldInitCount===1);
 await waitReport('Tracking: restart required');assert.match(await p.locator('#instruction').textContent(),/recovery timed out/);await released();await stop();await waitExit();await p.evaluate(()=>window.holdInit=false);
 report.checks.push('replacement initialization deadline enforced');
 }else if(mode==='churn'){
 const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
 for(let i=0;i<100;i++){
  const cpu=cdp?[1,2,4][Math.floor(i/10)%3]:1,framePeriod=[33,67,100][i%3],motionPeriod=[10,16,33][i%3];
  if(cdp)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
  await p.evaluate(({framePeriod,motionPeriod})=>{window.framePeriod=framePeriod;window.motionPeriod=motionPeriod;},{framePeriod,motionPeriod});
  const t=performance.now();await start();await waitPlace();const acquiredMs=performance.now()-t;await stop();await waitExit();const resources=await released();
  const row={cycle:i+1,cpu,framePeriod,motionPeriod,acquiredMs,...resources};
  if(cdp&&i%10===9){await cdp.send('HeapProfiler.collectGarbage');row.heap=await cdp.send('Runtime.getHeapUsage');row.dom=await cdp.send('Memory.getDOMCounters');}
  report.cycles.push(row);if(i%10===9)console.log('churn',JSON.stringify(row));
 }
 report.checks.push('100 actual camera and worker sessions');
 }else if(mode==='matrix'){
 const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
 const dimensions=[[320,240],[640,480],[1280,720],[480,640],[720,1280]];
 for(const [width,height] of dimensions){
  await p.evaluate(({width,height})=>{window.fixtureWidth=width;window.fixtureHeight=height;window.setFixtureCalibration();},{width,height});
  // Start reloads the profile from storage, not the originally displayed status.
  for(const framePeriod of [33,67,100])for(const motionPeriod of [10,16,33]){
   const jitter=(framePeriod===67||motionPeriod===16),cpu=cdp&&jitter?2:1;
   if(cdp)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
   await p.evaluate(({framePeriod,motionPeriod,jitter})=>Object.assign(window,{framePeriod,motionPeriod,jitter}),{framePeriod,motionPeriod,jitter});
   const t=performance.now();await start();await waitPlace();const acquiredMs=performance.now()-t;await waitReport('Video: '+width+' × '+height);await p.locator('#place').click();await waitReport('Placed: yes');await confirmAndTap();await waitReport('tile taps: 1');await stop();await waitExit();const resources=await released();
   const row={width,height,framePeriod,motionPeriod,jitter,cpu,acquiredMs,...resources};report.cycles.push(row);console.log('matrix',JSON.stringify(row));
  }
 }
 report.checks.push('45 independent resolution and sensor frequency combinations');
 }else if(mode==='capture'){
 // Matched baseline and capture sessions; no retries or relaxed safety thresholds.
 const timing=async()=>{const line=(await p.locator('#report').textContent()).split('\n').find(s=>s.startsWith('Visloc timing: '));return line?JSON.parse(line.slice(15)):null;};
 const measure=async(enabled)=>{
  await p.evaluate(()=>{window.motionDispatchCount=0;window.maxMotionDispatchGap=0;window.lastMotionDispatch=null;});
  if(enabled)await p.locator('#record-sensors').check();
  const begin=performance.now();await start();await waitPlace();const acquiredMs=performance.now()-begin;await p.locator('#place').click();await waitReport('Placed: yes');
  // Keep both conditions active long enough to measure more than initial startup.
  await p.waitForTimeout(700);await confirmAndTap();await waitReport('tile taps: 1');
  const stats=await timing(),fixture=await p.evaluate(()=>({dispatches:window.motionDispatchCount,maxDispatchGapMs:window.maxMotionDispatchGap}));
  const captureState=enabled?await p.locator('#recording-status').textContent():null;
  // Recovery may already have finished capture. Retain and replay that prefix,
  // but label it interrupted rather than a continuous overhead measurement.
  const captureInterrupted=enabled&&captureState.includes('Capture: finished');
  if(enabled&&!captureInterrupted)await p.locator('#stop-recording').evaluate(button=>{if(!button.hidden)button.click();});
  await stop();await waitExit();const resources=await released();
  report.cycles.push({capture:enabled,acquiredMs,stats,fixture,resources,captureState,captureInterrupted});
 };
 for(let i=0;i<3;i++){
  await measure(false);await measure(true);
  const [download]=await Promise.all([p.waitForEvent('download'),p.locator('#download-recording').click()]);const bytes=await readFile(await download.path());const {recording}=parseVislocCapture(bytes);
  assert(recording.frames.length>=3);assert(recording.frames.some(f=>f.imu.length&&f.imu.at(-7)>=f.t));report.cycles.at(-1).captureFrames=recording.frames.length;
  // Separate page keeps the original lab alive for the next paired session.
  const rp=await context.newPage();rp.on('pageerror',e=>report.errors.push(e.message));await rp.route('**/*',r=>{if(!r.request().url().startsWith(url+'/')){report.external++;return r.abort();}return r.continue();});
  try{await rp.goto(url+'/ar-lab/replay.html');await rp.locator('#manifest').setInputFiles({name:'fixture.arvis',mimeType:'application/octet-stream',buffer:bytes});await rp.locator('#run').click();await rp.waitForFunction(()=>/Replay finished|Replay failed/.test(document.querySelector('#status').textContent),null,{timeout:20000});assert.equal(await rp.locator('#status').textContent(),'Replay finished.');const replay=JSON.parse(await rp.locator('#report').textContent());assert.equal(replay.frames,recording.frames.length);assert.equal(replay.statusMatches,replay.compared);assert(replay.fusionCompared>=1);assert.equal(replay.fusionMatches,replay.fusionCompared);assert(replay.poseCount>=1);assert(replay.positionRMSEM<=.000001&&replay.rotationRMSEDeg<=.0001);report.cycles.at(-1).replay=replay;}finally{await rp.close();}
  await p.locator('#discard-recording').click();assert(await p.locator('#download-recording').isDisabled());
 }
 report.resources=await released();report.checks.push('three paired capture and local replay sessions');report.interruptedCaptures=report.cycles.filter(c=>c.captureInterrupted).length;
 }else throw Error('Unknown mode');
 if(mode!=='capture')report.resources=await released();
 assert.deepEqual(report.errors,[]);assert.equal(report.external,0);report.passed=true;
}catch(e){report.passed=false;report.failure=String(e);const pages=browser?.contexts().flatMap(c=>c.pages())??[];if(pages[0])try{report.lastReport=await pages[0].locator('#report').textContent({timeout:1000});report.instruction=await pages[0].locator('#instruction').textContent({timeout:1000});report.availability=await pages[0].locator('#availability').textContent({timeout:1000});report.recordingStatus=await pages[0].locator('#recording-status').textContent({timeout:1000});report.fixture=await pages[0].evaluate(()=>({dispatches:window.motionDispatchCount,maxDispatchGapMs:window.maxMotionDispatchGap,tracks:window.tracks?.length}));}catch{}}
finally{await browser?.close();server.close();await writeFile(output,JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)process.exitCode=1;}
