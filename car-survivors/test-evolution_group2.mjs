import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {weaponStats} from './weapon-data.mjs';
import {tickWeapons,tickShots,tickTraps} from './weapons.mjs';
import {tickZones,activateSpecial} from './combat-effects.mjs';
import {activateNew} from './new-combat.mjs';
import {mineLinkVisuals,effectSegments} from './combat-vfx.mjs';
import {baseStats} from './stats.mjs';
const fixture=id=>{const s=createCampaignFixture();s.weapons=[{id,rank:1,cooldown:0}];s.ranks={[id]:1};s.enemies=[];s.grid.rebuild([]);return s};
const enemy=(s,dx,dz)=>({x:s.p.x+dx,z:s.p.z+dz,hp:1000});
function add(s,...targets){s.enemies=targets;s.grid.rebuild(targets)}
{
 const s=fixture('weapon-rail-lance'),v=weaponStats('weapon-rail-lance',1,s.stats),front=enemy(s,0,5),rear=enemy(s,0,-5);s.p.yaw=0;add(s,front,rear);
 tickWeapons(s,s.grid,front,5,0);assert.equal(front.hp,1000);assert.ok(s.railWaves[0].straight);
 for(let i=0;i<20;i++)tickZones(s,s.grid,1/60);
 assert.equal(front.hp,1000-v.damage);assert.equal(rear.hp,1000);assert.ok(s.railWaves.every(w=>Math.abs(w.x-s.p.x)<1e-8));
}
{
 const s=fixture('weapon-inferno'),e=enemy(s,0,2);add(s,e);tickWeapons(s,s.grid,e,2,0);
 assert.ok(s.shots.length);const shot=s.shots[0];s.shots=[shot];Object.assign(shot,{x:e.x,z:e.z});tickShots(s,s.grid,0);
 assert.equal(s.fuelTrails.length,1);const p=s.fuelTrails[0],late=enemy(s,0,2);add(s,late);tickZones(s,s.grid,.1);assert.ok(late.hp<1000&&late.burning);assert.equal(p.source,'inferno');assert.equal(s.shots.length,0);
}
{
 const s=fixture('weapon-reactor'),road=s.roadSession.road,e=enemy(s,0,2);add(s,e);tickWeapons(s,s.grid,e,2,0);
 const b=s.shots[0];s.shots=[b];add(s);
 // Steer toward the nearest real boundary, start just inside.
 const nearest=road.nearestBoundary(s.p);const pt=nearest.point||nearest;const dx=pt.x-s.p.x,dz=pt.z-s.p.z,d=Math.hypot(dx,dz);
 Object.assign(b,{x:pt.x-dx/d*.4,z:pt.z-dz/d*.4,vx:dx/d*25,vz:dz/d*25,life:5});
 assert.ok(road.contains(b,.01));const budget=b.bounceBudget;tickShots(s,s.grid,.05);assert.equal(s.zones.length,1);assert.equal(b.bounceBudget,budget-1);
 const zone=s.zones[0],victim={x:zone.x,z:zone.z,hp:1000};add(s,victim);tickZones(s,s.grid,.1);assert.ok(victim.hp<1000);const hp=victim.hp;tickZones(s,s.grid,.1);assert.equal(victim.hp,hp);
}
{
 const s=fixture('weapon-minefield'),v=weaponStats('weapon-minefield',1,s.stats),m=(x,linkRange=v.linkRange,arm=0)=>({x:s.p.x+x,z:s.p.z,source:'minefield',life:10,arm,damage:v.damage,radius:2,linkRange});
 s.mines=[m(0),m(6),m(12),m(18,0),m(18,v.linkRange,1)];
 const e=enemy(s,0,0);add(s,e);assert.equal(mineLinkVisuals(s).length,2);tickTraps(s,s.grid,.01);assert.equal(s.mines.length,4);assert.ok(s.mines[0].chainDelay>0);tickTraps(s,s.grid,.13);assert.equal(s.mines.length,3);tickTraps(s,s.grid,.13);assert.equal(s.mines.length,2);assert.ok(s.mines.every(q=>q.chainDelay===undefined));assert.equal(e.hp,1000-v.damage);
}
{
 const s=fixture('weapon-shock-front'),v=weaponStats('shock-front',1,s.stats),near=enemy(s,2,0),far=enemy(s,9,0),outside=enemy(s,20,0);add(s,near,far,outside);
 activateSpecial(s,s.grid,s.weapons[0],v,'repulsor');assert.equal(near.hp,1000);tickZones(s,s.grid,.15);assert.equal(near.hp,1000-v.damage);assert.equal(far.hp,1000);assert.ok(near.kx>0);
 tickZones(s,s.grid,.4);assert.equal(far.hp,1000-v.damage);assert.equal(near.hp,1000-v.damage);tickZones(s,s.grid,1);assert.equal(s.shockFronts.length,0);assert.equal(outside.hp,1000);
}
{
 const s=fixture('weapon-chain-storm'),v=weaponStats('weapon-chain-storm',1,s.stats),es=[enemy(s,2,0),enemy(s,4,1),enemy(s,4,-1),enemy(s,7,2),enemy(s,7,-2)];add(s,...es);
 activateNew(s,s.grid,s.weapons[0],v,'chain');assert.ok(es.every(e=>e.hp===1000-v.damage));const first=es[0];assert.equal(s.combatFX.filter(f=>f.x===first.x&&f.z===first.z&&f.kind==='chain').length,2);
}
for(const [id,key,rank] of [['rail-lance','waveWidth',13],['inferno','patchLife',11],['reactor','bounceBudget',11],['minefield','linkRange',11],['shock-front','frontImpulse',11],['chain-storm','branchCount',11]])assert.ok(weaponStats(id,rank,baseStats)[key]>weaponStats(id,1,baseStats)[key],id);
console.log('Straight Rail Lance, remote incendiary patches, real-wall reactor discharges, armed mine chains, traveling shock front and branching chain storm passed');




