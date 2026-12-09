import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateImageTarget} from '../shared/ar/image-target.mjs';
const target=readFileSync(new URL('../ar-lab/target.mind',import.meta.url));
test('real pinned compiler target passes bounded structural and semantic validation',()=>assert.deepEqual(validateImageTarget(target),{targets:1}));
test('malformed MessagePack lengths, nesting, duplicate keys, extension and prototype keys are rejected before tracker construction',()=>{
 const invalid=[
 [0xdd,255,255,255,255],[0xdf,255,255,255,255],[0xc6,255,255,255,255],[0xc7,1,0,0],[0xc1],
 [0x82,0xa1,118,2,0xa1,118,2],[0x81,0xa9,...Buffer.from('__proto__'),0x80],
 [...new Uint8Array(100).fill(0x91),0],
 [0x81,0xa1,118,0xca,0x7f,0x80,0,0],
 ];
 for(const bytes of invalid)assert.throws(()=>validateImageTarget(Uint8Array.from(bytes)),/Invalid or unsupported/);
 assert.throws(()=>validateImageTarget(Buffer.concat([target,Buffer.from([0])])),/Invalid/);
});
test('deterministic malformed target fuzz: random headers, truncation, mutations',()=>{
 let seed=0x12345678;const next=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed;};
 for(let i=0;i<5000;i++){const bytes=Uint8Array.from({length:1+next()%128},()=>next()>>>24);assert.throws(()=>validateImageTarget(bytes),/Invalid/);}
 for(let i=0;i<60;i++)assert.throws(()=>validateImageTarget(target.subarray(0,next()%target.length)),/Invalid/);
 // A mutation of pixel payload or legitimate descriptor may still be valid.
 let rejected=0;for(let i=0;i<150;i++){const bytes=Buffer.from(target);bytes[next()%bytes.length]^=1<<(next()%8);try{assert.deepEqual(validateImageTarget(bytes),{targets:1});}catch(e){assert.match(e.message,/Invalid/);rejected++;}}
 assert.ok(rejected>0);
});
test('optional feature distribution inspection preserves validation and handles multi-target files',()=>{
 const result=validateImageTarget(target,{details:true});assert.equal(result.targets,1);
 const d=result.details[0];assert.equal(d.width,720);assert.equal(d.height,480);
 for(const k of ['matching','tracking']){const a=d[k];assert.ok(a.points>0);assert.equal(a.bins.reduce((n,x)=>n+x,0),a.points);assert.equal(a.bins.filter(n=>n>0).length,a.occupiedCells);}
 // Real compiled body duplicated in a multi-target envelope. This does not
 // establish visual distinctness; it exercises structural indexing and bounds.
 assert.equal(target[13],0x91);const multi=Buffer.concat([target.subarray(0,13),Buffer.from([0x92]),target.subarray(14),target.subarray(14)]);
 const pair=validateImageTarget(multi,{details:true});assert.equal(pair.targets,2);assert.deepEqual(pair.details[1],{...pair.details[0],index:1});
});
