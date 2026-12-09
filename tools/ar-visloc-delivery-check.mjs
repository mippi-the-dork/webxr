import assert from 'node:assert/strict';
import {VideoFreshness} from '../shared/ar/video-freshness.mjs';
let clock=0,cb=null,reads=[],interrupts=[];
const video={requestVideoFrameCallback(f){cb=f;return 1;},cancelVideoFrameCallback(){cb=null;}};
const f=new VideoFreshness(video,{now:()=>clock,document:null,maxAge:250,onInterrupt:r=>interrupts.push(r),onDelivery:d=>reads.push({...d,readAt:clock})});
f.start();
function deliver(t,frame,meta={}){clock=t;const call=cb;assert(call);call(t,{presentedFrames:frame,...meta});}
deliver(10,1);assert.equal(reads.length,0);
deliver(20,2,{captureTime:15});assert.deepEqual(reads[0],{sequence:2,generation:0,time:15,source:'capture metadata',arrival:20,readAt:20});
deliver(30,2);assert.equal(reads.length,1);
deliver(40,3,{presentationTime:35});assert.equal(reads[1].source,'presentation metadata');assert.equal(reads[1].arrival,40);
clock=300;assert.equal(f.sample().fresh,false);assert.equal(interrupts.length,1);
deliver(310,4);assert.equal(reads.length,2);
deliver(320,5);assert.equal(reads[2].generation,1);
deliver(650,6,{captureTime:100});assert.equal(reads.length,3);
f.stop();assert.equal(cb,null);
let poll=null,count=0;const fallback=new VideoFreshness({getVideoPlaybackQuality:()=>({totalVideoFrames:count})},{document:null,now:()=>clock,requestFrame:fn=>{poll=fn;return 1;},cancelFrame:()=>{poll=null;},onDelivery:d=>reads.push(d)});
fallback.start();count=1;poll(700);count=2;poll(710);assert.equal(reads.at(-1).arrival,710);assert.equal(reads.at(-1).source,'callback arrival');const n=reads.length;poll(720);assert.equal(reads.length,n);fallback.stop();assert.equal(poll,null);
console.log('Delivery callback, duplicate rejection, metadata, interruption, fallback and cancellation fixtures passed');
