import assert from 'node:assert/strict';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const legacy=create(123,null,{},rulesFor('gridlock'));assert.equal(legacy.roadSession,undefined);
const dead=create(123,null,{},rulesFor('dead-end'),{authoredRoad:true,manualEncounters:true});assert.equal(dead.roadSession,undefined);
for(const stage of ['gridlock','final']){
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
