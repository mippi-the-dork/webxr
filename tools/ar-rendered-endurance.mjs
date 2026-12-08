// Real elapsed browser/GPU lab soak. Synthetic stationary printed target, not
// a physical camera. Incremental checkpoints survive a stopped run.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const {chromium}=createRequire(import.meta.url)('playwright'),duration=Number(process.env.AR_DURATION_SECONDS??60),checkpoint=process.env.AR_CHECKPOINT_FILE,mode=process.env.AR_SOAK_PROVIDER??'marker';
if(!['marker','mindar'].includes(mode))throw Error('AR_SOAK_PROVIDER must be marker or mindar');
if(!Number.isFinite(duration)||duration<1||duration>7200)throw Error('AR_DURATION_SECONDS must be 1–7200');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
const result={provider:mode,requestedSeconds:duration,elapsedSeconds:0,completed:false,samples:[],note:'Actual rendered lab on desktop software WebGL with generated stationary target. Heap is JS heap only, no mobile thermals, sensor accuracy, battery or total GPU memory.'};
function save(){if(checkpoint){writeFileSync(checkpoint+'.tmp',JSON.stringify(result,null,2));renameSync(checkpoint+'.tmp',checkpoint);}}
try{
 const p=await b.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(({grid,mode})=>{
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});window.tracks=[];
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const im=new Image();if(mode==='mindar'){im.src='/ar-lab/target.png';await im.decode();}const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d'),s=c.captureStream(0),t=s.getVideoTracks()[0];tracks.push(t);
   let n=0;const draw=()=>{ctx.fillStyle='#ddd';ctx.fillRect(0,0,640,480);if(mode==='mindar'){ctx.drawImage(im,0,27,640,426);}else{ctx.fillStyle='white';ctx.fillRect(205,125,230,230);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(229+i*26,149+j*26,26,26);}ctx.fillStyle=n++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);t.requestFrame();};draw();const timer=setInterval(draw,67),stop=t.stop.bind(t);t.stop=()=>{clearInterval(timer);stop();};return s;
  }});
  setInterval(()=>{const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },{grid:MARKER_GRID,mode});
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/');const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
 const memory=async()=>({heap:await cdp.send('Runtime.getHeapUsage'),dom:await cdp.send('Memory.getDOMCounters')});
 result.before=await memory();
 await p.locator('input[value='+mode+']').check();await p.locator('#start').click();await p.locator('#place').waitFor({state:'visible'});await p.waitForFunction(()=>!document.getElementById('place').disabled,{},{timeout:25000});await p.locator('#place').click();
 const begin=performance.now();let elapsed=0;
 while(elapsed<duration){
  await p.waitForTimeout(Math.min(30000,Math.max(1,(duration-elapsed)*1000)));
  elapsed=(performance.now()-begin)/1000;const pending=p.waitForEvent('download');await p.locator('#download').click();const json=JSON.parse(readFileSync(await (await pending).path(),'utf8'));
  result.elapsedSeconds=elapsed;result.samples.push({elapsedSeconds:elapsed,diagnostic:json,...await memory()});result.errors=[...errors];save();
  assert.equal(json.provider,mode);assert.ok(json.frames>0);assert.equal(json.errors.length,0);assert.ok(json.events.length<=100);assert.deepEqual(errors,[]);
 }
 await p.locator('#stop').click();assert.ok(await p.evaluate(()=>tracks.every(t=>t.readyState==='ended')));assert.equal(await p.locator('iframe,video.ar-camera').count(),0);await cdp.send('HeapProfiler.collectGarbage');result.after=await memory();result.completed=true;result.tracksReleased=true;save();console.log(JSON.stringify(result,null,2));
}finally{await b.close();}
