import assert from 'node:assert/strict';
import {create,step} from './sim.mjs';
import {vehicleClearance,directionToFrame} from './vehicle-drive.mjs';
import {roadCameraScreen,roadCameraPick} from './road-camera.mjs';
import {rulesFor} from './stages.mjs';
import {campaignRoad,campaignCamera,drawAuthoredRoad2D} from './road-campaign-presentation.mjs';
const defaultCampaign=create();assert.equal(campaignRoad(defaultCampaign),defaultCampaign.roadSession.road);assert.equal(campaignCamera(defaultCampaign),defaultCampaign.roadSession.camera);
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(id),{authoredRoad:true,manualEncounters:true});
 assert.equal(campaignRoad(s),s.roadSession.road);assert.equal(campaignCamera(s),s.roadSession.camera);
 let fills=0,strokes=0,points=0;
 const ctx={beginPath(){},moveTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points++},lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y));points++},closePath(){},fill(rule){assert.equal(rule,'evenodd');fills++},stroke(){strokes++}};
 drawAuthoredRoad2D(ctx,campaignRoad(s),(x,z)=>[x,z],1,'#555555');
 assert.ok(fills>1&&strokes===1&&points>100);
}
console.log('FF15.5a authored campaign presentation passed');

 // Exercise the actual campaign step, not only the isolated road session.
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(id),{authoredRoad:true,manualEncounters:true}),session=s.roadSession,p=s.p,c=session.camera;
 s.invuln=100;s.weapons=[];s.ranks={};
 const start={x:p.x,z:p.z},forward=directionToFrame(Math.sin(p.yaw),Math.cos(p.yaw),c.angle);
 let travel=0;
 for(let i=0;i<360;i++){
  const before={x:p.x,z:p.z},a=i<180?0:(i-180)/60;
  const input={x:forward.x*Math.cos(a)-forward.y*Math.sin(a),y:forward.y*Math.cos(a)+forward.x*Math.sin(a),boost:i>=60&&i<120};
  step(s,input,1/60);
  travel+=Math.hypot(p.x-before.x,p.z-before.z);
  assert.ok(session.road.contains(p,vehicleClearance(p)),id+' player containment');
  assert.ok(Number.isFinite(c.x)&&Number.isFinite(c.z)&&Number.isFinite(c.distance)&&c.distance>0,id+' camera finite');
  assert.ok(Math.hypot(c.x-p.x,c.z-p.z)<15,id+' camera follows player');
  for(const [w,h] of [[1280,720],[390,844]]){
   const scale=Math.min(w/78,h/51)*33/c.distance,[x,y]=roadCameraScreen(c,p,w,h,scale),q=roadCameraPick(c,x,y,w,h,scale);
   assert.ok(Math.hypot(q.x-p.x,q.z-p.z)<1e-7,id+' camera projection round trip');
   assert.ok(x>=0&&x<=w&&y>=0&&y<=h,id+' player on screen');
  }
 }
 assert.ok(travel>6,id+' player travel');assert.ok(s.started,id+' start gate');
 console.log('FF15.7a campaign movement/camera',id,JSON.stringify({travel,displacement:Math.hypot(p.x-start.x,p.z-start.z),time:s.time}));
}

import {createTitleRoute} from './road-title-route.mjs';
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(813,null,{},rulesFor(id),{authoredRoad:true,manualEncounters:true}),road=s.roadSession.road,route=createTitleRoute(road);
 for(let i=0;i<720;i++)for(const lane of [-7,0,7]){const q=route.pose(i/720*route.length,lane);assert.ok(road.contains(q,2),id+' title vehicle containment');assert.ok(Number.isFinite(q.yaw));}
 assert.deepEqual(route.pose(0),route.pose(route.length));console.log('FF15.8d title route '+id+' '+route.length.toFixed(2));
}

// Retired opt-out flags must not restore the legacy simulation.
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const implicit=create(123,null,{},rulesFor(id),{manualEncounters:true});
 const optOut=create(123,null,{},rulesFor(id),{authoredRoad:false,manualEncounters:true});
 assert.equal(implicit.roadSession.road.id,id);assert.equal(optOut.roadSession.road,implicit.roadSession.road);
 assert.deepEqual(optOut.startPoint,implicit.startPoint);
 assert.ok(implicit.roadSession.road.contains(implicit.p,vehicleClearance(implicit.p)));
}
console.log('Authored-only initialization and retired opt-out contract passed');
