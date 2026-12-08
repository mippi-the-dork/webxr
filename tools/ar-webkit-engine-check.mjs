// Bypass the broken desktop WebKit MediaStream pipeline, not the tracker.
// The actual pinned controller processes pixels from a canvas and its worker.
import {createRequire} from 'node:module';
const {webkit}=createRequire(import.meta.url)('playwright');
const b=await webkit.launch({headless:true});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 const report=await p.evaluate(async()=>{
  const results={webgl2:!!document.createElement('canvas').getContext('webgl2'),wasm:typeof WebAssembly==='object',worker:typeof Worker==='function',videoFrame:typeof VideoFrame,trackGenerator:typeof MediaStreamTrackGenerator,videoTrackGenerator:typeof VideoTrackGenerator,videoCaptureStream:typeof document.createElement('video').captureStream,controller:false,successfulPoses:0};
  const {createMindARRealm,loadImageTarget,targetCameraMatrix}=await import('/shared/ar/image.mjs'),{validateImageTarget}=await import('/shared/ar/image-target.mjs'),T=await import('/ice-cream-park/vendor/three.module.js'),{rigidMatrix}=await import('/shared/ar/math.mjs');
  const timeout=new AbortController(),timer=setTimeout(()=>timeout.abort(),20000);let realm,c;
  const deadline=task=>Promise.race([task,new Promise((_,reject)=>timeout.signal.addEventListener('abort',()=>reject(Error('Direct input solver timeout')),{once:true}))]);
  try{
   const data=await loadImageTarget('/ar-lab/target.mind',timeout.signal);results.target=validateImageTarget(data);
   const {iframe,Controller}=await createMindARRealm(timeout.signal);realm=iframe;
   const im=new Image();im.src='/ar-lab/target.png';await im.decode();
   const canvas=realm.contentDocument.createElement('canvas');canvas.width=720;canvas.height=480;canvas.getContext('2d').drawImage(im,0,0);
   c=new Controller({inputWidth:720,inputHeight:480,maxTrack:1});const {dimensions}=c.addImageTargetsFromBuffer(data);c.dummyRun(canvas);results.controller=true;
   let transform=null;
   for(let i=0;i<5;i++){
    const input=c.inputLoader.loadInput(canvas);
    try{
     if(!transform){const match=await deadline(c._detectAndMatch(input,[0]));if(match.targetIndex===0)transform=match.modelViewTransform;}
     if(transform)transform=await deadline(c._trackAndUpdate(input,transform,0));
     if(transform&&rigidMatrix(targetCameraMatrix(T,c.getWorldMatrix(transform,0),...dimensions[0],.15)))results.successfulPoses++;
    }finally{input.dispose();}
   }
  }catch(e){results.error=e.message;}
  finally{clearTimeout(timer);try{c?.dispose();}catch{}c?.worker?.terminate();realm?.remove();}
  results.realmsRemaining=document.querySelectorAll('iframe').length;
  return results;
 });
 console.log(JSON.stringify({...report,errors,note:'Direct image canvas input, actual local WebKit engine, no browser camera or iOS hardware verification.'},null,2));
}finally{await b.close();}
