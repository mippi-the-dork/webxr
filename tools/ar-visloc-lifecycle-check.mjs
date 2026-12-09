import {VislocWorkerSession} from './ar-visloc-worker-session.mjs';
import {persistenceFixtures} from './ar-visloc-persistence.mjs';
import assert from 'node:assert/strict';
console.log(persistenceFixtures());
let workers=[],clock=0;
const session=new VislocWorkerSession(()=>{const w={postMessage(m){this.message=m;},terminate(){this.dead=true;}};workers.push(w);return w;},{timeoutMs:20,now:()=>clock});
const answer=(w,data)=>w.onmessage?.({data:{id:w.message.id,...data}});
const init=session.start({});answer(workers[0],{ready:true});await init;
const frame=()=>session.frame(1,new Uint8Array(16),new Float64Array(7));
const p=frame();assert.equal(await frame(),null);assert.equal(session.dropped,1);answer(workers[0],{t:1,status:'track'});await p;
const late=session.frame(2,new Uint8Array(16),new Float64Array(7));const rejection=assert.rejects(late,e=>e.code==='VISLOC_LATE');clock=251;answer(workers[0],{t:2,status:'wait'});await rejection;assert(workers[0].dead);
const next=session.start({});const canceled=assert.rejects(next,/session stopped/);session.stop();await canceled;
const timed=session.start({});await assert.rejects(timed,/timeout/);assert(workers[2].dead);
const again=session.start({});answer(workers[3],{ready:true});await again;session.stop();assert(workers[3].dead);console.log('Worker transport mock fault fixtures passed');

const markerInit=session.start({width:4,height:4},{detectMarker:true});const w=workers.at(-1);assert.equal(w.message.detectMarker,true);answer(w,{ready:true});await markerInit;
const markerFrame=session.frame(1,new Uint8Array(16),new Float64Array(7));answer(w,{t:1,status:'wait',markerCorners:null,markerMs:2});await markerFrame;
const invalid=session.frame(2,new Uint8Array(16),new Float64Array(7));const bad=assert.rejects(invalid,/invalid marker result/);answer(w,{t:2,status:'wait',markerCorners:[[NaN,0],[1,0],[1,1],[0,1]],markerMs:1});await bad;assert(w.dead);console.log('Marker worker result validation passed');

// Late malformed messages remain fatal; only a structurally valid late response is recoverable.
for(const [reply,pattern] of [[{t:2,status:'wait',markerCorners:null,markerMs:1},/stale/],[{t:1,status:'bad',markerCorners:null,markerMs:1},/invalid worker status/],[{t:1,status:'wait',markerCorners:null},/invalid marker result/]]){
 const init=session.start({width:4,height:4},{detectMarker:true}),w=workers.at(-1);answer(w,{ready:true});await init;const p=session.frame(1,new Uint8Array(16),new Float64Array(7));const rejected=assert.rejects(p,e=>pattern.test(e.message)&&e.code!=='VISLOC_LATE');clock+=251;answer(w,reply);await rejected;assert(w.dead);
}
console.log('Late malformed replies cannot trigger recovery');
