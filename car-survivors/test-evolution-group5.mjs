import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {weaponStats} from './weapon-data.mjs';
import {tickWeapons,tickShots} from './weapons.mjs';
import {tickZones} from './combat-effects.mjs';
import {activateNew,specialTrigger,tickWreckMarks} from './new-combat.mjs';
import {hit} from './stats.mjs';
const fixture=id=>{const s=createCampaignFixture();s.weapons=[{id,rank:1,cooldown:0}];s.ranks={[id]:1};s.enemies=[];s.grid.rebuild([]);return s};
const enemy=(s,dx,dz,hp=1000)=>({x:s.p.x+dx,z:s.p.z+dz,hp,mass:1,yaw:0});
function add(s,...es){s.enemies=es;s.grid.rebuild(es)}
{
 const s=fixture('weapon-asphalt-reaper'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);s.travelDelta=v.interval;tickWeapons(s,s.grid,null,Infinity,0);assert.equal(s.asphaltDiscs.length,1);const d=s.asphaltDiscs[0],e=enemy(s,0,0);add(s,e);
 tickZones(s,s.grid,.02);assert.equal(e.hp,1000-v.damage);tickZones(s,s.grid,.02);assert.equal(e.hp,1000-v.damage);assert.ok(s.roadSession.road.contains(d));for(let i=0;i<200;i++)tickZones(s,s.grid,.02);assert.equal(s.asphaltDiscs.length,0);
}
{
 const s=fixture('weapon-overcharge'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);s.p.velocity=12;const e=enemy(s,2,0);add(s,e);
 tickWeapons(s,s.grid,e,2,v.interval);assert.ok(w.activeField);const f=w.activeField,initial=f.radius;tickZones(s,s.grid,.1);assert.ok(f.radius>initial&&e.hp<1000);assert.equal(specialTrigger(s,w,v,'charge',1),false);assert.equal(w.charge,0);
 s.p.velocity=0;tickZones(s,s.grid,.1);assert.equal(s.overchargeFields.length,0);assert.equal(specialTrigger(s,w,v,'charge',1),false);
}
{
 const s=fixture('weapon-payback'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats),attacker=enemy(s,8,0),closer=enemy(s,-3,0);add(s,attacker,closer);
 s.shield=1;hit(s,8,attacker);assert.equal(w.debt,undefined);s.invuln=0;s.stats.armor=2;hit(s,10,attacker);assert.equal(w.debt,8);
 tickWeapons(s,s.grid,closer,3,v.debtDelay/2);assert.equal(s.shots.length,0);tickWeapons(s,s.grid,closer,3,v.debtDelay);assert.equal(s.shots.length,1);assert.ok(s.shots[0].vx>0);assert.equal(s.shots[0].damage,v.damage+8*v.debtRatio);assert.equal(w.debt,0);
 s.invuln=0;hit(s,30,attacker);assert.equal(w.debt,v.debtCap);attacker.hp=0;tickWeapons(s,s.grid,closer,3,v.debtDelay);assert.equal(s.shots.length,2);assert.ok(s.shots[1].vx<0);
}
{
 const s=fixture('weapon-mass-extinction'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats),root=enemy(s,0,0);add(s,root);activateNew(s,s.grid,w,v,'mark');const budget=root.wreckMark.budget,others=Array.from({length:10},(_,i)=>enemy(s,1+i*.2,1));root.hp=0;add(s,root,...others);tickWreckMarks(s,s.grid,.01);
 const tagged=others.filter(e=>e.wreckMark);assert.equal(tagged.length,v.markBudget);assert.equal(budget.remaining,0);assert.ok(tagged.every(e=>e.wreckMark.generations===v.markGenerations-1&&e.wreckMark.damage<v.damage));for(const e of tagged)e.hp=0;tickWreckMarks(s,s.grid,.01);assert.equal(others.filter(e=>e.wreckMark).length,0);
}
{
 const s=fixture('weapon-singularity'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);activateNew(s,s.grid,w,v,'vortex');const anchor=s.singularities[0],e={x:anchor.x+1,z:anchor.z,hp:1000};add(s,e);tickZones(s,s.grid,.1);assert.ok(e.kx<0);assert.equal(e.hp,1000);assert.ok(s.roadSession.road.contains(anchor));tickZones(s,s.grid,v.anchorLife);assert.equal(e.hp,1000-v.damage);assert.equal(s.singularities.length,0);
}
{
 const s=fixture('weapon-sunburst'),w=s.weapons[0],v=weaponStats(w.id,1,s.stats);tickWeapons(s,s.grid,null,Infinity,0);assert.equal(s.sunburstQueues.length,1);assert.equal(s.shots.length,0);
 tickShots(s,s.grid,0);assert.ok(s.shots.every(q=>q.kind==='sun-flare'));const slow=s.shots[0];tickShots(s,s.grid,v.waveSpacing);const fast=s.shots.find(q=>q.kind==='sun-spark');assert.ok(fast&&Math.hypot(fast.vx,fast.vz)>Math.hypot(slow.vx,slow.vz)&&fast.pierce>slow.pierce);
 tickShots(s,s.grid,v.waveSpacing);assert.equal(s.sunburstQueues.length,0);
}
for(const [id,key] of [['asphalt-reaper','discCount'],['overcharge','fieldDuration'],['payback','debtCap'],['mass-extinction','markGenerations'],['singularity','anchorSpeed'],['sunburst','waveCount']])assert.ok(weaponStats(id,11,fixture(id).stats)[key]>weaponStats(id,1,fixture(id).stats)[key],id);
console.log('Evolution group 5: road disc travel, sustained charge, actual-damage debt, finite marked propagation, moving collapse and staged flare waves passed');



