import assert from 'node:assert/strict';
import test from 'node:test';
import {loadImageTarget} from '../shared/ar/image.mjs';
test('target download is bounded for advertised and chunked payloads',async()=>{
 const fetcher=async()=>new Response(new Uint8Array([1,2,3]));assert.deepEqual(new Uint8Array(await loadImageTarget('fixture',null,{fetcher,maxBytes:3})),new Uint8Array([1,2,3]));
 await assert.rejects(loadImageTarget('fixture',null,{fetcher:async()=>new Response('abc',{headers:{'content-length':'999'}}),maxBytes:3}),/size limit/);
 let canceled=false;const body=new ReadableStream({pull(c){c.enqueue(new Uint8Array(4));},cancel(){canceled=true;}});
 await assert.rejects(loadImageTarget('fixture',null,{fetcher:async()=>new Response(body),maxBytes:6}),/size limit/);assert.equal(canceled,true);
});
test('target network timeout and cancellation are distinct',async()=>{
 const fetcher=(_,{signal})=>new Promise((_,reject)=>{if(signal.aborted)reject(new DOMException('aborted','AbortError'));else signal.addEventListener('abort',()=>reject(new DOMException('aborted','AbortError')),{once:true});});
 await assert.rejects(loadImageTarget('fixture',null,{fetcher,timeout:10}),/timed out/);const c=new AbortController(),pending=loadImageTarget('fixture',c.signal,{fetcher});c.abort();await assert.rejects(pending,{name:'AbortError'});
});
