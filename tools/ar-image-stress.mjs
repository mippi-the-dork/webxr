// Independent synthetic camera poses projected into an actual rendered image.
// Real pinned MindAR detector/worker/tracker; no injected pose or metric truth.
// Intrinsics are intentionally matched to isolate solver/coordinate errors.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium,webkit}=createRequire(import.meta.url)('playwright'),engine=process.env.AR_BROWSER??'chromium';
if(!['chromium','webkit'].includes(engine))throw Error('AR_BROWSER must be chromium or webkit');
const b=engine==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 const result=await p.evaluate(async()=>{
  const T=await import('/ice-cream-park/vendor/three.module.js'),{createMindARRealm,loadImageTarget,targetCameraMatrix,configureImageIntrinsics}=await import('/shared/ar/image.mjs'),{rigidMatrix}=await import('/shared/ar/math.mjs');
  let seed=813734;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const w=640,h=480,width=.15,height=.1,stats={},rows=[];
  const {iframe,Controller}=await createMindARRealm();let c,renderer;
  const task=async fn=>{let timer;try{return await Promise.race([fn(),new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Solver timeout')),10000))]);}finally{clearTimeout(timer);}};
  try{
   c=new Controller({inputWidth:w,inputHeight:h,maxTrack:1});
   const {dimensions}=c.addImageTargetsFromBuffer(await loadImageTarget('/ar-lab/target.mind')),im=new Image();im.src='/ar-lab/target.png';await im.decode();
   const canvas=iframe.contentDocument.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{willReadFrequently:true});
   renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(w,h,false);renderer.setPixelRatio(1);renderer.setClearColor(0x9b9b9b);
   const tex=new T.Texture(im);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
   const scene=new T.Scene(),plane=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));plane.rotation.x=-Math.PI/2;scene.add(plane);
   const camera=new T.PerspectiveCamera();const projection=Array.from(c.getProjectionMatrix());projection[10]=-(100+.01)/(100-.01);projection[14]=-2*100*.01/(100-.01);camera.projectionMatrix.fromArray(projection);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   const poses=Array.from({length:12},(_,i)=>({x:(random()-.5)*.12,y:.24+random()*.12,z:(random()-.5)*.1,roll:(random()-.5)*1.4}));poses[0]={x:0,y:.25,z:0,roll:0};
   const baseProjection=projection.slice();
   const conditions=['clean','dim','glare','shadow','noise','blur','occlusion25','occlusion50','offscreen','focal-minus','focal-plus','principal-offset','blank','clutter','mirrored'];
   function draw(pose,kind,index){
    camera.projectionMatrix.fromArray(baseProjection);
    const proj=camera.projectionMatrix.elements;
    if(kind==='focal-minus'||kind==='focal-plus'){const factor=kind==='focal-minus'?.85:1.15;proj[0]*=factor;proj[5]*=factor;}
    if(kind==='principal-offset'){proj[8]-=.12;proj[9]+=.10;}
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.position.set(pose.x,pose.y,pose.z);camera.up.set(0,0,-1);camera.lookAt(kind==='offscreen'?.13:0,0,0);camera.rotateZ(pose.roll);camera.updateMatrixWorld(true);
    plane.visible=kind!=='blank'&&kind!=='clutter';plane.scale.x=kind==='mirrored'?-1:1;renderer.render(scene,camera);
    ctx.filter=kind==='dim'?'brightness(35%)':kind==='blur'?'blur(3px)':'none';ctx.drawImage(renderer.domElement,0,0);ctx.filter='none';
    if(kind==='glare'){const grad=ctx.createRadialGradient(w*.52,h*.45,0,w*.52,h*.45,w*.23);grad.addColorStop(0,'rgba(255,255,255,.95)');grad.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);}
    if(kind==='shadow'){const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);}
    if(kind==='noise'){const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;for(let k=0;k<d.length;k+=4){const n=(random()-.5)*90;d[k]+=n;d[k+1]+=n;d[k+2]+=n;}ctx.putImageData(pixels,0,0);}
    if(kind.startsWith('occlusion')){
     // occlude from target's projected left edge; named fraction is screen-space
     // bounding box width, not exact physical area of the plane.
     const corners=[[-width/2,-height/2],[-width/2,height/2],[width/2,-height/2],[width/2,height/2]].map(([x,z])=>new T.Vector3(x,0,z).project(camera)),xs=corners.map(v=>(v.x+1)*w/2),ys=corners.map(v=>(1-v.y)*h/2),left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys);
     ctx.fillStyle='#777';ctx.fillRect(left,top,(right-left)*(kind==='occlusion25'?.25:.5),bottom-top);
    }
    if(kind==='clutter'){for(let i=0;i<100;i++){ctx.fillStyle=i%2?'#444':'#ddd';ctx.fillRect(random()*w,random()*h,12+random()*65,8+random()*55);}}
    return camera.matrixWorld.clone();
   }
   draw(poses[0],'clean',0);c.dummyRun(canvas);
   for(const kind of conditions){
    const negative=['blank','clutter','mirrored'].includes(kind),s=stats[kind]={attempts:0,detected:0,valid:0,within5cm10deg:0,falsePoses:0,maxPositionM:0,maxRotationDeg:0};
    for(const [i,pose] of poses.entries()){
     const truth=draw(pose,kind,i),input=c.inputLoader.loadInput(canvas),begin=performance.now();let matrix=null;
     try{const det=await task(()=>c._detectAndMatch(input,[0]));s.attempts++;if(det.targetIndex===0){s.detected++;const trans=await task(()=>c._trackAndUpdate(input,det.modelViewTransform,0));if(trans)matrix=targetCameraMatrix(T,c.getWorldMatrix(trans,0),...dimensions[0],width);}}
     finally{input.dispose();}
     if(!rigidMatrix(matrix)){rows.push({kind,i,valid:false,ms:performance.now()-begin});continue;}
     s.valid++;if(negative)s.falsePoses++;
     const m=new T.Matrix4().fromArray(matrix),err=new T.Vector3().setFromMatrixPosition(m).distanceTo(new T.Vector3().setFromMatrixPosition(truth)),angle=new T.Quaternion().setFromRotationMatrix(m).angleTo(new T.Quaternion().setFromRotationMatrix(truth))*180/Math.PI;
     s.maxPositionM=Math.max(s.maxPositionM,err);s.maxRotationDeg=Math.max(s.maxRotationDeg,angle);if(err<=.05&&angle<=10)s.within5cm10deg++;
     rows.push({kind,i,valid:true,positionM:err,rotationDeg:angle,ms:performance.now()-begin});
    }
   }
   // Continuous pose changes, including a rapid sweep, using prior tracked pose.
   for(const speed of ['slow','fast']){
    let transform=null;const s=stats['motion-'+speed]={attempts:0,valid:0,within5cm10deg:0,maxPositionM:0,maxRotationDeg:0};
    for(let i=0;i<24;i++){
     const a=i*(speed==='slow'?.12:1.2),truth=draw({x:.08*Math.sin(a),y:.26+.02*Math.sin(a),z:.055*Math.cos(a),roll:.45*Math.sin(a)},'clean',i),input=c.inputLoader.loadInput(canvas),begin=performance.now();
     try{if(!transform){const d=await task(()=>c._detectAndMatch(input,[0]));if(d.targetIndex===0)transform=d.modelViewTransform;}
      if(transform)transform=await task(()=>c._trackAndUpdate(input,transform,0));const matrix=transform&&targetCameraMatrix(T,c.getWorldMatrix(transform,0),...dimensions[0],width);s.attempts++;
      if(!rigidMatrix(matrix)){transform=null;rows.push({kind:'motion-'+speed,i,valid:false,ms:performance.now()-begin});continue;}
      const m=new T.Matrix4().fromArray(matrix),err=new T.Vector3().setFromMatrixPosition(m).distanceTo(new T.Vector3().setFromMatrixPosition(truth)),angle=new T.Quaternion().setFromRotationMatrix(m).angleTo(new T.Quaternion().setFromRotationMatrix(truth))*180/Math.PI;
      s.valid++;if(err<=.05&&angle<=10)s.within5cm10deg++;s.maxPositionM=Math.max(s.maxPositionM,err);s.maxRotationDeg=Math.max(s.maxRotationDeg,angle);rows.push({kind:'motion-'+speed,i,valid:true,positionM:err,rotationDeg:angle,ms:performance.now()-begin,pose:m.toArray(),truth:truth.toArray()});
     }finally{input.dispose();}
    }
   }
   // Repeat the exact perturbed projection cases with the true intrinsics
   // sent to both the actual GPU tracker and matching worker before setup.
   for(const kind of ['focal-minus','focal-plus','principal-offset']){
    c.dispose();c.worker.terminate();
    c=new Controller({inputWidth:w,inputHeight:h,maxTrack:1});
    const p=baseProjection.slice();
    if(kind==='focal-minus'||kind==='focal-plus'){const f=kind==='focal-minus'?.85:1.15;p[0]*=f;p[5]*=f;}
    if(kind==='principal-offset'){p[8]-=.12;p[9]+=.10;}
    const intrinsics={fx:p[0]*w/2,fy:p[5]*h/2,cx:(1-p[8])*w/2,cy:(1+p[9])*h/2};
    configureImageIntrinsics(c,intrinsics,w,h);
    c.addImageTargetsFromBuffer(await loadImageTarget('/ar-lab/target.mind'));
    draw(poses[0],kind,0);c.dummyRun(canvas);
    const name='calibrated-'+kind,s=stats[name]={attempts:0,detected:0,valid:0,within5cm10deg:0,maxPositionM:0,maxRotationDeg:0,intrinsics};
    for(const [i,pose] of poses.entries()){
     const truth=draw(pose,kind,i),input=c.inputLoader.loadInput(canvas),begin=performance.now();let matrix=null;
     try{const det=await task(()=>c._detectAndMatch(input,[0]));s.attempts++;if(det.targetIndex===0){s.detected++;const trans=await task(()=>c._trackAndUpdate(input,det.modelViewTransform,0));if(trans)matrix=targetCameraMatrix(T,c.getWorldMatrix(trans,0),...dimensions[0],width);}}finally{input.dispose();}
     if(!rigidMatrix(matrix)){rows.push({kind:name,i,valid:false,ms:performance.now()-begin});continue;}
     const m=new T.Matrix4().fromArray(matrix),err=new T.Vector3().setFromMatrixPosition(m).distanceTo(new T.Vector3().setFromMatrixPosition(truth)),angle=new T.Quaternion().setFromRotationMatrix(m).angleTo(new T.Quaternion().setFromRotationMatrix(truth))*180/Math.PI;
     s.valid++;if(err<=.05&&angle<=10)s.within5cm10deg++;s.maxPositionM=Math.max(s.maxPositionM,err);s.maxRotationDeg=Math.max(s.maxRotationDeg,angle);rows.push({kind:name,i,valid:true,positionM:err,rotationDeg:angle,ms:performance.now()-begin});
    }
   }
   return {seed:813734,resolution:[w,h],targetMeters:[width,height],stats,rows,projection,limitations:'Synthetic pinhole projection (matched except named focal/principal-point perturbations), real MindAR worker and renderer. Per-frame raw pose, not filtered game output; no physical optics, actual camera motion timing or mobile performance claims.'};
  }finally{try{c?.dispose();}finally{c?.worker?.terminate();iframe.remove();renderer?.dispose();}}
 });
 console.log(JSON.stringify({...result,engine,errors},null,2));
 assert.deepEqual(errors,[]);assert.equal(result.stats.blank.falsePoses+result.stats.clutter.falsePoses+result.stats.mirrored.falsePoses,0);assert.ok(result.stats.clean.valid>=8,'Clean recognition regression');
 assert.ok(result.stats['calibrated-focal-minus'].within5cm10deg>=8,'Calibrated recognition regression');
}finally{await b.close();}
