import assert from 'node:assert/strict';
import {interactionState as gate,isCurrentSession,classifyIntegration as classify} from './application-rules.mjs';
const base={phase:'active',cameraReady:true,normal:true,lastGood:100,now:200,hidden:false,placed:false,confirm:false};
let count=0;
for(const phase of ['loading','idle','starting','active','stopping','ended'])
for(const cameraReady of [false,true])for(const normal of [false,true])for(const hidden of [false,true])
for(const placed of [false,true])for(const confirm of [false,true])
for(const now of [99,100,350,351,NaN]){
 const s={...base,phase,cameraReady,normal,hidden,placed,confirm,now},g=gate(s);
 const expected=phase==='active'&&cameraReady&&normal&&!hidden&&Number.isFinite(now)&&now>=100&&now<=350;
 assert.equal(g.ready,expected);assert.equal(g.place,expected&&!placed);assert.equal(g.tap,expected&&placed&&!confirm);assert.equal(g.confirm,expected&&placed&&confirm);assert.equal(g.visible,expected&&placed);count++;
}
for(let generation=1;generation<=10;generation++){
 assert.equal(isCurrentSession(generation,generation,'starting'),true);
 assert.equal(isCurrentSession(generation,generation,'active'),true);
 assert.equal(isCurrentSession(generation-1,generation,'active'),false);
 assert.equal(isCurrentSession(generation,generation,'ended'),false);
}
const ok={active:true,observed:true,videoReady:true,desktop:false,ended:true,blocked:true,clean:true,release:true};
assert.equal(classify(ok),'camera-smoke-passed');
const unavailable={...ok,active:false,observed:false,videoReady:false,terminalFailure:true,probe:{ok:false,name:'OverconstrainedError'}};
assert.equal(classify(unavailable),'camera-unavailable-handled');
for(const key of ['ended','blocked','clean','release']){assert.equal(classify({...ok,[key]:false}),'failed');assert.equal(classify({...unavailable,[key]:false}),'failed');}
for(const override of [{desktop:true},{terminalFailure:false},{probe:{ok:true}},{probe:{ok:false,name:'TimeoutError'}},{observed:true},{videoReady:true}])assert.equal(classify({...unavailable,...override}),'failed');
console.log(JSON.stringify({interactionCases:count,generationCycles:10,classificationFixtures:'passed',physicalTrackingValidated:false}));

import {createMetrics} from './performance-metrics.mjs';
const m=createMetrics();assert.equal(m.snapshot(0).meanCallbackHz,null);m.frame(0);m.frame(20);m.frame(40);m.frame(100);assert.equal(m.snapshot(100).callbackIntervals,3);assert.equal(m.snapshot(100).meanCallbackHz,30);assert.equal(m.snapshot(100).p95CallbackIntervalMs,60);assert.equal(m.snapshot(100).intervalsOver33ms,1);m.pause();m.frame(1000);assert.equal(m.snapshot(1000).callbackIntervals,3);m.readiness(true,1000);m.readiness(false,1100);m.readiness(false,1150);m.readiness(true,1250);assert.equal(m.snapshot(1300).readyMs,150);assert.equal(m.snapshot(1300).trackingLosses,1);assert.equal(m.snapshot(1300).longestCompletedInterruptionMs,150);assert.equal(m.snapshot(1300).physicalPerformanceValidated,false);console.log('Application timing fixtures passed');
