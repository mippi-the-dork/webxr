import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {dropXP,collectXP,xpRequired} from './xp.mjs';
import {dropReward,collectCrates,dismissReward} from './rewards.mjs';
import {dropPickup,tickPickups,applyPickup,BLAST_RADIUS} from './pickups.mjs';
import {checkLevel,choose} from './upgrades.mjs';
import {effectRadius} from './combat-vfx.mjs';

// XP attraction radius is independent of the fixed supply/crate radii.
{
 const s=createCampaignFixture();const {x,z}=s.p;s.build.magnet=30;
 dropXP(s,x+10,z,2);dropPickup(s,x+10,z,'scrap');
 dropReward(s,{x:x+10,z,xp:3,crate:true});
 collectXP(s,1/60);tickPickups(s,1/60);collectCrates(s);
 assert.ok(s.drops.every(d=>d.attracted));
 assert.equal(s.crates.length,1);assert.equal(s.pickups.length,1);
 applyPickup(s,'vacuum');assert.equal(s.crates.length,1);assert.equal(s.pickups.length,1);
 s.p.x=x+8;tickPickups(s,1/60);collectCrates(s);
 assert.equal(s.crates.length,0);assert.equal(s.pickups.length,0);assert.ok(s.reward);
 assert.ok(dismissReward(s));
}
// Large arrivals can purchase multiple consecutive levels without losing XP.
{
 const s=createCampaignFixture();const raw=xpRequired(1)+xpRequired(2)+xpRequired(3)+1;
 dropXP(s,s.p.x,s.p.z,raw);collectXP(s,1/60);
 checkLevel(s);
 while(s.pending.length){assert.ok(choose(s,s.pending[0]));}
 assert.equal(s.level,4);assert.equal(s.xp,1);
 assert.equal(s.metrics.rawDropped,raw);assert.equal(s.metrics.rawCollected,raw);
 assert.equal(s.metrics.creditedXP,raw);
}
// Effect origin and blast hit boundary use the same world coordinates.
{
 const s=createCampaignFixture();const x=s.p.x+2,z=s.p.z;
 const enemy=(offset,kind='car')=>({x:x+offset,z,hp:200,kind,crate:kind==='boss'});
 s.enemies=[enemy(BLAST_RADIUS),enemy(BLAST_RADIUS+.01),enemy(60,'boss'),enemy(8,'elite')];
 dropPickup(s,x,z,'blast');tickPickups(s,1/60);
 assert.deepEqual(s.enemies.map(e=>e.hp),[100,200,200,100]);
 const blast=s.effects.at(-1);assert.equal(blast.x,x);assert.equal(blast.z,z);
 assert.equal(blast.radius,BLAST_RADIUS);assert.equal(effectRadius(blast),0);
 assert.equal(effectRadius({...blast,life:blast.total/2}),BLAST_RADIUS/2);
 assert.equal(effectRadius({...blast,life:0}),BLAST_RADIUS);
 dropPickup(s,x,z,'freeze');tickPickups(s,1/60);
 assert.deepEqual(s.enemies.map(e=>e.frozen),[6,6,2.1,3.9]);
 const freeze=s.effects.at(-1);assert.equal(freeze.x,x);assert.equal(freeze.radius,60);
 assert.equal(effectRadius({...freeze,life:0}),60);
}
console.log('XP progression, crate and supply isolation, pickup wave origin and extent passed');
