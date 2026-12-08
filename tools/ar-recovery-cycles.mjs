// Real browser, real providers, generated canvas camera. Repeated obstruction,
// delivery freeze and stale metadata. No physical camera or ground truth.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const cycles=Number(process.env.AR_RECOVERY_CYCLES??100),mode=process.env.AR_SOAK_PROVIDER??'marker';
if(!Number.isInteger(cycles)||cycles<1||cycles>1000||!['marker','mindar'].includes(mode))throw Error('Invalid recovery settings');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 const result=await p.evaluate(async({cycles,mode,grid})=>{
  const T=await import('/ice-cream-park/vendor/three.module.js'),{ImageProvider}=await import('/shared/ar/image.mjs'),{SurfaceProvider}=await import('/shared/ar/surface.mjs'),{ManagedProvider}=await import('/shared/ar/lifecycle.mjs');
  let fault='none',track,timer,imuTimer,tick=0;
  const im=new Image();im.src='/ar-lab/target.png';await im.decode();
  const proto=HTMLVideoElement.prototype,original=proto.requestVideoFrameCallback;
  if(!original)throw Error('This stress test requires video frame callbacks.');
  proto.requestVideoFrameCallback=function(cb){return original.call(this,(now,m)=>cb(now,fault==='delay'?{...m,captureTime:now-1000}:m));};
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const canvas=document.createElement('canvas');canvas.width=640;canvas.height=480;const ctx=canvas.getContext('2d'),stream=canvas.captureStream(0);track=stream.getVideoTracks()[0];
   const draw=()=>{if(fault==='freeze')return;ctx.fillStyle='#ddd';ctx.fillRect(0,0,640,480);
    if(fault!=='blank'){if(mode==='mindar')ctx.drawImage(im,0,27,640,426);else{ctx.fillStyle='white';ctx.fillRect(205,125,230,230);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(229+i*26,149+j*26,26,26);}}
    ctx.fillStyle=tick++%2?'#aaa':'#bbb';ctx.fillRect(0,0,2,2);track.requestFrame();};
   draw();timer=setInterval(draw,67);const stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();};return stream;
  }});
  imuTimer=setInterval(()=>{const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
  const stage=document.createElement('div');document.body.append(stage);
  const raw=mode==='mindar'?new ImageProvider({THREE:T,container:stage,targetUrl:'/ar-lab/target.mind',widthMeters:.15}):new SurfaceProvider({THREE:T,container:stage,markerWidthMeters:.15});
  const provider=new ManagedProvider(raw),sleep=ms=>new Promise(r=>setTimeout(r,ms)),records=[];
  const wait=async(want,limit=10000)=>{const start=performance.now();while(performance.now()-start<limit){const s=provider.sample();if(s.error||s.tracking==='restart required')throw Error(s.error||'Unexpected restart');const ok=s.tracking==='tracking';if(!ok&&(s.cameraMatrix||s.placementMatrix))throw Error('Lost state exposed a matrix');if(ok===want)return {ms:performance.now()-start,s};await sleep(20);}throw Error('Timeout waiting for tracking='+want+' fault='+fault);};
  try{
   await provider.start();await wait(true,30000);
   for(let i=0;i<cycles;i++){
    fault=['blank','freeze','delay'][i%3];const kind=fault,before=provider.sample(),loss=await wait(false);
    // Keep delivering faulty input after loss. No transient usable pose allowed.
    const hold=performance.now();let held=0;while(performance.now()-hold<300){const s=provider.sample();if(s.tracking==='tracking'||s.cameraMatrix||s.placementMatrix)throw Error('Tracking became usable while fault persisted: '+kind);held++;await sleep(25);}
    fault='none';const recovery=await wait(true);
    const revision=s=>s.recoveryRevision??s.marker?.recoveries??0;
    if(revision(recovery.s)<=revision(before))throw Error('Recovery revision did not advance: '+kind);
    records.push({kind,lossMs:loss.ms,recoveryMs:recovery.ms,heldPolls:held,revision:revision(recovery.s)});
   }
   const final=provider.sample();await provider.stop();
   return {mode,cycles,records,processedFrames:final.processedFrames,staleDeliveries:final.cameraFreshness?.staleDeliveries,clockRejected:final.cameraFreshness?.clockRejected,trackEnded:track.readyState==='ended',ownedElements:document.querySelectorAll('iframe,video.ar-camera').length};
  }finally{await provider.stop();clearInterval(timer);clearInterval(imuTimer);proto.requestVideoFrameCallback=original;}
 },{cycles,mode,grid:MARKER_GRID});
 assert.deepEqual(errors,[]);assert.equal(result.cycles,result.records.length);assert.ok(result.trackEnded);assert.equal(result.ownedElements,0);
 console.log(JSON.stringify({...result,errors,note:'Generated camera inputs and real pinned engine; per-cycle timings are desktop host observations, not physical device performance.'},null,2));
}finally{await b.close();}
