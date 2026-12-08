// Exercise output from the actual pinned compiler across different source
// aspect ratios and detail levels; not a claim about physical recognition.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({headless:true,executablePath:process.env.AR_BROWSER_EXECUTABLE||undefined,args:['--no-sandbox','--no-zygote','--single-process','--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto((process.env.AR_BASE||'http://127.0.0.1:8773')+'/ar-lab/calibration.html');
 const report=await p.evaluate(async()=>{
  const {createMindARRealm}=await import('/shared/ar/image.mjs'),{validateImageTarget}=await import('/shared/ar/image-target.mjs');
  const im=new Image();im.src='/ar-lab/target.png';await im.decode();
  const shapes=[[320,240],[1024,280],[280,1024],[512,512]],images=shapes.map(([w,h],j)=>{
   const c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d');cx.fillStyle='#eee';cx.fillRect(0,0,w,h);
   const scale=Math.min(w/720,h/480);cx.drawImage(im,(w-720*scale)/2,(h-480*scale)/2,720*scale,480*scale);
   return c;
  });
  const {iframe,Compiler}=await createMindARRealm();
  try{const c=new Compiler();await c.compileImageTargets(images,()=>{});const bytes=c.exportData();return {shapes,bytes:bytes.byteLength,...validateImageTarget(bytes)};}finally{iframe.remove();}
 });
 assert.equal(report.targets,4);assert.deepEqual(errors,[]);console.log(JSON.stringify({...report,errors,note:'Actual compiler multi-target output with wide, tall, square and small synthetic image sources.'},null,2));
}finally{await b.close();}
