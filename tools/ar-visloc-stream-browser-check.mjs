// Isolated local HTTP worker replay. No camera or browser motion permission.
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
const [build,manifest,calibration,output]=process.argv.slice(2);
const root=resolve(build),recording=JSON.parse(await readFile(manifest,'utf8')),cal=JSON.parse(await readFile(calibration,'utf8'));
const dir=resolve(root,'worker');await mkdir(dir,{recursive:true});
for(const name of ['ar-visloc-adapter.mjs','ar-visloc-stream-worker.mjs','ar-visloc-worker-session.mjs','ar-visloc-stream-input.mjs'])await copyFile(new URL(name,import.meta.url),resolve(dir,name));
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
  const {makeRig}=await import('/worker/ar-visloc-adapter.mjs');
  const {VislocWorkerSession}=await import('/worker/ar-visloc-worker-session.mjs');
  const {VislocStreamInput}=await import('/worker/ar-visloc-stream-input.mjs');
  const rig=makeRig(input.recording,input.calibration,'full-extrinsics');
  const r=input.recording;let clock=0,created=0,terminated=0;
  const session=new VislocWorkerSession(()=>{const w=new Worker('/worker/ar-visloc-stream-worker.mjs',{type:'module'});created++;const terminate=w.terminate.bind(w);w.terminate=()=>{terminated++;terminate();};return w;});
  const origin=Math.min(r.frames[0].t,r.imu[0].t),ms=t=>(t-origin)*1000;
  const run=async(limit,drop=false)=>{
   clock=0;await session.start(rig);const queue=new VislocStreamInput(session,{now:()=>clock});let j=0,processed=0,tracked=0,drops=0;const times=[];
   try{for(let i=0;i<limit;i++){
    const t=ms(r.frames[i].t);
    while(j<r.imu.length&&(j===0||ms(r.imu[j-1].t)<t)){const s=r.imu[j++];clock=Math.max(clock,ms(s.t));queue.motion(ms(s.t),s.gyro,s.accel);if(ms(s.t)>=t)break;}
    clock=Math.max(clock,t);
    const begin=performance.now(),pending=queue.frame(t,new Uint8Array(frames[i].slice(0)));
    if(drop&&i===5){clock=Math.max(clock,t+.001);const blocked=await queue.frame(t+.001,new Uint8Array(frames[i].slice(0)));if(blocked!==null||queue.dropped!==1)throw Error('Busy frame not rejected by scheduler');drops++;}
    const value=await pending;if(value){processed++;times.push(performance.now()-begin);const u=value.result;if(u.status==='track'&&u.connected>0)tracked++;}
   }}finally{queue.stop();}
   return {processed,tracked,drops,p95Ms:times.sort((a,b)=>a-b)[Math.floor(.95*(times.length-1))]};
  };
  const first=await run(r.frames.length,true),second=await run(r.frames.length);
  const init=session.start(rig);session.stop();let canceled=false;try{await init;}catch{canceled=true;}
  const after=await run(20);
  return {first,second,after,canceled,created,terminated,crossOriginIsolated};

 });
 reports[name]={...result,external};console.log(name,JSON.stringify(reports[name]));if(result.first.processed!==recording.frames.length||result.second.processed!==recording.frames.length||!result.first.tracked||result.first.tracked!==result.second.tracked||result.first.drops!==1||!result.canceled||result.after.processed!==20||result.created!==result.terminated||external||result.crossOriginIsolated)failed=true;
 }catch(e){reports[name]={error:String(e)};console.error(name,String(e));failed=true;}finally{await browser?.close();}
}}finally{server.close();}
await writeFile(output,JSON.stringify(reports,null,2));if(failed)process.exitCode=1;
