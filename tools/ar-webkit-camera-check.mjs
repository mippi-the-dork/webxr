// Isolate repeated synthetic canvas capture from the tracking engine.
import {createRequire} from 'node:module';
const {webkit}=createRequire(import.meta.url)('playwright');
const browser=await webkit.launch({headless:true});
try{
 const p=await browser.newPage();await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 console.log(JSON.stringify(await p.evaluate(async()=>{
  const results=[];
  for(let i=0;i<5;i++){
   const c=document.createElement('canvas');c.width=i%2?480:640;c.height=i%2?640:480;document.body.append(c);
   const ctx=c.getContext('2d'),stream=c.captureStream(15),track=stream.getVideoTracks()[0],v=document.createElement('video');v.autoplay=true;v.muted=true;v.playsInline=true;v.srcObject=stream;document.body.append(v);
   let tick=0;const draw=()=>{ctx.fillStyle=tick++%2?'#888':'#ccc';ctx.fillRect(0,0,c.width,c.height);};draw();const timer=setInterval(draw,67);
   const played=await Promise.race([v.play().then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),4000))]);
   results.push({iteration:i,played,readyState:v.readyState,dimensions:[v.videoWidth,v.videoHeight],trackState:track.readyState,muted:track.muted,draws:tick});
   clearInterval(timer);track.stop();v.pause();v.srcObject=null;v.remove();c.remove();await new Promise(r=>setTimeout(r,250));
  }return results;
 }),null,2));
}finally{await browser.close();}
