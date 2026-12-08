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
test('new frame counters do not make old exposure or presentation metadata fresh',()=>{
 let cb,now=1000,interrupts=0;const v={requestVideoFrameCallback:f=>{cb=f;return 1}};
 const m=new VideoFreshness(v,{document:null,now:()=>now,onInterrupt:()=>interrupts++});m.start();
 cb(now,{presentedFrames:1,captureTime:980});now+=33;cb(now,{presentedFrames:2,captureTime:1013});
 assert.equal(m.sample().fresh,true);assert.equal(m.sample().ageMs,20);assert.equal(m.sample().timeSource,'capture metadata');
 now+=33;cb(now,{presentedFrames:3,captureTime:400,presentationTime:now});
 assert.equal(m.sample().fresh,false);assert.equal(m.sample().staleDeliveries,1);assert.equal(interrupts,1);
 now+=33;cb(now,{presentedFrames:3,captureTime:now});assert.equal(m.sample().fresh,false);
 cb(now,{presentedFrames:4,presentationTime:now-10});now+=33;cb(now,{presentedFrames:5,presentationTime:now-10});
 assert.equal(m.sample().fresh,true);assert.equal(m.sample().timeSource,'presentation metadata');
 now+=33;cb(now,{presentedFrames:6,presentationTime:now-100});assert.equal(m.sample().fresh,false);assert.equal(m.sample().clockRejected,1);
 now+=33;cb(now,{presentedFrames:7,captureTime:now+100});now+=33;cb(now,{presentedFrames:8});
 assert.equal(m.sample().fresh,true);assert.equal(m.sample().timeSource,'callback arrival');
 now+=33;cb(now,{presentedFrames:9,presentationTime:1});assert.equal(m.sample().fresh,false);assert.equal(m.sample().staleDeliveries,2);
 m.stop();
});
test('synchronized surface scheduler refuses stale metadata before processing pixels',async()=>{
 const {synchronizedSession}=await import('../shared/ar/synchronized-session.mjs');
 let cb,processed=0;
 class Base{
  constructor(){this.running=true;this.video={readyState:2,HAVE_CURRENT_DATA:2,requestVideoFrameCallback:f=>{cb=f;return 1}};}
  processFrame(){processed++;}
 }
 const Session=synchronizedSession(Base),session=new Session({});
 session.scheduleFrame();
 cb(1000,{presentedFrames:1,captureTime:500,presentationTime:990});assert.equal(processed,0);
 cb(1030,{presentedFrames:2,presentationTime:700});assert.equal(processed,0);
 cb(1060,{presentedFrames:3,captureTime:1050});assert.equal(processed,1);
 assert.equal(session.timing.stats.clockRejected,2);
 assert.equal(session.pendingFrame.t,1050);
});
