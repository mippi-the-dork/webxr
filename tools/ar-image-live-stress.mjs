// Live browser camera fixture with independently projected stationary poses.
// Uses production ImageProvider, freshness/pose filter and actual video frames.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 const report=await p.evaluate(async()=>{
  const T=await import('/ice-cream-park/vendor/three.module.js'),{ImageProvider}=await import('/shared/ar/image.mjs'),{ManagedProvider}=await import('/shared/ar/lifecycle.mjs');
  const w=640,h=480;let phase='clean',seed=741394,track,drawTimer=0,tick=0,startPhase=performance.now();
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const image=new Image();image.src='/ar-lab/target.png';await image.decode();
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(w,h,false);r.setClearColor(0x9b9b9b);
  const texture=new T.Texture(image);texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true;
  const scene=new T.Scene(),plane=new T.Mesh(new T.PlaneGeometry(.15,.1),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));plane.rotation.x=-Math.PI/2;scene.add(plane);
  const c=new T.PerspectiveCamera(45,w/h,.01,100),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});
  c.position.set(.035,.27,-.025);c.up.set(0,0,-1);c.lookAt(0,0,0);c.updateMatrixWorld(true);const truth=c.matrixWorld.clone();
  const referenceP=new T.Vector3().setFromMatrixPosition(truth),referenceQ=new T.Quaternion().setFromRotationMatrix(truth);let latestDrawTruth=truth.clone();
  function draw(){
   const t=(performance.now()-startPhase)/1000;
   c.position.set(.035,.27,-.025);c.up.set(0,0,-1);
   if(phase==='motion')c.position.set(.09*Math.sin(t*7),.27+.04*Math.sin(t*5),.06*Math.cos(t*7));
   c.lookAt(phase==='offscreen'?.5:0,0,0);c.updateMatrixWorld(true);latestDrawTruth.copy(c.matrixWorld);
   plane.visible=phase!=='blackout';r.render(scene,c);
   ctx.filter=phase==='blur'?'blur(3px)':phase==='dim'?'brightness(35%)':'none';ctx.drawImage(r.domElement,0,0);ctx.filter='none';
   if(phase==='noise'){const im=ctx.getImageData(0,0,w,h),d=im.data;for(let i=0;i<d.length;i+=4){const n=(rand()-.5)*90;d[i]+=n;d[i+1]+=n;d[i+2]+=n;}ctx.putImageData(im,0,0);}
   ctx.fillStyle=tick++%2?'#777':'#888';ctx.fillRect(0,0,2,2);track?.requestFrame();
  }
  Object.defineProperty(Object.getPrototypeOf(navigator.mediaDevices),'getUserMedia',{configurable:true,writable:true,value:async()=>{
   const s=canvas.captureStream(0);track=s.getVideoTracks()[0];const stop=track.stop.bind(track);track.stop=()=>{clearInterval(drawTimer);stop();};draw();drawTimer=setInterval(draw,67);return s;
  }});
  const stage=document.createElement('div');document.body.append(stage);
  const raw=new ImageProvider({THREE:T,container:stage,targetUrl:'/ar-lab/target.mind',widthMeters:.15}),managed=new ManagedProvider(raw);
  const sleep=ms=>new Promise(r=>setTimeout(r,ms)),results=[];
  try{
   await managed.start();let acquired=false;for(let i=0;i<300;i++){if(managed.sample().tracking==='tracking'){acquired=true;break;}await sleep(50);}if(!acquired)throw Error('Initial tracking not acquired');
   for(const [kind,duration] of [['clean',6000],['dim',4000],['noise',4000],['blur',4000],['motion',4000],['blackout',2000],['recovery',5000],['offscreen',2000],['recovery2',5000]]){
    phase=kind;startPhase=performance.now();const data={kind,durationMs:duration,samples:0,tracked:0,afterOneSecond:0,afterOneSecondTracked:0,firstLossMs:null,firstTrackingMs:null,positionSquared:0,rotationSquared:0,maxPositionM:0,maxRotationDeg:0,maxStepM:0,truthSamples:0,comparison:kind==='motion'?'latest drawn pose (filter and delivery lag included)':'stationary truth'};let previous=null;
    while(performance.now()-startPhase<duration){
     const s=managed.sample(),elapsed=performance.now()-startPhase,ok=s.tracking==='tracking';data.samples++;if(elapsed>1000){data.afterOneSecond++;if(ok)data.afterOneSecondTracked++;}
     if(ok){data.tracked++;data.firstTrackingMs??=elapsed;
      if(['clean','dim','noise','blur','motion','recovery','recovery2'].includes(kind)&&elapsed>1000){
       const m=new T.Matrix4().fromArray(s.cameraMatrix),p=new T.Vector3().setFromMatrixPosition(m),q=new T.Quaternion().setFromRotationMatrix(m),err=p.distanceTo(kind==='motion'?new T.Vector3().setFromMatrixPosition(latestDrawTruth):referenceP),angle=q.angleTo(kind==='motion'?new T.Quaternion().setFromRotationMatrix(latestDrawTruth):referenceQ)*180/Math.PI;
       data.truthSamples++;data.positionSquared+=err**2;data.rotationSquared+=angle**2;data.maxPositionM=Math.max(data.maxPositionM,err);data.maxRotationDeg=Math.max(data.maxRotationDeg,angle);if(previous)data.maxStepM=Math.max(data.maxStepM,p.distanceTo(previous));previous=p;
      }
     }else{data.firstLossMs??=elapsed;previous=null;if(s.placementMatrix||s.cameraMatrix)throw Error('Unavailable frame exposed a placement or camera matrix');}
     if(s.error)throw Error(s.error);await sleep(50);
    }
    data.positionRMSEM=data.truthSamples?Math.sqrt(data.positionSquared/data.truthSamples):null;data.rotationRMSEDeg=data.truthSamples?Math.sqrt(data.rotationSquared/data.truthSamples):null;delete data.positionSquared;delete data.rotationSquared;results.push(data);
   }
   const final=managed.sample();
   await managed.stop();return {results,processedFrames:final.processedFrames,recoveries:final.imageTracking?.recoveries,trackEnded:track.readyState==='ended',realmsRemaining:document.querySelectorAll('iframe,video.ar-camera').length,note:'Actual canvas-stream and production filtered pose. Stationary stages compare independent projection truth; rapid motion compares the latest drawn pose, including filter and video delivery lag. The first second is excluded. Repeated render polls are not independent camera frames. No physical optics or mobile performance claim.'};
  }finally{await managed.stop();clearInterval(drawTimer);r.dispose();}
 });
 console.log(JSON.stringify({...report,errors},null,2));
 assert.deepEqual(errors,[]);assert.ok(report.trackEnded);assert.equal(report.realmsRemaining,0);
 for(const kind of ['blackout','offscreen'])assert.equal(report.results.find(s=>s.kind===kind).afterOneSecondTracked,0,kind+' should block tracking');
 for(const kind of ['clean','recovery','recovery2']){const s=report.results.find(x=>x.kind===kind);assert.ok(s.afterOneSecondTracked>0,kind+' did not reacquire');}
}finally{await b.close();}
