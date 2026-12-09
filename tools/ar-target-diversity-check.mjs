// Optional browser benchmark: actual compiler and image solver against original,
// generated targets. Feature spread is descriptive, not a recognition guarantee.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 const result=await page.evaluate(async()=>{
  const T=await import('/ice-cream-park/vendor/three.module.js'),{createMindARRealm,targetCameraMatrix}=await import('/shared/ar/image.mjs'),{validateImageTarget}=await import('/shared/ar/image-target.mjs'),{rigidMatrix}=await import('/shared/ar/math.mjs');
  let seed=73189;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const source=new Image();source.src='/ar-lab/target.png';await source.decode();
  const specs=[['reference',720,480],['unique-geometric',640,480],['repeating-pattern',640,480],['sparse-symbol',512,512],['low-contrast',480,640]];
  const images=specs.map(([name,w,h])=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle=name==='low-contrast'?'rgb(134,134,134)':'#ddd';x.fillRect(0,0,w,h);
   if(name==='reference')x.drawImage(source,0,0,w,h);
   else if(name==='sparse-symbol'){x.fillStyle='#222';x.fillRect(w*.35,h*.2,w*.3,h*.6);x.fillStyle='#eee';x.beginPath();x.arc(w/2,h*.42,w*.09,0,Math.PI*2);x.fill();}
   else if(name==='repeating-pattern'){for(let i=0;i<12;i++)for(let j=0;j<9;j++){x.fillStyle=(i+j)%2?'#222':'#eee';x.fillRect(i*w/12,j*h/9,w/12,h/9);}}
   else for(let j=0;j<130;j++){const v=name==='low-contrast'?125+Math.floor(random()*16):Math.floor(random()*230);x.fillStyle='rgb('+v+','+v+','+v+')';x.save();x.translate(random()*w,random()*h);x.rotate(random()*Math.PI);x.fillRect(-12,-10,12+random()*45,12+random()*45);x.restore();}
   return c;
  });
  const results=[],width=.15,fw=640,fh=480,poses=[{x:0,y:.25,z:0,roll:0},{x:.045,y:.26,z:-.035,roll:.2},{x:-.07,y:.32,z:.04,roll:-.4},{x:.02,y:.4,z:.02,roll:.5}];
  const run=async fn=>{let timer;try{return await Promise.race([fn(),new Promise((_,reject)=>timer=setTimeout(()=>reject(Error('Solver/compile timeout')),30000))]);}finally{clearTimeout(timer);}};
  for(const [index,[name,w,h]] of specs.entries()){
   const report={name,width:w,height:h,features:null,compileError:null,positive:[],negative:[]};let realm,controller,renderer,texture,geometry,material;
   try{
    realm=await createMindARRealm();const compiler=new realm.Compiler();let bytes;
    try{await run(()=>compiler.compileImageTargets([images[index]],()=>{}));bytes=compiler.exportData();report.features=validateImageTarget(bytes,{details:true}).details[0];}
    catch(e){report.compileError=String(e.message??e);results.push(report);continue;}
    controller=new realm.Controller({inputWidth:fw,inputHeight:fh,maxTrack:1});const {dimensions}=controller.addImageTargetsFromBuffer(bytes);
    renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(fw,fh,false);renderer.setClearColor(0x999999);
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(),canvas=realm.iframe.contentDocument.createElement('canvas');canvas.width=fw;canvas.height=fh;const ctx=canvas.getContext('2d');
    const projection=Array.from(controller.getProjectionMatrix());projection[10]=-(100+.01)/(100-.01);projection[14]=-2*100*.01/(100-.01);camera.projectionMatrix.fromArray(projection);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    texture=new T.CanvasTexture(images[index]);texture.colorSpace=T.SRGBColorSpace;material=new T.MeshBasicMaterial({map:texture,side:T.DoubleSide});geometry=new T.PlaneGeometry(width,width*h/w);
    const mesh=new T.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;scene.add(mesh);
    const draw=(image,pose)=>{texture.image=image;texture.needsUpdate=true;mesh.scale.y=(image.height/image.width)/(h/w);camera.position.set(pose.x,pose.y,pose.z);camera.up.set(0,0,-1);camera.lookAt(0,0,0);camera.rotateZ(pose.roll);camera.updateMatrixWorld(true);renderer.render(scene,camera);ctx.drawImage(renderer.domElement,0,0);return camera.matrixWorld.clone();};
    draw(images[index],poses[0]);controller.dummyRun(canvas);
    const solve=async()=>{const input=controller.inputLoader.loadInput(canvas);try{const d=await run(()=>controller._detectAndMatch(input,[0]));if(d.targetIndex!==0)return null;const trans=await run(()=>controller._trackAndUpdate(input,d.modelViewTransform,0));return trans?targetCameraMatrix(T,controller.getWorldMatrix(trans,0),...dimensions[0],width):null;}finally{input.dispose();}};
    for(const pose of poses){const truth=draw(images[index],pose),matrix=await solve();if(!rigidMatrix(matrix)){report.positive.push({valid:false});continue;}const m=new T.Matrix4().fromArray(matrix);report.positive.push({valid:true,positionM:new T.Vector3().setFromMatrixPosition(m).distanceTo(new T.Vector3().setFromMatrixPosition(truth)),rotationDeg:new T.Quaternion().setFromRotationMatrix(m).angleTo(new T.Quaternion().setFromRotationMatrix(truth))*180/Math.PI});}
    for(const [other,img] of images.entries()){if(other===index)continue;draw(img,poses[0]);report.negative.push({name:specs[other][0],accepted:rigidMatrix(await solve())});}
    results.push(report);
   }finally{try{controller?.dispose();}finally{controller?.worker?.terminate();realm?.iframe.remove();geometry?.dispose();material?.dispose();texture?.dispose();renderer?.dispose();}}
  }
  return {results,note:'Synthetic pinhole targets and raw poses; no physical prints, phone camera or user experience qualification. Compile errors and cross-target false positives are recorded rather than hidden.'};
 });
 console.log(JSON.stringify({...result,errors},null,2));assert.deepEqual(errors,[]);assert.equal(result.results.length,5);
}finally{await browser.close();}
