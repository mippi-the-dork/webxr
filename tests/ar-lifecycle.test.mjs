import assert from 'node:assert/strict';
import {ManagedProvider,cameraInterrupted} from '../shared/ar/lifecycle.mjs';
const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return {promise,resolve,reject};};
const tick=()=>new Promise(r=>setImmediate(r));
{
 const permission=deferred();let starts=0,stops=0;
 const raw={id:'test',mode:'image',available:()=>true,start:()=>{starts++;return permission.promise;},stop:()=>{stops++;},sample:()=>({tracking:'tracking'})};
 const p=new ManagedProvider(raw),startup=p.start();assert.equal(starts,1,'start invoked in gesture');
 await p.stop();await assert.rejects(startup,{name:'AbortError'});assert.equal(p.sample().tracking,'searching');
 permission.resolve();await tick();assert.equal(stops,1,'late permission grant released');assert.equal(p.state,'stopped');
}
{
 const permission=deferred();let stops=0;
 const p=new ManagedProvider({start:()=>permission.promise,stop:()=>{stops++;}});
 const startup=p.start();permission.reject(new Error('Permission denied'));await assert.rejects(startup,/denied/);assert.equal(stops,1);await p.stop();assert.equal(stops,1);
}
for(let i=0;i<100;i++){
 let count=0;const p=new ManagedProvider({start:async()=>{},stop:async()=>{count++;},sample:()=>({tracking:'tracking'})});
 await p.start();assert.equal(p.sample().tracking,'tracking');await Promise.all([p.stop(),p.stop()]);assert.equal(count,1);assert.equal(p.sample().tracking,'searching');
}
assert.equal(cameraInterrupted({srcObject:{getVideoTracks:()=>[{readyState:'ended'}]}}),true);
assert.equal(cameraInterrupted({srcObject:{getVideoTracks:()=>[{muted:true}]}}),true);
assert.equal(cameraInterrupted({srcObject:{getVideoTracks:()=>[{readyState:'live'}]}}),false);
console.log('Cancellation, late resolution, denial, camera interruption and 100 repeated lifecycle cycles passed.');

const {playVideo}=await import('../shared/ar/camera.mjs');
await assert.rejects(playVideo({play:()=>new Promise(()=>{})},undefined,5),/did not start/);
const aborter=new AbortController(),playing=playVideo({play:()=>new Promise(()=>{})},aborter.signal);aborter.abort();await assert.rejects(playing,{name:'AbortError'});
{
 const {startCameraSession}=await import('../shared/ar/camera.mjs');
 let stopped=0,removed=0;const video={srcObject:{getTracks:()=>[]},pause(){},remove(){removed++;}};
 const s={stream:null,video:null,start(){this.stream=video.srcObject;return new Promise(()=>{});},stop(){stopped++;this.stream=null;this.video=null;}};
 await assert.rejects(startCameraSession(s,undefined,{timeout:8,pollMs:2,findVideo:()=>video}),/did not start/);
 assert.ok(stopped>=1);assert.ok(removed>=1);
}
{
 const {startCameraSession}=await import('../shared/ar/camera.mjs');let resolve,stopped=0;
 const video={srcObject:null,remove(){}};const s={stream:null,start(){return new Promise(r=>{resolve=r;});},stop(){stopped++;this.stream=null;}};
 const cancel=new AbortController(),pending=startCameraSession(s,cancel.signal,{pollMs:2,findVideo:()=>video});
 await tick();cancel.abort();s.stream={};await assert.rejects(pending,{name:'AbortError'});resolve();await tick();assert.ok(stopped>=1);
}
{
 const {startCameraSession}=await import('../shared/ar/camera.mjs');let stopped=0;await startCameraSession({start:async()=>{},stop:()=>stopped++});assert.equal(stopped,0);
}
// Seeded permission/stop races beyond the 100 immediate successful cycles.
// Deferred provider grants stand in for OS permission UI and asynchronous setup.
{
 let seed=20261208;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 for(let i=0;i<1000;i++){
  const permission=deferred(),cleanup=deferred();let stops=0,resources=0;
  const raw={start:async()=>{await permission.promise;resources++;},sample:()=>({tracking:'tracking'}),stop:async()=>{stops++;await cleanup.promise;resources=0;}};
  const p=new ManagedProvider(raw),started=p.start().then(()=>true,()=>false),scenario=next()%4;
  if(scenario===0){await p.stop();permission.resolve();cleanup.resolve();assert.equal(await started,false);}
  if(scenario===1){permission.reject(Error('denied'));cleanup.resolve();assert.equal(await started,false);}
  if(scenario===2){permission.resolve();assert.equal(await started,true);const ending=Promise.all([p.stop(),p.stop()]);cleanup.resolve();await ending;}
  if(scenario===3){permission.resolve();const ending=p.stop();cleanup.resolve();await ending;assert.equal(await started,false);}
  await p.pending.catch(()=>{});assert.equal(stops,1);assert.equal(resources,0);assert.equal(p.state,'stopped');assert.equal(p.sample().tracking,'searching');
 }
 console.log('1,000 seeded asynchronous permission, denial, stop and late-grant races passed.');
}
