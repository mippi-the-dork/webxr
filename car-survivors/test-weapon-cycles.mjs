import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {tickWeapons,tickShots} from './weapons.mjs';
import {weaponStats,allWeapons} from './weapon-data.mjs';
import {recipes} from './recipes.mjs';
import {weaponUpgradePreview} from './item-help.mjs';
import {weaponFeedback} from './weapon-feedback.mjs';
import {weaponMounts,ballisticPose} from './weapon-art.mjs';
import {chassis} from './chassis.mjs';
import {baseStats} from './stats.mjs';
import {eventPreset} from './audio/event-registry.mjs';
import {readFileSync} from 'node:fs';

const audit=readFileSync(new URL('./WEAPON-EVOLUTION-AUDIT.md',import.meta.url),'utf8');
for(const d of allWeapons)assert.ok(audit.includes('(`'+d.id+'`)'),d.id+' must be audited');
assert.equal(recipes.length,39);
function fixture(id,rank=1){
 const s=createCampaignFixture();s.weapons=[{id,rank,cooldown:0}];s.ranks={[id]:rank};
 const e={x:s.p.x+5,z:s.p.z,hp:100};s.grid.rebuild([e]);return {s,w:s.weapons[0],e};
}
{
 const {s,w,e}=fixture('gun');const v=weaponStats('weapon-machine-gun',1,s.stats);
 assert.equal(v.magazine,10);
 for(let i=0;i<v.magazine;i++){
  tickWeapons(s,s.grid,e,5,i?v.interval:0);
  assert.equal(s.shots.length,i+1);
  assert.equal(w.cooldown,i===9?v.reload:v.interval);
 }
 assert.equal((s.audioEvents||[]).filter(e=>e.kind==='gun-reload').length,1);
 assert.equal(weaponFeedback(w,s.time).recovery,1);
 tickWeapons(s,s.grid,e,5,v.reload*.5);assert.equal(s.shots.length,10);
 tickWeapons(s,s.grid,e,5,v.reload*.5+.001);assert.equal(s.shots.length,11);
 s.grid.rebuild([]);w.cooldown=0;const count=w.volleys;tickWeapons(s,s.grid,null,Infinity,0);assert.equal(w.volleys,count);
 const high=weaponStats('weapon-machine-gun',8,baseStats);assert.ok(high.magazine>v.magazine&&high.reload<v.reload);
 assert.ok(eventPreset('weapon-machine-gun-reload'));assert.ok(weaponUpgradePreview('weapon-machine-gun',{...s,weapons:[]}).some(r=>r.label==='Volleys per magazine'));
}
{
 const {s,w,e}=fixture('weapon-bulletstorm');const v=weaponStats(w.id,1,s.stats);
 tickWeapons(s,s.grid,e,5,0);assert.equal(s.shots.length,v.count);
 const primary=s.shots[0];s.shots=[primary];primary.x=e.x;primary.z=e.z;tickShots(s,s.grid,0);
 assert.equal(e.hp,100-v.damage);assert.equal(s.shots.length,3);assert.equal(s.audioEvents.filter(e=>e.kind==='gun-split').length,1);
 const children=s.shots.slice(1);assert.ok(children.every(b=>b.source==='bulletstorm'&&b.splitDamage===0&&b.hits.has(e)&&b.pierce===0));
 assert.ok(children.every(b=>Math.abs(b.damage-v.damage*v.splitDamage)<1e-8));assert.notEqual(children[0].vz,children[1].vz);
 tickShots(s,s.grid,0);assert.equal(e.hp,100-v.damage);assert.equal(s.shots.length,3);
 const other={x:children[0].x+children[0].vx*.05,z:children[0].z+children[0].vz*.05,hp:100};s.grid.rebuild([other]);s.shots=[children[0]];tickShots(s,s.grid,.05);
 assert.ok(other.hp<100);assert.equal(s.shots.length,0);assert.equal(v.magazine,0);
 assert.equal(s.metrics.weapons.bulletstorm.hits,2);
}
for(const [rank,barrels] of [[1,3],[8,4],[10,5]]){
 const {s,w}=fixture('weapon-buckshot-storm',rank);s.grid.rebuild([]);const v=weaponStats(w.id,rank,s.stats);
 tickWeapons(s,s.grid,null,Infinity,0);assert.equal(v.barrels,barrels);assert.equal(s.shots.length,barrels*v.count);
 const angles=s.shots.filter((_,i)=>i%v.count===Math.floor(v.count/2)).map(b=>Math.atan2(b.vz,b.vx));for(let i=1;i<angles.length;i++)assert.ok(Math.abs(Math.atan2(Math.sin(angles[i]-angles[i-1]),Math.cos(angles[i]-angles[i-1]))-2*Math.PI/barrels)<1e-6);
 const mount=weaponMounts(s.weapons,chassis(s.p.chassisId))[0],pose=ballisticPose(mount,s);assert.equal(pose.parts.filter(p=>p.role==='barrel').length,barrels);
 const phase=w.rotorPhase,vx=s.shots[0].vx,vz=s.shots[0].vz;tickWeapons(s,s.grid,null,Infinity,v.interval*.5);assert.ok(w.rotorPhase!==phase);assert.equal(s.shots[0].vx,vx);assert.equal(s.shots[0].vz,vz);
 tickWeapons(s,s.grid,null,Infinity,v.interval*.5+.001);assert.equal(s.shots.length,2*barrels*v.count);
 assert.notEqual(ballisticPose(mount,s).yawOffset,pose.yawOffset);
}
console.log('All arsenal entries audited; magazine/reload, splitting, rotating barrels and overclock progression passed');




