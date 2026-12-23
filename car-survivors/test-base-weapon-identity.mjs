import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {weaponStats} from './weapon-data.mjs';
import {baseStats,derive} from './stats.mjs';
import {tickWeapons} from './weapons.mjs';
import {tickFuelEmitter,resetFuelEmitters} from './fuel-trail.mjs';
import {weaponFeedback} from './weapon-feedback.mjs';
import {weaponMounts,ballisticPose,chargeReadout} from './weapon-art.mjs';
import {chassis} from './chassis.mjs';
import {activateNew,tickSentries} from './new-combat.mjs';
import {weaponUpgradePreview} from './item-help.mjs';
import {projectileHeight} from './pyro.mjs';
import {effectSegments} from './combat-vfx.mjs';
import {weaponCue} from './audio/weapon-audio.mjs';
const dt=1/60;
for(const id of ['fuel','furnace']){
 const s=createCampaignFixture(),w={id,rank:1,cooldown:0},v=weaponStats(id,1,s.stats);
 s.weapons=[w];s.fuelTrails=[];const origin={x:s.p.x,z:s.p.z};
 const move=d=>{s.p.z+=d;s.time+=dt;return tickFuelEmitter(s,w,v,dt)};
 move(0);for(let i=0;i<120;i++)move(0);
 assert.equal(w.fuelCharge,0);assert.equal(s.fuelTrails.length,0);
 let travel=0;while(travel+.5<v.fuelChargeDistance){move(.5);travel+=.5}
 assert.equal(s.fuelTrails.length,0);assert.ok(w.fuelCharge>0);
 assert.equal(move(v.fuelChargeDistance-travel).ignited,true);assert.equal(w.fuelCharge,0);
 assert.equal(s.fuelTrails.length,0,'no backfill during charge');
 move(1);assert.ok(s.fuelTrails.length>0);
 assert.equal(!!s.fuelTrails[0].drift,id==='furnace');
 const mount=weaponMounts(s.weapons,chassis(s.p.chassisId))[0];
 assert.equal(chargeReadout(mount,s).fraction,1);
 const count=s.fuelTrails.length;
 for(let i=0;i<Math.ceil(v.fuelActiveDuration/dt)+1;i++)move(0);
 assert.equal(w.fuelActive,0);assert.equal(s.fuelTrails.length,count);
 assert.equal(move(1).emitted,false);assert.ok(w.fuelCharge>0);
 const before=w.fuelCharge;move(20);assert.equal(w.fuelCharge,before,'teleport not charge');
 resetFuelEmitters(s);assert.equal(w.fuelCyclePose,null);
 assert.equal(move(0).emitted,false);assert.equal(w.fuelCharge,before);
 Object.assign(s.p,origin);
 assert.ok(weaponStats(id,1,derive({rate:2})).fuelChargeDistance<v.fuelChargeDistance);
 assert.ok(weaponStats(id,1,derive({duration:2})).fuelActiveDuration>v.fuelActiveDuration);
 assert.ok(weaponUpgradePreview(id,{...s,weapons:[]}).some(r=>r.label==='Distance to ignite'));
}
{
 const s=createCampaignFixture(),w={id:'weapon-fuel',rank:1,cooldown:0},v=weaponStats('weapon-fuel',1,s.stats);
 s.weapons=[w];tickWeapons(s,s.grid,null,Infinity,dt);
 for(let i=0;i<v.fuelChargeDistance;i++){s.p.z++;s.time+=dt;tickWeapons(s,s.grid,null,Infinity,dt)}
 assert.ok(w.fuelActive>0);assert.ok(s.audioEvents.some(e=>e.kind==='fuel'&&e.meta.ignited));assert.equal(weaponFeedback(w,s.time).recovery,0);
 assert.ok(weaponCue('fuel',{weapon:'fuel',ignited:true}).gain>weaponCue('fuel',{weapon:'fuel',count:1}).gain);
}
for(const id of ['gun','rocket','ricochet','saw','scatter','seeker','tailgun','crossfire']){
 const s=createCampaignFixture();s.p.yaw=0;const w={id,rank:1,cooldown:0};s.weapons=[w];
 const e={x:s.p.x,z:s.p.z+8,hp:100};s.grid.rebuild([e]);
 tickWeapons(s,s.grid,e,8,0);const f=s.combatFX.find(q=>q.muzzle&&q.owner===id);
 assert.ok(f&&s.shots.length,id);assert.ok(s.shots.every(b=>Math.hypot(b.x-f.x,b.z-f.z)<1e-8),id);
 assert.ok(Math.hypot(f.x-s.p.x,f.z-s.p.z)>.05,id);assert.ok(Math.abs(projectileHeight(s.shots[0])-f.y)<1e-8);assert.ok(effectSegments(f).length>=1);
 assert.ok(s.shots.every(b=>s.roadSession.road.contains(b)),id);
 const m=weaponMounts(s.weapons,chassis(s.p.chassisId))[0],pose=ballisticPose(m,s);
 if(!m.fixed){assert.ok(pose.fixed);assert.ok(Number.isFinite(pose.yawOffset))}
}
{
 const s=createCampaignFixture(),w={id:'weapon-sentry',rank:1,cooldown:0},v=weaponStats(w.id,1,s.stats);
 activateNew(s,s.grid,w,v,'sentry');const q=s.sentries[0],e={x:q.x+1,z:q.z,hp:500};s.grid.rebuild([e]);
 tickSentries(s,s.grid,.1);assert.equal(e.hp,500);
 tickSentries(s,s.grid,.21);assert.equal(e.hp,500-v.damage);assert.equal(q.cooldown,v.sentryFireInterval);
 assert.ok(s.combatFX.some(f=>f.muzzle));
 tickSentries(s,s.grid,v.sentryFireInterval+.001);assert.equal(e.hp,500-v.damage*2);
 tickSentries(s,s.grid,v.life);assert.equal(s.sentries.length,0);
 assert.ok(v.life<v.interval);assert.ok(weaponStats('weapon-sentry',8,baseStats).sentryFireInterval<v.sentryFireInterval);
 assert.equal(weaponStats('gun-nest',1,baseStats).sentryFireInterval,.5);
}
{
 const s=createCampaignFixture(),w={id:'weapon-machine-gun',rank:1,cooldown:0,volleys:9};s.weapons=[w];const e={x:s.p.x+5,z:s.p.z,hp:100};s.grid.rebuild([e]);tickWeapons(s,s.grid,e,5,0);
 assert.equal(w.reloading,true);w.cooldown*=.5;s.combatFX=[];const m=weaponMounts(s.weapons,chassis(s.p.chassisId))[0],pose=ballisticPose(m,s);
 assert.ok(pose.parts.find(p=>p.role==='mount').y>m.parts.find(p=>p.role==='mount').y);
 tickWeapons(s,s.grid,e,5,w.cooldown+.001);assert.equal(w.reloading,false);
}
{
 const s=createCampaignFixture(),w={id:'weapon-machine-gun',rank:1,cooldown:0};s.weapons=[w];const e={x:s.p.x,z:s.p.z+.1,hp:100};
 s.grid.rebuild([e]);tickWeapons(s,s.grid,e,.1,0);assert.equal(s.shots[0].x,s.p.x);assert.equal(s.shots[0].z,s.p.z);
 const count=w.volleys;s.shots=Array.from({length:1000},()=>({}));w.cooldown=0;s.audioEvents=[];tickWeapons(s,s.grid,e,.1,0);assert.equal(w.volleys,count);assert.equal(s.audioEvents.length,0);
}
console.log('Fuel ignition/recharge and motion gating, mount charge feedback, base muzzle origins and aiming, sentry setup/concentrated fire and upgrade previews passed');





