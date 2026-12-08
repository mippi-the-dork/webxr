import test from 'node:test';
import assert from 'node:assert/strict';
import {VideoFreshness,sameVideoConfiguration} from '../shared/ar/video-freshness.mjs';
test('delivered frames, not media clock or repeated polls, authorize tracking',()=>{
 let now=0,calls=0,cb,removed=0;const doc=new EventTarget(),v={requestVideoFrameCallback:f=>{cb=f;return 1},cancelVideoFrameCallback:()=>removed++,currentTime:0};
 const m=new VideoFreshness(v,{document:doc,now:()=>now,onInterrupt:()=>calls++});m.start();
 cb(now,{presentedFrames:1});assert.equal(m.sample().fresh,false);now=33;cb(now,{presentedFrames:2});assert.equal(m.sample().fresh,true);
 for(let i=0;i<50;i++){now+=10;v.currentTime+=.01;cb(now,{presentedFrames:2});}now+=1;assert.equal(m.sample().fresh,false);assert.equal(calls,1);
 cb(now,{presentedFrames:3});assert.equal(m.sample().fresh,false);now+=33;cb(now,{presentedFrames:4});assert.equal(m.sample().fresh,true);assert.equal(m.sample().generation,1);
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));assert.equal(m.sample().fresh,false);doc.hidden=false;cb(now+1,{presentedFrames:5});cb(now+2,{presentedFrames:6});assert.ok(m.sample(now+2).fresh);
 cb(now+3,{presentedFrames:1});assert.equal(m.sample(now+3).fresh,false);m.stop();assert.equal(removed,1);assert.equal(m.sample().fresh,false);
});
test('counter fallback fails closed if no delivered frame counter is exposed',()=>{
 let cb,count=0,now=0;const v={currentTime:0,getVideoPlaybackQuality:()=>({totalVideoFrames:count})},m=new VideoFreshness(v,{document:null,now:()=>now,requestFrame:f=>{cb=f;return 1},cancelFrame:()=>{}});m.start();
 for(let i=0;i<100;i++){now+=16;v.currentTime+=.016;cb(now);}assert.equal(m.sample().fresh,false);
 count=1;cb(now+=16);count=2;cb(now+=16);assert.equal(m.sample().fresh,true);m.stop();
 assert.ok(sameVideoConfiguration([640,480,0,'rear','environment',1],[640,480,0,'rear','environment',1]));assert.ok(!sameVideoConfiguration([640,480,0,'rear','environment',1],[640,480,0,'rear','environment',2]));
});
