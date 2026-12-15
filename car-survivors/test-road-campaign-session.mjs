import assert from 'node:assert/strict';
import {createAuthoredRoadSession} from './road-campaign-session.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const rows=[];
assert.equal(createAuthoredRoadSession('dead-end',{size:.72}),null);
for(const id of ['scrap-city','terminal','gridlock','training','final']){
 const player={size:.72,chassisId:'outlaw',hp:100},session=createAuthoredRoadSession(id,player,{random:()=>.5});
 session.initialize();assert.ok(session.road.contains(player,vehicleClearance(player)));
 const enemies=[];
 for(const kind of ['car','bike','truck','interceptor','boss']){
  const d=enemyTypes[kind],e={kind,size:d.size*VEHICLE_SCALE,hp:d.hp,crate:!!d.crate,speed:d.speed,velocity:0,yaw:0};
  const pos=session.spawn(e,enemies);assert.ok(pos,id+'/'+kind);Object.assign(e,pos);enemies.push(e);
 }
 assert.equal(session.canRetire(enemies[4]),false);assert.equal(session.canRetire(enemies[0]),true);
 let traveled=0;
 for(let i=0;i<240;i++){
  const x=player.x,z=player.z;session.drive({x:Math.cos(i/60),y:Math.sin(i/60)},1/60,12);traveled+=Math.hypot(player.x-x,player.z-z);
  session.recycle(enemies);session.update(enemies,1/60);
  for(const e of [player,...enemies])assert.ok(session.road.contains(e,vehicleClearance(e)));
 }
 assert.ok(traveled>0);assert.equal(enemies.length,5);assert.equal(enemies[4].hp,enemyTypes.boss.hp);
 assert.ok(session.stats().fieldCount>0);rows.push({id,traveled,fields:session.stats().fieldCount});
}
console.log('FF15 authored road session '+JSON.stringify(rows));
