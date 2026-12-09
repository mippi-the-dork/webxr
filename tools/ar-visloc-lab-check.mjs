// End-to-end Chromium lab with real WASM, synthetic camera and motion. No injected tracking pose.
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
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
 const p=await browser.newPage({viewport:{width:390,height:844}});
 p.on('pageerror',e=>report.errors.push(e.message));
 await p.route('**/*',r=>{if(!r.request().url().startsWith(url+'/')){report.external++;return r.abort();}return r.continue();});
 await p.addInitScript(grid=>{
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  Object.assign(window,{showMarker:true,sendFrames:true,sendMotion:true,zoom:1,tracks:[],workerCreated:0,workerTerminated:0,deny:false,fault:null,framePeriod:67,motionPeriod:10,lastFault:null});
  const NativeWorker=window.Worker;
  window.Worker=class extends NativeWorker{constructor(...a){super(...a);window.workerCreated++;this.dead=false;}postMessage(m,...a){if(m.kind==='frame'&&window.fault){const fault=window.fault;window.fault=null;window.lastFault=fault;if(fault==='hang')return;if(fault==='terminate'){this.terminate();return;}if(fault==='timestamp'){queueMicrotask(()=>this.onmessage?.({data:{id:m.id,t:m.t+1,status:'wait'}}));return;}if(fault==='malformed'){queueMicrotask(()=>this.onmessage?.({data:{id:m.id,t:m.t,status:'invalid'}}));return;}if(fault==='late'){setTimeout(()=>this.onmessage?.({data:{id:m.id,t:m.t,status:'wait'}}),350);return;}}return super.postMessage(m,...a);}terminate(){if(!this.dead){this.dead=true;window.workerTerminated++;}return super.terminate();}};
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   if(window.deny)throw new DOMException('Fixture denial','NotAllowedError');
   const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d'),s=c.captureStream(0),t=s.getVideoTracks()[0];window.tracks.push(t);
   const settings=t.getSettings.bind(t);t.getSettings=()=>({...settings(),deviceId:'visloc-rear-fixture',facingMode:'environment',zoom:window.zoom});
   let n=0;const draw=()=>{if(!window.sendFrames)return;ctx.fillStyle='#ddd';ctx.fillRect(0,0,640,480);
    if(window.showMarker){ctx.fillStyle='white';ctx.fillRect(205,125,230,230);ctx.fillStyle='black';for(let y=0;y<7;y++)for(let x=0;x<7;x++)if(grid[y][x]==='1')ctx.fillRect(229+x*26,149+y*26,26,26);}
    ctx.fillStyle=n++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);t.requestFrame();};
   draw();const timer=setInterval(draw,window.framePeriod),stop=t.stop.bind(t);t.stop=()=>{clearInterval(timer);stop();};return s;
  }});
  let lastMotion=0;setInterval(()=>{if(!window.sendMotion||performance.now()-lastMotion<window.motionPeriod)return;lastMotion=performance.now();const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:0,z:9.81}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},5);
  localStorage.setItem('webxr.ar.camera-calibration.v1',JSON.stringify({version:1,camera:{deviceId:'visloc-rear-fixture',width:640,height:480,angle:screen.orientation?.angle??window.orientation??0,zoom:1,facing:'environment'},intrinsics:{fx:400,fy:400,cx:320,cy:240},quality:{views:8,checks:{poseDiversity:true,frameCoverage:true,fitStability:true,fitError:true,holdoutError:true}}}));
 },MARKER_GRID);
 await p.goto(url+'/ar-lab/');
 const radio=p.locator('input[value=visloc-marker]');await p.waitForFunction(()=>!document.querySelector('input[value=visloc-marker]').disabled);await radio.check();await p.locator('#use-calibration').check();
 const start=()=>p.locator('#start').click(),stop=()=>p.locator('#stop').click();
 const waitReport=s=>p.waitForFunction(s=>document.querySelector('#report').textContent.includes(s),s,{timeout:20000});
 const waitPlace=()=>p.waitForFunction(()=>!document.querySelector('#place').disabled,null,{timeout:20000});
 const waitExit=()=>p.waitForFunction(()=>document.querySelector('#experience').hidden&&!document.querySelector('#start').disabled);
 const released=async()=>{const a=await p.evaluate(()=>({tracks:window.tracks.every(t=>t.readyState==='ended'),created:window.workerCreated,terminated:window.workerTerminated,videos:document.querySelectorAll('video.ar-camera').length}));assert(a.tracks&&a.created===a.terminated&&!a.videos,JSON.stringify(a));return a;};
 const tap=()=>p.locator('#view').evaluate(e=>e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true})));
 if(mode==='standard'){
 await p.evaluate(()=>window.deny=true);await start();await waitExit();await released();report.checks.push('permission denial');
 await p.evaluate(()=>window.deny=false);await start();await waitPlace();await waitReport('Marker: marker');await p.locator('#place').click();await waitReport('Placed: yes');await tap();await waitReport('tile taps: 1');report.checks.push('actual marker placement and tile interaction');
 await p.evaluate(()=>window.showMarker=false);await waitReport('Tracking: searching');await tap();await waitReport('tile taps: 1');
 await p.evaluate(()=>window.showMarker=true);await p.locator('#confirm-anchor').waitFor({state:'visible',timeout:20000});await tap();await waitReport('tile taps: 1');await p.locator('#confirm-anchor').click();await tap();await waitReport('tile taps: 2');report.checks.push('marker loss, reacquisition and anchor confirmation');
 await p.evaluate(()=>window.sendFrames=false);await waitReport('Tracking: searching');await tap();await waitReport('tile taps: 2');report.checks.push('frozen camera blocked');
 await p.evaluate(()=>{window.sendFrames=true;window.sendMotion=false;});await waitReport('Tracking: restart required');await released();await stop();await waitExit();report.checks.push('motion interruption terminates session');
 await p.evaluate(()=>{window.sendMotion=true;window.zoom=1;});await start();await waitPlace();await p.evaluate(()=>window.zoom=2);await waitReport('Tracking: restart required');await released();await p.evaluate(()=>window.zoom=1);await waitReport('Tracking: restart required');await stop();await waitExit();report.checks.push('camera configuration invalidation latched');
 await start();await waitPlace();await stop();await waitExit();report.resources=await released();report.checks.push('restart and normal exit');
 }else if(mode==='faults'){
 for(const fault of ['hang','terminate','timestamp','malformed','late']){
  await start();await waitPlace();await p.locator('#place').click();await waitReport('Placed: yes');await p.evaluate(f=>window.fault=f,fault);await waitReport('Tracking: restart required');await tap();await waitReport('tile taps: 0');await released();await stop();await waitExit();report.checks.push('worker '+fault);
 }
 await start();await waitPlace();await p.evaluate(()=>{window.sendFrames=false;window.sendMotion=false;window.zoom=2;});await waitReport('Tracking: restart required');await released();await stop();await waitExit();report.checks.push('combined camera, motion and configuration fault');
 await p.evaluate(()=>{window.sendFrames=true;window.sendMotion=true;window.zoom=1;});await start();await waitPlace();await p.evaluate(()=>document.querySelector('#view').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await waitExit();await released();report.checks.push('graphics context loss');
 }else if(mode==='churn'){
 const cdp=engine==='chromium'?await p.context().newCDPSession(p):null;
 for(let i=0;i<100;i++){
  const cpu=[1,2,4][Math.floor(i/10)%3],framePeriod=[33,67,100][i%3],motionPeriod=[10,16,33][i%3];
  if(cdp)await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
  await p.evaluate(({framePeriod,motionPeriod})=>{window.framePeriod=framePeriod;window.motionPeriod=motionPeriod;},{framePeriod,motionPeriod});
  const t=performance.now();await start();await waitPlace();const acquiredMs=performance.now()-t;await stop();await waitExit();const resources=await released();
  const row={cycle:i+1,cpu,framePeriod,motionPeriod,acquiredMs,...resources};
  if(cdp&&i%10===9){await cdp.send('HeapProfiler.collectGarbage');row.heap=await cdp.send('Runtime.getHeapUsage');}
  report.cycles.push(row);if(i%10===9)console.log('churn',JSON.stringify(row));
 }
 report.checks.push('100 actual camera and worker sessions');
 }else throw Error('Unknown mode');
 report.resources=await released();
 assert.deepEqual(report.errors,[]);assert.equal(report.external,0);report.passed=true;
}catch(e){report.passed=false;report.failure=String(e);const pages=browser?.contexts().flatMap(c=>c.pages())??[];if(pages[0])try{report.lastReport=await pages[0].locator('#report').textContent({timeout:1000});report.instruction=await pages[0].locator('#instruction').textContent({timeout:1000});report.availability=await pages[0].locator('#availability').textContent({timeout:1000});}catch{}}
finally{await browser?.close();server.close();await writeFile(output,JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)process.exitCode=1;}
