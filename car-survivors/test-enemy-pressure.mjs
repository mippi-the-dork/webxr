import assert from 'node:assert/strict';
import {tickRearPursuit,pursuitSpeed,REAR_RAMP,REAR_DECAY,REAR_SPEED_MULTIPLIER} from './enemy-pursuit.mjs';
import {tickAbility,moveCommittedAbility} from './enemy-abilities.mjs';
import {abilityDefs} from './enemy-data.mjs';
import {warningShapes,attackLaneWarnings} from './combat-vfx.mjs';
import {tickBossAttack,tickBossProjectiles} from './boss-attacks.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {reachablePursuitTarget} from './road-flow-destination.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {SpatialGrid} from './spatial.mjs';
const p={x:0,z:0,yaw:0,velocity:12},e={x:0,z:-15,hp:10,speed:5};
function tick(n,enemy=e,player=p,cap=12,intercept=false){for(let i=0;i<n;i++)tickRearPursuit(enemy,player,1/60,cap,intercept)}
const rampTicks=Math.ceil(REAR_RAMP*60),decayTicks=Math.ceil(REAR_DECAY*60),halfRamp=Math.round(rampTicks/2),halfDecay=Math.round(decayTicks/2);
const fullCap=12*REAR_SPEED_MULTIPLIER,midRamp=5+(fullCap-5)*Math.min(1,(halfRamp/60)/REAR_RAMP),midDecay=5+(fullCap-5)*Math.max(0,1-(halfDecay/60)/REAR_DECAY);
tick(halfRamp);assert.ok(Math.abs(pursuitSpeed(e)-midRamp)<1e-6);
tick(rampTicks-halfRamp);assert.ok(Math.abs(pursuitSpeed(e)-fullCap)<1e-7);
e.x=15;e.z=0;tick(halfDecay);assert.ok(Math.abs(pursuitSpeed(e)-midDecay)<1e-6);tick(decayTicks-halfDecay);assert.equal(pursuitSpeed(e),5);
e.x=0;e.z=-15;tick(decayTicks,e,{...p,velocity:0});assert.equal(pursuitSpeed(e),5);
tick(rampTicks,e,p,3);assert.equal(pursuitSpeed(e),5,'never slow intrinsically faster enemy');
tick(rampTicks);e.frozen=1;assert.equal(pursuitSpeed(e),5);tick(decayTicks);e.frozen=0;assert.equal(pursuitSpeed(e),5);
tick(rampTicks,e,p,12,true);assert.equal(pursuitSpeed(e),5);
e.z=-1;e.x=12;tick(rampTicks);assert.ok(pursuitSpeed(e)>5&&pursuitSpeed(e)<7,'soft lateral transition');
const s=createCampaignFixture(),road=s.roadSession.road;
const dir={x:Math.sin(s.p.yaw),z:Math.cos(s.p.yaw)};
const car={kind:'charger',size:.68,hp:10,speed:8,velocity:0,x:s.p.x,z:s.p.z,yaw:0,abilityCooldown:0};
s.p.x+=dir.x*5;s.p.z+=dir.z*5;
s.enemies=[car];tickAbility(s,car,.01);assert.equal(car.warning,abilityDefs.charge.windup);const yaw=car.chargeYaw;
const lanes=attackLaneWarnings(s);assert.equal(lanes.length,1);assert.ok(Math.abs(Math.atan2(lanes[0].x2-lanes[0].x1,lanes[0].z2-lanes[0].z1)-yaw)<1e-6);
s.p.x+=dir.z*4;s.p.z-=dir.x*4;tickAbility(s,car,.7);assert.equal(car.chargeYaw,yaw);assert.ok(car.chargeTime>0);
const start={...car};for(let i=0;i<15;i++){moveCommittedAbility(road,car,1/60,vehicleClearance(car));assert.ok(road.contains(car,vehicleClearance(car)));if(!car.chargeTime)break}
assert.ok(Math.hypot(car.x-start.x,car.z-start.z)>0);assert.equal(car.yaw,yaw);
car.frozen=1;tickAbility(s,car,.1);assert.equal(car.chargeTime,0);
const jam={kind:'jammer',hp:10,x:s.p.x,z:s.p.z,abilityCooldown:0};s.enemies=[jam];tickAbility(s,jam,.1);assert.equal(warningShapes(s)[0].radius,10);assert.equal(s.jamTimer||0,0);s.p.x+=11;tickAbility(s,jam,1);assert.equal(s.jamTimer||0,0);
s.p.x=jam.x;jam.abilityCooldown=0;tickAbility(s,jam,.1);tickAbility(s,jam,1);assert.equal(s.jamTimer,2);
const repair={kind:'repairer',hp:10,x:s.p.x,z:s.p.z,abilityCooldown:0};const allies=Array.from({length:7},(_,i)=>({x:repair.x,z:repair.z,hp:9-i,maxHP:10,trafficId:i}));s.grid=new SpatialGrid();s.grid.rebuild([repair,...allies]);tickAbility(s,repair,.1);assert.equal(allies[0].hp,9);assert.equal(allies[1].hp,8);assert.ok(allies.slice(2).every((a,i)=>a.hp>7-i));
const boss={kind:'warden',hp:100,x:s.p.x,z:s.p.z,bossCooldown:0};tickBossAttack(s,boss,.1);assert.ok(s.bossWarnings.length>=1&&s.bossWarnings.length<=3);boss.frozen=1;const hp=s.p.hp;tickBossProjectiles(s,2);assert.equal(s.p.hp,hp);assert.equal(s.bossWarnings.length,0);
boss.frozen=0;boss.bossCooldown=0;tickBossAttack(s,boss,.1);boss.recycledAt=10;tickBossProjectiles(s,2);assert.equal(s.p.hp,hp);assert.equal(s.bossWarnings.length,0);
console.log('Rear pursuit ramp, cap, slow/side/intercept/freeze decay, committed road charge, jam dodge, repair priority and interrupted boss warnings passed');

