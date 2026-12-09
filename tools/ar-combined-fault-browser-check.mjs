// Optional real browser regression. Generated canvas camera, actual trackers
// and WEBGL_lose_context. Does not require a physical camera or sensor.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {MARKER_GRID} from '../shared/ar/marker.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 const report=await p.evaluate(async grid=>{
  const T=await import('/ice-cream-park/vendor/three.module.js'),{ImageProvider}=await import('/shared/ar/image.mjs'),{SurfaceProvider}=await import('/shared/ar/surface.mjs'),{ManagedProvider}=await import('/shared/ar/lifecycle.mjs'),{BrowserARView}=await import('/shared/ar/browser-view.mjs');
  const image=new Image();image.src='/ar-lab/target.png';await image.decode();let mode='marker',sendFrames=true,sendMotion=true,source,track;
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  Object.defineProperty(window,'DeviceMotionEvent',{configurable:true,value:class extends Event{}});
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   source=document.createElement('canvas');source.width=640;source.height=480;const ctx=source.getContext('2d'),stream=source.captureStream(0);track=stream.getVideoTracks()[0];let n=0;
   const draw=()=>{if(!sendFrames)return;const w=source.width,h=source.height;ctx.fillStyle='#ddd';ctx.fillRect(0,0,w,h);
    if(mode==='mindar'){const scale=Math.min(w/720,h/480);ctx.drawImage(image,(w-720*scale)/2,(h-480*scale)/2,720*scale,480*scale);}
    else{const size=Math.min(w,h)*.48,x=(w-size)/2,y=(h-size)/2,cell=size/9;ctx.fillStyle='white';ctx.fillRect(x,y,size,size);ctx.fillStyle='black';for(let j=0;j<7;j++)for(let i=0;i<7;i++)if(grid[j][i]==='1')ctx.fillRect(x+(i+1)*cell,y+(j+1)*cell,cell,cell);}
    ctx.fillStyle=n++%2?'#888':'#999';ctx.fillRect(0,0,2,2);track.requestFrame();};
   draw();const timer=setInterval(draw,67),stop=track.stop.bind(track);track.stop=()=>{clearInterval(timer);stop();};return stream;
  }});
  const imu=setInterval(()=>{if(!sendMotion)return;const e=new Event('devicemotion');Object.defineProperties(e,{accelerationIncludingGravity:{value:{x:0,y:9.81,z:0}},rotationRate:{value:{alpha:0,beta:0,gamma:0}}});window.dispatchEvent(e);},10);
  const stage=document.createElement('div');document.body.append(stage);const results=[];
  const noPose=s=>{if(s.cameraMatrix||s.placementMatrix||s.ray||s.tracking==='tracking')throw Error('Fault exposed usable tracking');};
  const wait=async(fn,limit=20000)=>{const t=performance.now();while(performance.now()-t<limit){if(fn())return;await sleep(30);}throw Error('Timed out waiting for state');};
  try{
   for(const kind of ['marker','mindar']){
    mode=kind;sendFrames=sendMotion=true;
    for(const scenario of ['resolution-change','combined-camera-motion-graphics']){
     const raw=mode==='marker'?new SurfaceProvider({THREE:T,container:stage,markerWidthMeters:.15}):new ImageProvider({THREE:T,container:stage,targetUrl:'/ar-lab/target.mind',widthMeters:.15}),p=new ManagedProvider(raw);
     const renderer=new T.WebGLRenderer();const canvas=renderer.domElement;canvas.style.cssText='width:390px;height:600px';stage.append(canvas);
     const view=new BrowserARView({THREE:T,provider:p,renderer,canvas});
     try{
      await p.start();await wait(()=>!!view.sample().ray,30000);
      if(scenario==='resolution-change'){
       source.width=480;source.height=640;await wait(()=>view.sample().tracking==='restart required');
       noPose(view.sample());await wait(()=>track.readyState==='ended');source.width=640;source.height=480;await sleep(200);noPose(view.sample());
       if(view.sample().tracking!=='restart required')throw Error('Configuration invalidation was not latched');
      }else{
       sendFrames=sendMotion=false;await wait(()=>view.sample().tracking!=='tracking');noPose(view.sample());
       const gl=renderer.getContext(),loss=gl.getExtension('WEBGL_lose_context');if(!loss)throw Error('WEBGL_lose_context unavailable');
       loss.loseContext();await wait(()=>view.sample().tracking==='restart required');noPose(view.sample());await wait(()=>track.readyState==='ended');
       loss.restoreContext();await wait(()=>!gl.isContextLost());sendFrames=sendMotion=true;noPose(view.sample());
      }
      await p.stop();if(track.readyState!=='ended'||document.querySelector('iframe,video.ar-camera'))throw Error('Camera/realm leak');
      results.push({provider:kind,scenario,blocked:true,tracksReleased:true,cleanup:true});
     }finally{await p.stop();renderer.dispose();canvas.remove();}
    }
   }
   return {results,note:'Actual browser camera stream and graphics faults, generated scene/IMU, no physical device claim.'};
  }finally{clearInterval(imu);stage.remove();}
 },MARKER_GRID);
 assert.equal(report.results.length,4);assert.deepEqual(errors,[]);console.log(JSON.stringify({...report,errors},null,2));
}finally{await b.close();}
