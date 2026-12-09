// Isolated local HTTP worker replay. No camera or browser motion permission.
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
const [build,manifest,calibration,output]=process.argv.slice(2);
const root=resolve(build),recording=JSON.parse(await readFile(manifest,'utf8')),cal=JSON.parse(await readFile(calibration,'utf8'));
const dir=resolve(root,'worker');await mkdir(dir,{recursive:true});
for(const name of ['ar-visloc-adapter.mjs','ar-visloc-browser-worker.mjs'])await copyFile(new URL(name,import.meta.url),resolve(dir,name));
const frames=await Promise.all(recording.frames.map(f=>readFile(resolve(dirname(manifest),f.file))));
const server=createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><canvas width="320" height="240"></canvas>');return;}
 if(path==='/input'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({recording,calibration:cal}));return;}
 if(/^\/frame\/\d+$/.test(path)){const f=frames[Number(path.split('/').pop())];if(!f)throw Error('Missing frame');res.end(f);return;}
 const file=resolve(root,'.'+path);if(!file.startsWith(root+'/'))throw Error('Outside root');
 res.setHeader('Content-Type',extname(file)==='.wasm'?'application/wasm':'text/javascript');res.end(await readFile(file));
 }catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
const reports={};let failed=false;
try{for(const [name,engine] of [['chromium',chromium],['webkit',webkit]]){
 let browser;try{
 browser=await engine.launch({headless:true});const page=await browser.newPage();let external=0;await page.route('**/*',route=>{if(!route.request().url().startsWith(url+'/')){external++;return route.abort();}return route.continue();});
 await page.goto(url);
 const result=await page.evaluate(async()=>{
  const input=await (await fetch('/input')).json(),frames=await Promise.all(input.recording.frames.map((_,i)=>fetch('/frame/'+i).then(r=>r.arrayBuffer())));
  // Strip truth from worker input. Independent truth is not required for execution.
  for(const f of input.recording.frames)delete f.truth;
  let ticks=0,last=performance.now(),maxGap=0,running=true;const ctx=document.querySelector('canvas').getContext('2d');
  function animate(t){maxGap=Math.max(maxGap,t-last);last=t;ticks++;ctx.clearRect(0,0,320,240);ctx.fillRect(ticks%300,10,20,20);if(running)requestAnimationFrame(animate);}
  requestAnimationFrame(animate);const worker=new Worker('/worker/ar-visloc-browser-worker.mjs',{type:'module'});
  try{const start=performance.now();const message=await new Promise((res,rej)=>{const timeout=setTimeout(()=>rej(Error('Worker timeout')),120000);worker.onmessage=e=>{clearTimeout(timeout);res(e.data);};worker.onerror=e=>{clearTimeout(timeout);rej(Error(e.message));};worker.postMessage({...input,frames},frames);});
  if(message.error)throw Error(message.error);const {rows,processed,fatal}=message.result;const elapsed=performance.now()-start;
  const times=rows.map(r=>r.ms).filter(Number.isFinite).sort((a,b)=>a-b);
  return {processed,expected:input.recording.frames.length,fatal,metricFrames:rows.filter(r=>r.confidence===3).length,p95ProcessingMs:times[Math.floor(.95*(times.length-1))],elapsedMs:elapsed,animationFrames:ticks,maxAnimationGapMs:maxGap,crossOriginIsolated};
  }finally{running=false;worker.terminate();}
 });
 reports[name]={...result,external};if(result.fatal||result.processed!==result.expected||!result.metricFrames||!result.animationFrames||external||result.crossOriginIsolated)failed=true;
 }catch(e){reports[name]={error:String(e)};failed=true;}finally{await browser?.close();}
}}finally{server.close();}
await writeFile(output,JSON.stringify(reports,null,2));if(failed)process.exitCode=1;
