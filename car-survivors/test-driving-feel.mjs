import assert from 'node:assert/strict';
import {advanceVehicle,directionToFrame,vehicleClearance} from './vehicle-drive.mjs';
import {handling,handlingValues} from './handling.mjs';
import {samplePowertrain} from './powertrain.mjs';
import {engineMix} from './audio/vehicle-audio.mjs';
import {engineProfile} from './audio-synthesis.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {step} from './sim.mjs';
import {vehicles} from './profile.mjs';
const dt=1/60;
const fresh=(id='outlaw',driveStats={})=>({x:0,z:0,yaw:0,velocity:0,handling:handling(id),driveStats});
const drive=(p,x,z,dt=1/60,speed=12,boosting=false)=>advanceVehicle(p,x,z,dt,speed,()=>true,{boosting});
function launch(id,stats={},hz=60){
 const p=fresh(id,stats),target=12*p.handling.topSpeed;
 let frames=0;while(p.velocity<target-.001&&frames<3600){drive(p,0,1,1/hz);frames++}
 assert.ok(Math.abs(p.velocity-target)<.001,id);
 return {seconds:frames/hz,p};
}
const base=launch('outlaw'),bike=launch('hell-rider'),truck=launch('steamroller');
assert.ok(base.seconds>.7&&base.seconds<1.1);
assert.ok(bike.seconds<base.seconds&&truck.seconds>base.seconds);
assert.ok(launch('outlaw',{acceleration:1.75}).seconds<base.seconds);
assert.ok(Math.abs(base.seconds-launch('outlaw',{},120).seconds)<.025);
const coast={...base.p},brake={...base.p},boost=fresh(),normal=fresh();
for(let i=0;i<15;i++){drive(coast,0,0);drive(brake,0,-1);drive(boost,0,1,dt,19.8,true);drive(normal,0,1)}
assert.ok(coast.velocity>brake.velocity);assert.ok(boost.velocity>normal.velocity);
assert.ok(coast.velocity<base.p.velocity);
const slow=fresh(),fast={...fresh(),velocity:12},grip={...fresh('outlaw',{grip:2}),velocity:12};
drive(slow,1,0);drive(fast,1,0);drive(grip,1,0);
assert.ok(slow.yaw>grip.yaw&&grip.yaw>fast.yaw);
for(const v of vehicles){
 const result=launch(v.id),h=handlingValues(v);
 assert.ok(result.seconds>0&&Number.isFinite(h.acceleration));
 const p=fresh(v.id);drive(p,0,1);assert.ok(Math.abs(p.velocity-h.acceleration/(1+(v.bonus?.acceleration||0))*dt)<1e-6,v.id);
}
const s={p:fresh(),build:{speed:12},rules:{speed:1},engine:'running',stats:{hp:100},boosting:false};s.p.hp=100;
let seen=new Set(),peak=0;for(let i=0;i<120;i++){drive(s.p,0,1);const q=samplePowertrain(s,dt);seen.add(q.gear);peak=Math.max(peak,q.rev);assert.ok(q.rev>=0&&q.rev<=1&&q.load>=0&&q.load<=1)}
assert.ok(seen.size>=4);assert.ok(peak>.55);
const shiftState={p:{velocity:3.6,handling:handling('outlaw')},build:{speed:12},rules:{speed:1},engine:'running'};
assert.equal(samplePowertrain(shiftState,dt).gear,2);
shiftState.p.velocity=3.05;assert.equal(samplePowertrain(shiftState,dt).gear,2);
shiftState.p.velocity=2.6;assert.equal(samplePowertrain(shiftState,dt).gear,1);

const loaded=engineMix(s);for(let i=0;i<90;i++){drive(s.p,0,0);samplePowertrain(s,dt)}const idle=engineMix(s);
assert.ok(idle.rev<loaded.rev&&idle.engineGain<loaded.engineGain);
assert.ok(engineProfile(1,0,false,{rev:.8,load:1}).pitch>engineProfile(1,0,false,{rev:.2,load:0}).pitch);
s.engine='off';samplePowertrain(s,dt);assert.equal(s.p.powertrain.gear,1);assert.equal(s.p.powertrain.load,0);
const q=createCampaignFixture(),yaw=q.p.yaw,input=directionToFrame(Math.sin(yaw),Math.cos(yaw),q.roadSession.camera.angle);
for(let i=0;i<100;i++){step(q,input,dt);assert.ok(q.roadSession.road.contains(q.p,vehicleClearance(q.p)));assert.ok(Number.isFinite(q.p.powertrain.rev))}
assert.ok(q.started&&q.p.powertrain.gear>=2);
console.log('Driving feel: launch times (seconds)',{outlaw:base.seconds,bike:bike.seconds,steamroller:truck.seconds});
console.log('All vehicle profiles, response, braking/coasting, steering, Nitro, virtual gears, engine mix and real road integration passed');