// Production navigation uses the allowance on actual road movement, not just the helper.
const live=createCampaignFixture(),session=live.roadSession,g=session.road.map.graph;
let fixture;
for(const a of g.nodes){for(const b of g.nodes){
 const d=Math.hypot(b.x-a.x,b.z-a.z);
 if(d<19||d>21||!session.road.contains(a,2)||!session.road.contains(b,2))continue;
 const q=reachablePursuitTarget(session.road,a,b,2);
 if(q&&Math.hypot(q.x-b.x,q.z-b.z)<.01){fixture={a,b};break}
}if(fixture)break}
assert.ok(fixture,'straight pressure fixture');
const {a,b}=fixture;
Object.assign(live.p,{x:b.x,z:b.z,yaw:Math.atan2(b.x-a.x,b.z-a.z),velocity:12});
const rear={kind:'car',size:.72,hp:100,speed:5,velocity:0,x:a.x,z:a.z,yaw:live.p.yaw};
let peak=0;
for(let i=0;i<120;i++){
 session.update([rear],1/60,12);peak=Math.max(peak,rear.velocity);
 assert.ok(session.road.contains(rear,vehicleClearance(rear)));
}
assert.ok(peak>7&&peak<=13.2,'live road pursuit speed '+peak);
console.log('Live road navigation rear pressure peak '+peak.toFixed(2)+' units/s; road clearance retained');

// Redline only announces reachable attacks. Recovery is a punish window,
// including a longer penalty for driving into a road boundary after a dodge.
const {canStartCharge,abilitySpeed}=await import('./enemy-abilities.mjs');
const {enemyCue}=await import('./enemy-art.mjs');
const charge={kind:'charger',size:.68,hp:10,speed:10,velocity:0,x:a.x,z:a.z,yaw:live.p.yaw,abilityCooldown:0};
assert.equal(canStartCharge(session.road,charge,live.p),true);
let blockedTarget;
for(let i=0;i<32;i++){
 const angle=i*Math.PI/16,q={x:a.x+Math.sin(angle)*20,z:a.z+Math.cos(angle)*20};
 if(!canStartCharge(session.road,charge,q)){blockedTarget=q;break}
}
assert.ok(blockedTarget,'blocked charge fixture');
Object.assign(live.p,blockedTarget);tickAbility(live,charge,.01);
assert.ok(!charge.warning,'blocked lane does not start warning');
Object.assign(live.p,b);charge.abilityCooldown=0;tickAbility(live,charge,.01);
assert.ok(charge.warning>0);tickAbility(live,charge,1);
assert.ok(charge.chargeTime>0);tickAbility(live,charge,2);
assert.equal(charge.abilityRecovery,abilityDefs.charge.recovery);
assert.equal(enemyCue(charge).mode,'recovery');
charge.rearPressure=1;charge.rearSpeedCap=20;
assert.equal(pursuitSpeed(charge),10);
assert.equal(abilitySpeed(charge),abilityDefs.charge.recoverySpeed);
tickAbility(live,charge,2);assert.equal(charge.abilityRecovery,0);
charge.chargeTime=5;charge.chargeYaw=Math.atan2(blockedTarget.x-a.x,blockedTarget.z-a.z);
for(let i=0;i<300&&charge.chargeTime>0;i++)moveCommittedAbility(session.road,charge,1/60,vehicleClearance(charge));
assert.equal(charge.chargeTime,0);
assert.equal(charge.abilityRecovery,abilityDefs.charge.wallRecovery);
assert.ok(session.road.contains(charge,vehicleClearance(charge)));
console.log('Charge decision, normal and collision recovery, rear boost suppression and recovery cues passed');
