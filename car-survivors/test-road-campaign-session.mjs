import assert from 'node:assert/strict';
import {createAuthoredRoadSession} from './road-campaign-session.mjs';
import {roadSpawnVisible} from './road-spawn.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {enemyTypes} from './director.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
const rows=[];
assert.equal(createAuthoredRoadSession('unknown-stage',{size:.72}),null);
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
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

 // Exercise the campaign relocation service itself, retaining identity and reward state.
for(const id of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const player={size:.72,chassisId:'outlaw',hp:100},session=createAuthoredRoadSession(id,player,{random:()=>.5});
 session.initialize();
 const far=session.road.map.graph.nodes.filter(n=>session.road.contains(n,4)).sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z))[0];
 assert.ok(far,id+' distant fixture');
 const make=(kind,trafficId)=>({...far,kind,trafficId,size:enemyTypes[kind].size*VEHICLE_SCALE,hp:3,maxHP:enemyTypes[kind].hp,xp:25,crate:!!enemyTypes[kind].crate,speed:enemyTypes[kind].speed,velocity:0,yaw:0,visualYaw:-2,rearPressure:1,rearSpeedCap:12,chargeYaw:1,chargeTime:1});
 const boss=make('boss',42),ordinary=make('car',43),group=[boss,ordinary];
 assert.ok(session.isDistant(boss)&&session.isDistant(ordinary),id+' distant candidates');
 const q=session.recycle(group);assert.equal(q.moved,2,id+' relocated both');
 assert.equal(group.length,2);assert.equal(group[0],boss);assert.equal(group[1],ordinary);
 for(const e of group){
  assert.equal(e.hp,3);assert.equal(e.maxHP,enemyTypes[e.kind].hp);assert.equal(e.xp,25);
  assert.equal(e.crate,!!enemyTypes[e.kind].crate);assert.equal(e.visualYaw,e.yaw);assert.equal(e.rearPressure,0);assert.equal(e.rearSpeedCap,0);assert.equal(e.chargeTime,0);assert.equal(e.chargeYaw,undefined);
  assert.ok(session.road.contains(e,vehicleClearance(e)));
  assert.ok(!roadSpawnVisible(session.view(),e,vehicleClearance(e),48));
 }
 assert.equal(boss.trafficId,42);assert.equal(ordinary.trafficId,43);
 assert.equal(session.canRetire(boss),false);
 assert.ok(Math.hypot(boss.x-ordinary.x,boss.z-ordinary.z)>vehicleClearance(boss)+vehicleClearance(ordinary));
 assert.equal(session.recycle(group).moved,0);
}
console.log('FF15.7c all-map campaign relocation identity, visibility and boss persistence passed');
