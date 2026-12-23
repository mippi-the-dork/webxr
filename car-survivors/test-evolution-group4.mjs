import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {weaponStats} from './weapon-data.mjs';
import {tickWeapons,tickShots} from './weapons.mjs';
import {tickZones,activateSpecial} from './combat-effects.mjs';
import {tickRearEmitters,tickNitroWrath,missileReservations,packTarget} from './evolution-traffic.mjs';
import {contact} from './ramming.mjs';
const fixture=id=>{const s=createCampaignFixture();s.weapons=[{id,rank:1,cooldown:0}];s.ranks={[id]:1};s.enemies=[];s.grid.rebuild([]);return s};
const enemy=(s,dx,dz,hp=1000)=>({x:s.p.x+dx,z:s.p.z+dz,hp,mass:1,yaw:0});
function add(s,...es){s.enemies=es;s.grid.rebuild(es)}
{
 const s=fixture('weapon-rear-reaper'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);s.p.velocity=8;s.p.yaw=0;
 tickWeapons(s,s.grid,null,Infinity,0);assert.equal(s.rearEmitters.length,1);const first=s.rearEmitters[0];s.p.yaw=Math.PI/2;w.cooldown=0;tickWeapons(s,s.grid,null,Infinity,0);assert.equal(s.rearEmitters.length,1);
 const fired=[];tickRearEmitters(s,v.emitterDelay*.5,(...a)=>fired.push(a));assert.equal(fired.length,0);tickRearEmitters(s,v.emitterDelay,(...a)=>fired.push(a));assert.equal(fired.length,Math.ceil(v.count/2));assert.ok(fired.every(a=>a[5]===first));assert.equal(s.rearEmitters.length,0);
}
{
 const s=fixture('weapon-nitro-wrath'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);s.p.velocity=12;s.p.yaw=0;s.boosting=true;const impact=enemy(s,0,1),behind=enemy(s,0,4),side=enemy(s,4,1);add(s,impact,behind,side);
 tickNitroWrath(s,v.wrathThreshold+.1);assert.ok(w.wrathCharge>=v.wrathThreshold);assert.equal(contact(s,side,.01),false);assert.ok(w.wrathCharge>=v.wrathThreshold);assert.equal(contact(s,impact,.01),true);assert.equal(w.wrathCharge,0);assert.ok(behind.hp<1000);assert.equal(side.hp,1000);
}
{
 const s=fixture('weapon-chain-gang'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats),lead=enemy(s,8,0),other=enemy(s,4,2);add(s,lead,other);
 activateSpecial(s,s.grid,w,v,'harpoon');assert.equal(s.chainGroups[0].lead,lead);tickZones(s,s.grid,.1);assert.ok(lead.kx<0&&other.kx>0);lead.hp=0;tickZones(s,s.grid,.1);assert.equal(s.chainGroups.length,0);
}
{
 const s=fixture('weapon-black-ice'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);activateSpecial(s,s.grid,w,v,'oil');const z=s.zones[0],e={x:z.x,z:z.z,hp:1000,yaw:0};add(s,e);tickZones(s,s.grid,.1);assert.ok(e.oilTimer>0);assert.equal(e.kx,undefined);tickZones(s,s.grid,v.cureDelay);assert.ok(Math.abs(e.kx)>0);const impulse=e.kx;tickZones(s,s.grid,.1);assert.equal(e.kx,impulse);
}
{
 const s=fixture('weapon-iron-curtain'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);s.p.yaw=0;
 tickWeapons(s,s.grid,null,Infinity,0);assert.equal(s.shots.length,2*v.count);assert.equal(s.shots.filter(b=>b.vx>0).length,v.count);assert.equal(w.cooldown,v.curtainSpacing);
 for(let i=1;i<v.curtainVolleys;i++)tickWeapons(s,s.grid,null,Infinity,v.curtainSpacing);assert.equal(s.shots.length,2*v.count*v.curtainVolleys);assert.equal(w.cooldown,v.interval);
}
{
 const s=fixture('weapon-hellhound'),v=weaponStats('weapon-hellhound',1,s.stats),es=[enemy(s,3,0),enemy(s,4,0),enemy(s,5,0),enemy(s,6,0),enemy(s,7,0)];add(s,...es);
 tickWeapons(s,s.grid,es[0],3,0);tickShots(s,s.grid,0);const claims=missileReservations(s.shots);assert.equal(new Set(s.shots.map(b=>b.target)).size,v.count);
 const b=s.shots[0],old=b.target;old.hp=0;assert.notEqual(packTarget(b,s.grid,claims),old);assert.equal(b.retargets,v.retargets-1);
}
for(const [id,key] of [['rear-reaper','emitterSpacing'],['nitro-wrath','wrathCapacity'],['chain-gang','tetherLife'],['black-ice','iceWidth'],['iron-curtain','curtainVolleys'],['hellhound','retargets']])assert.notEqual(weaponStats(id,11,fixture(id).stats)[key],weaponStats(id,1,fixture(id).stats)[key],id);
console.log('Evolution group 4: path emitters, successful-ram charge, tethers, cured ice, paired curtains and distributed missile locks passed');



