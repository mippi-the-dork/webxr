// Real provider startup, tracking, teardown and garbage collection on a
// persistent browser page. Generated camera inputs, not device benchmarks.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {writeFileSync,renameSync} from 'node:fs';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const cycles=Number(process.env.AR_CYCLES??24),checkpoint=process.env.AR_CHECKPOINT_FILE;
if(!Number.isInteger(cycles)||cycles<1||cycles>200)throw Error('AR_CYCLES must be 1–200');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
const report={requested:cycles,completed:false,cycles:[],errors:[],note:'Actual local image and marker engines under generated camera feeds and CPU throttle. JS heap and DOM only; no total GPU/OS memory, physical tracking or mobile performance claim.'};
function save(){if(checkpoint){writeFileSync(checkpoint+'.tmp',JSON.stringify(report,null,2));renameSync(checkpoint+'.tmp',checkpoint);}}
try{
 const p=await b.newPage({viewport:{width:390,height:844}}),workers=new Set();
 p.on('pageerror',e=>report.errors.push(e.message));p.on('worker',w=>{workers.add(w);w.on('close',()=>workers.delete(w));});
 await p.addInitScript(grid=>{
  window.activeTracks=new Set();window.fixtureSize=[640,480];window.fixtureMode='marker';window.deny=false;
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   if(window.deny)throw new DOMException('Fixture denied','NotAllowedError');
   const [w,h]=fixtureSize,c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),s=c.captureStream(0),track=s.getVideoTracks()[0];activeTracks.add(track);
   const im=new Image();if(fixtureMode==='image'){im.src='/ar-lab/target.png';await im.decode();}
   let tick=0;const draw=()=>{ctx.fillStyle='#ddd';ctx.fillRect(0,0,w,h);if(fixtureMode==='image'){const scale=Math.min(w/720,h/480);ctx.drawImage(im,(w-720*scale)/2,(h-480*scale)/2,720*scale,480*scale);}else{const cell=Math.floor(Math.min(w,h)/18),x=Math.floor(w/2-3.5*cell),y=Math.floor(h/2-3.5*cell);ctx.fillStyle='white';ctx.fillRect(x-cell,y-cell,9*cell,9*cell);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(x+i*cell,y+j*cell,cell,cell);}ctx.fillStyle=tick++%2?'#222':'#333';ctx.fillRect(0,0,2,2);track.requestFrame();};
   draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();activeTracks.delete(track);};return s;
  }});
  setInterval(()=>{const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
 },MARKER_GRID);
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 await p.evaluate(async()=>{const T=await import('/ice-cream-park/vendor/three.module.js'),{ImageProvider}=await import('/shared/ar/image.mjs'),{SurfaceProvider}=await import('/shared/ar/surface.mjs'),{ManagedProvider}=await import('/shared/ar/lifecycle.mjs');const stage=document.createElement('div');document.body.append(stage);
  window.begin=async(mode,size,denied=false)=>{fixtureMode=mode;fixtureSize=size;deny=denied;window.provider=new ManagedProvider(mode==='image'?new ImageProvider({THREE:T,container:stage,targetUrl:'/ar-lab/target.mind',widthMeters:.15}):new SurfaceProvider({THREE:T,container:stage,markerWidthMeters:.15}));await provider.start();};
  window.stop=async()=>{await provider?.stop();window.provider=null;};window.sample=()=>provider?.sample();
 });
 const cdp=await p.context().newCDPSession(p);
 const memory=async()=>{await cdp.send('HeapProfiler.collectGarbage');return {heap:await cdp.send('Runtime.getHeapUsage'),dom:await cdp.send('Memory.getDOMCounters'),workers:workers.size};};
 report.before=await memory();const initial=performance.now();
 for(let i=0;i<cycles;i++){
  const mode=i%2?'marker':'image',size=[[640,480],[320,240],[1280,720]][Math.floor(i/2)%3],cpu=[1,2,4][Math.floor(i/6)%3],denied=i%12===11;
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});const start=performance.now();
  let tracked=false,stats=null;
  if(denied)await assert.rejects(p.evaluate(({mode,size})=>window.begin(mode,size,true),{mode,size}),/denied/i);
  else{
   await p.evaluate(({mode,size})=>window.begin(mode,size),{mode,size});
   await p.waitForFunction(()=>sample()?.tracking==='tracking',{}, {timeout:45000});tracked=true;
   stats=await p.evaluate(()=>{const s=sample();return {processed:s.processedFrames,image:s.imageTracking,marker:s.marker?.processing??null};});
  }
  const acquireMs=performance.now()-start;await p.evaluate(()=>window.stop());await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  await p.waitForFunction(()=>!document.querySelector('video.ar-camera,iframe')&&activeTracks.size===0);
  for(let j=0;j<20&&workers.size;j++)await p.waitForTimeout(100);
  const m=await memory();assert.equal(m.workers,0);assert.deepEqual(report.errors,[]);
  report.cycles.push({i,mode,size,cpu,denied,tracked,acquireMs,stats,...m});report.elapsedSeconds=(performance.now()-initial)/1000;save();
 }
 report.completed=true;save();console.log(JSON.stringify(report,null,2));
}finally{await b.close();}
