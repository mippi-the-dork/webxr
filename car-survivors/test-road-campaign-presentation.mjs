import assert from 'node:assert/strict';
import {create} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {campaignRoad,campaignCamera,drawAuthoredRoad2D} from './road-campaign-presentation.mjs';
const legacy=create();assert.equal(campaignRoad(legacy),null);assert.equal(campaignCamera(legacy),null);
for(const id of ['gridlock','final']){
 const s=create(123,null,{},rulesFor(id),{authoredRoad:true,manualEncounters:true});
 assert.equal(campaignRoad(s),s.roadSession.road);assert.equal(campaignCamera(s),s.roadSession.camera);
 let fills=0,strokes=0,points=0;
 const ctx={beginPath(){},moveTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points++},lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points++},closePath(){},fill(rule){assert.equal(rule,'evenodd');fills++},stroke(){strokes++}};
 drawAuthoredRoad2D(ctx,campaignRoad(s),(x,z)=>[x,z],1,'#555555');
 assert.ok(fills>1&&strokes===1&&points>100);
}
console.log('FF15.5a authored campaign presentation passed');
