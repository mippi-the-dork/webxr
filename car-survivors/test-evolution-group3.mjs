import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {weaponStats} from './weapon-data.mjs';
import {tickWeapons,tickShots} from './weapons.mjs';
import {activateSpecial,tickZones,tickShield} from './combat-effects.mjs';
import {plantThunderNode,interceptFortressShot} from './evolved-systems.mjs';
import {orbitPoint} from './deployable-art.mjs';
import {hit} from './stats.mjs';
const fixture=id=>{const s=createCampaignFixture();s.weapons=[{id,rank:1,cooldown:0}];s.ranks={[id]:1};s.enemies=[];s.grid.rebuild([]);return s};
const enemy=(s,dx,dz,hp=1000)=>({x:s.p.x+dx,z:s.p.z+dz,hp});
function add(s,...es){s.enemies=es;s.grid.rebuild(es)}
{
 const s=fixture('weapon-life-circuit'),w=s.weapons[0],e=enemy(s,1,0,2);add(s,e);tickWeapons(s,s.grid,e,1,0);assert.equal(w.reserve,.24);assert.equal(s.p.hp,s.stats.hp);
 s.p.hp-=5;add(s);tickWeapons(s,s.grid,null,Infinity,.1);assert.equal(w.reserve,0);assert.equal(s.p.hp,s.stats.hp-5+.24);
}
{
 const s=fixture('weapon-bloodsteel'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);s.p.yaw=0;s.p.hp-=20;
 add(s,...[1,2,3].map(x=>enemy(s,x,0,1)));activateSpecial(s,s.grid,w,v,'cleaver');assert.equal(w.bloodCharge,3);assert.equal(s.p.hp,s.stats.hp-20);
 add(s);activateSpecial(s,s.grid,w,v,'cleaver');assert.equal(w.bloodCharge,3);add(s,enemy(s,2,0));activateSpecial(s,s.grid,w,v,'cleaver');assert.equal(w.bloodCharge,0);assert.equal(s.p.hp,s.stats.hp-20);assert.equal(s.repairBlades.length,1);tickZones(s,s.grid,.2);assert.equal(s.p.hp,s.stats.hp-20+v.recovery);assert.equal(s.repairBlades.length,0);
}
{
 const s=fixture('weapon-aegis'),e=enemy(s,2,0);add(s,e);tickShield(s,0);hit(s,10);tickZones(s,s.grid,.01);assert.equal(e.hp,996);tickZones(s,s.grid,.01);assert.equal(e.hp,996);
 s.shield=1;s.invuln=0;hit(s,10);tickZones(s,s.grid,.01);assert.equal(e.hp,992);
 s.shield=1;s.invuln=0;hit(s,10,e);assert.ok(s.aegisBarrier);s.invuln=0;hit(s,10,e);assert.equal(s.shield,0);assert.equal(s.aegisBarrier,null);assert.equal(s.p.hp,s.stats.hp);s.invuln=0;hit(s,10,e);assert.ok(s.p.hp<s.stats.hp);
}
{
 const s=fixture('weapon-fortune'),e=enemy(s,2,0);add(s,e);tickWeapons(s,s.grid,e,2,0);const b=s.shots[0];Object.assign(b,{x:e.x,z:e.z});s.shots=[b];tickShots(s,s.grid,0);assert.equal(s.scrap,0);assert.ok(b.tags.has(e));
 b.life=b.totalLife*.4;tickShots(s,s.grid,0);assert.equal(s.scrap,1);b.hits.clear();tickShots(s,s.grid,0);assert.equal(s.scrap,1);
}
for(const id of ['thunder','black-thunder']){
 const s=fixture(id),w=s.weapons[0],v=weaponStats(id,1,s.stats);
 const a=enemy(s,-3,0),b=enemy(s,3,0),e=enemy(s,0,0),outside=enemy(s,0,5);add(s,e,outside);
 plantThunderNode(s,w,v,a);plantThunderNode(s,w,v,b);plantThunderNode(s,w,v,enemy(s,0,0));tickZones(s,s.grid,.01);
 assert.equal(e.hp,1000-v.damage*.35);assert.equal(outside.hp,1000);
 if(id==='black-thunder'){assert.ok(e.frozen>0);tickZones(s,s.grid,.5);assert.equal(e.frozen,0);assert.ok(e.hp<1000-v.damage*.7);}
 for(let i=0;i<30;i++)plantThunderNode(s,w,v,enemy(s,i*2,0));assert.ok(s.thunderNodes.length<=v.nodeCap);tickZones(s,s.grid,v.nodeLife+.1);assert.equal(s.thunderNodes.length,0);
}
{
 const s=fixture('weapon-absolute-zero'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);s.p.yaw=0;
 activateSpecial(s,s.grid,w,v,'cryo');const c=s.coldCorridors[0],e={x:(c.a.x+c.b.x)/2,z:(c.a.z+c.b.z)/2,hp:1000};add(s,e);tickZones(s,s.grid,.01);assert.ok(e.frozen>0);e.frozen=0;tickZones(s,s.grid,.2);assert.equal(e.frozen,0);
}
{
 const s=fixture('weapon-fortress'),v=weaponStats('weapon-fortress',1,s.stats),q=orbitPoint(s.p,v,s.time,0);s.fortressReady=Array(v.count).fill(100);s.fortressReady[0]=0;
 assert.equal(interceptFortressShot(s,{x:q.x-3,z:q.z},{x:q.x+3,z:q.z}),true);assert.equal(interceptFortressShot(s,{x:q.x-3,z:q.z},{x:q.x+3,z:q.z}),false);
}
for(const [id,key] of [['life-circuit','recoveryCap'],['bloodsteel','recovery'],['fortune','scrapCap'],['thunder','nodeCap'],['black-thunder','shatterDamage'],['absolute-zero','coldWidth'],['fortress','interceptRadius']])assert.ok(weaponStats(id,11,fixture(id).stats)[key]>weaponStats(id,1,fixture(id).stats)[key],id);
console.log('Evolution group 3: reserves, kill charge, shield reactions, return harvest, bounded linked nodes, frost recovery and drone interception passed');

// Network node count increases coverage, not overlapping initial blast damage.
for(const id of ['thunder','black-thunder']){
 const s=fixture(id),w=s.weapons[0],v=weaponStats(id,1,s.stats);
 const a=enemy(s,2,0),b=enemy(s,3,0),c=enemy(s,4,0);s.enemies=[a,b,c];s.grid.rebuild(s.enemies);
 tickWeapons(s,s.grid,a,2,0);
 assert.ok(s.thunderNodes.length>1);for(const e of s.enemies)assert.equal(e.hp,1000-v.damage,id+' overlapping strike');
}




