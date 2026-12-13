import assert from 'node:assert/strict';
import {PCMCache} from './pcm-cache.mjs';
import {createRenderService} from './render-service.mjs';
import {listPresets,renderPreset} from './index.mjs';
const pcm=n=>({channels:[new Float32Array(n)]});
const c=new PCMCache(32);assert.ok(c.set('a',pcm(4)));assert.ok(c.set('b',pcm(4)));c.get('a');c.set('c',pcm(4));assert.equal(c.get('b'),undefined);assert.equal(c.stats().bytes,32);assert.equal(c.stats().evictions,1);assert.equal(c.set('huge',pcm(9)),false);c.clear();assert.equal(c.stats().bytes,0);
const paths=listPresets().filter(a=>a.assetId==='wpn_machine_gun').map(a=>a.relPath);
const order=[],workers=[];
function factory(){const w={postMessage(q){order.push(q.path);this.q=q},terminate(){this.dead=true},complete(){const {id,path}=this.q;this.onmessage({data:{id,result:renderPreset(path)}})}};workers.push(w);return w}
const s=createRenderService({workerFactory:factory,maxPending:3,maxBytes:1024*1024});
const a=s.request(paths[0]),dup=s.request(paths[0]),b=s.request(paths[1],1),d=s.request(paths[2],2);assert.equal(a,dup);await assert.rejects(s.request(paths[3]),/queue full/);
s.request(paths[1],5);workers[0].complete();await a;assert.equal(order[1],paths[1]);workers[0].complete();await b;workers[0].complete();await d;assert.equal(s.stats().pending,0);assert.equal(s.stats().completed,3);assert.equal(await s.request(paths[0]),s.peek(paths[0]));assert.equal(s.stats().hits,1);
await assert.rejects(s.request('missing'),/Unknown/);
const fail=s.request(paths[3]);workers[0].onerror({message:'test crash'});await assert.rejects(fail,/test crash/);assert.ok(workers[0].dead);const retry=s.request(paths[3]);workers[1].complete();await retry;assert.equal(s.stats().failed,1);
const stopped=s.request(paths[4]);s.close();await assert.rejects(stopped,/closed/);assert.equal(s.stats().bytes,0);await assert.rejects(s.request(paths[0]),/closed/);
const tiny=createRenderService({workerFactory:factory,timeoutMs:15});await assert.rejects(tiny.request(paths[0]),/timed out/);assert.equal(tiny.stats().pending,0);tiny.close();
console.log('PCM cache, queue deduplication, priority promotion, capacity, worker recovery, timeout and shutdown passed');
