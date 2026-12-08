// Run the actual browser worker module inside a native Node worker thread.
// This checks the message protocol, independent execution and cancellation
// without requiring Chromium or WebXR hardware.
import assert from 'node:assert/strict';
import {Worker as NativeWorker} from 'node:worker_threads';
import {campaignTemplate} from '../creator-templates.mjs';
import {countStaticLayouts,analyzeOrder} from '../creator-census.mjs';
import {replayOrder} from '../creative-core.mjs';
let created=0,terminated=0;
globalThis.Worker=class{
 constructor(url){
  const code="import {parentPort} from 'node:worker_threads';globalThis.self={postMessage:data=>parentPort.postMessage(data)};await import("+JSON.stringify(url.href)+");parentPort.on('message',data=>self.onmessage({data}));";
  this.worker=new NativeWorker(new URL('data:text/javascript,'+encodeURIComponent(code)));created++;
  this.worker.on('message',data=>this.onmessage?.({data}));this.worker.on('error',e=>this.onerror?.(e));
 }
 postMessage(data){this.worker.postMessage(data);}
 terminate(){terminated++;return this.worker.terminate();}
};
let ticks=0,last;const clock=setInterval(()=>ticks++,10);
try{
 const r=await countStaticLayouts(campaignTemplate(8),2,{frontierOnly:true,progressInterval:30,cancel:()=>last?.checked>100000,onProgress:(n,t,k,s)=>last=s});
 assert.ok(r.cancelled&&!r.exact&&r.checked>100000);assert.ok(ticks>=3,'parent timer kept running');
 assert.equal(created,1);assert.equal(terminated,1);
 const exact=await countStaticLayouts(campaignTemplate(0),2);
 assert.ok(exact.exact);assert.deepEqual([exact.passing,exact.mastery],[1000001,114]);
 assert.equal(created,2);assert.equal(terminated,2);
 const a=countStaticLayouts(campaignTemplate(8),2);
 const b=countStaticLayouts(campaignTemplate(0),0);
 assert.equal((await a).cancelled,true);assert.equal((await b).passing,94333);
 assert.equal(created,4);assert.equal(terminated,4);
 const p=campaignTemplate(0),analysis=await analyzeOrder(p,2,{quickSearch:false});
 assert.ok(analysis.exact&&analysis.examples.passing&&analysis.examples.mastery);
 assert.deepEqual([analysis.countCap,analysis.masteryCap,analysis.passing,analysis.mastery],[100000,1000,100001,114]);
 assert.ok(replayOrder(p,2,analysis.examples.mastery.layout)?.mastery.perfect);
 assert.equal(created,5);assert.equal(terminated,5);
 let snapshot;
 const stopped=await analyzeOrder(campaignTemplate(4),4,{quickSearch:false,progressInterval:0,sliceMs:1,cancel:()=>snapshot?.mastery>=1001&&snapshot?.phase==='passing',onProgress:(n,t,k,s)=>snapshot=s});
 assert.ok(stopped.cancelled&&!stopped.exact);assert.ok(stopped.masteryDone);
 assert.equal(stopped.mastery,1001);assert.ok(stopped.passing>=1001&&stopped.passing<=100001);
 assert.ok(replayOrder(campaignTemplate(4),4,stopped.examples.mastery.layout));
 assert.equal(created,6);assert.equal(terminated,6);
 console.log('Isolated worker protocol, responsive parent, cancellation, exact capped result and single active worker validated.');
}finally{clearInterval(clock);delete globalThis.Worker;}
