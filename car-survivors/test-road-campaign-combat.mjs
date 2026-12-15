import assert from 'node:assert/strict';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const legacy=create(123,null,{},rulesFor('gridlock'));assert.equal(legacy.roadSession,undefined);
const dead=create(123,null,{},rulesFor('dead-end'),{authoredRoad:true,manualEncounters:true});assert.equal(dead.roadSession,undefined);
for(const stage of ['scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true}),session=s.roadSession;assert.ok(session);
 assert.equal(s.props.length,0);assert.equal(s.roadObstacles.length,0);
 s.started=true;s.invuln=100;s.weapons=[];s.ranks={};
 for(const kind of ['car','truck','interceptor','boss']){
  const d=enemyTypes[kind],e={kind,size:d.size*VEHICLE_SCALE,hp:d.hp,maxHP:d.hp,crate:!!d.crate,xp:d.xp,speed:d.speed,velocity:0,yaw:0,kx:6,kz:4};
  const pos=session.spawn(e,s.enemies);assert.ok(pos);Object.assign(e,pos);s.enemies.push(e);
 }
 for(let i=0;i<240;i++){
  step(s,{x:Math.cos(i/60),y:Math.sin(i/60),boost:false},1/60);
  assert.ok(session.road.contains(s.p,vehicleClearance(s.p)));
  for(const e of s.enemies)assert.ok(session.road.contains(e,vehicleClearance(e)));
 }
 assert.ok(s.time>3.9);assert.equal(s.enemies.length,4);assert.ok(session.stats().fieldCount>0);
 const boss=s.enemies.find(e=>e.kind==='boss');boss.hp=0;
 step(s,{x:1,y:0,boost:false},1/60);
 assert.equal(s.enemies.length,3);assert.equal(s.kills,1);assert.equal(s.crates.length,1);
}
console.log('FF15.2 opt-in authored combat movement passed');

import {choose} from './upgrades.mjs';
import {dismissReward} from './rewards.mjs';
import {freshProfile,settle,saveProfile,loadProfile} from './profile.mjs';
import {dropXP} from './xp.mjs';
// A controlled reward-to-persistence sequence through the actual campaign step.
for(const stage of ['scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true});
 const input={x:0,y:0,boost:false},dt=1/60;
 s.started=true;s.invuln=100;
 dropXP(s,s.p.x,s.p.z,5);step(s,input,dt);
 assert.equal(s.metrics.rawDropped,5);assert.equal(s.metrics.rawCollected,5);
 assert.equal(s.drops.length,0);assert.equal(s.level,2);assert.ok(s.pending.includes('gun'));
 const frozen=s.time;step(s,input,dt);assert.equal(s.time,frozen);
 assert.ok(choose(s,'gun'));assert.equal(s.ranks.gun,2);assert.equal(s.pending.length,0);
 // Set the recipe prerequisites explicitly rather than simulate hundreds of random upgrades.
 s.weapons[0].rank=8;s.ranks.gun=8;s.ranks.velocity=5;s.time=301;
 const d=enemyTypes.boss;
 s.enemies.push({kind:'boss',x:s.p.x,z:s.p.z,size:d.size*VEHICLE_SCALE,hp:0,maxHP:d.hp,crate:true,xp:1,speed:d.speed,velocity:0,yaw:0});
 step(s,input,dt);
 assert.equal(s.kills,1);assert.equal(s.enemies.length,0);assert.equal(s.crates.length,0);
 assert.equal(s.metrics.rawDropped,6);assert.equal(s.metrics.rawCollected,6);
 assert.ok(s.reward?.advanced);assert.equal(s.weapons[0].id,'bulletstorm');assert.equal(s.ranks.velocity,undefined);
 const rewardTime=s.time;step(s,input,dt);assert.equal(s.time,rewardTime);assert.ok(dismissReward(s));
 s.time=s.rules.duration-dt/2;step(s,input,dt);assert.ok(s.victory,stage+' victory');
 const p=freshProfile();p.scrap=100;p.stage=stage;
 const earned=settle(p,s);assert.ok(earned>0);assert.equal(p.scrap,100+earned);
 assert.equal(p.runs,1);assert.equal(p.wins,1);assert.equal(p.kills,1);assert.equal(p.stageRecords[stage].wins,1);
 assert.ok(p.advanced.includes('bulletstorm'));assert.ok(p.discovered.includes('bulletstorm'));
 assert.equal(p.achievements.maxLevel,2);assert.equal(p.history[0].stage,stage);
 assert.equal(settle(p,s),0);assert.equal(p.scrap,100+earned);assert.equal(p.runs,1);
 const data=new Map(),storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null};
 assert.ok(saveProfile(storage,p));const loaded=loadProfile(storage);
 for(const key of ['scrap','runs','wins','kills','stage','stageRecords','vehicleRecords','achievements','history','advanced','discovered','unlocked','weaponUnlocks','challenges'])assert.deepEqual(loaded[key],p[key],stage+' persisted '+key);
}
console.log('FF15.7d all-map XP, upgrade, evolution, victory and profile settlement passed');
