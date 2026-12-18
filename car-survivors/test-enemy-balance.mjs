import assert from 'node:assert/strict';
import {enemyTypes,spawnEnemy} from './director.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {rulesFor} from './stages.mjs';
import {contact} from './ramming.mjs';
import {tickAbility} from './enemy-abilities.mjs';
import {tickBossAttack,tickBossProjectiles} from './boss-attacks.mjs';
import {bossDefs} from './boss-patterns.mjs';
import {tickRearPursuit,pursuitSpeed} from './enemy-pursuit.mjs';
import {tickHazards} from './stage-hazards.mjs';
import {snapshot} from './benchmark.mjs';
// Previous authored values are fixed baselines, not computed from current content.
const previous={car:[5,10],bike:[9,7],truck:[3.5,18],interceptor:[7,12],elite:[6.5,22],boss:[4.5,30],armored:[3.8,20],charger:[8,16],repairer:[5.5,8],jammer:[5,10],bomber:[6,12],warden:[5,26],overlord:[5.5,30]};
assert.deepEqual(Object.keys(enemyTypes).sort(),Object.keys(previous).sort());
const hpBefore={car:2,bike:1,truck:9,interceptor:4,elite:12,boss:22,armored:18,charger:6,repairer:8,jammer:10,bomber:5,warden:16,overlord:22};
for(const [kind,hp] of Object.entries(hpBefore))assert.equal(enemyTypes[kind].hp,hp*1.25);
for(const mode of ['normal','high-speed','inverted']){
 const s=createCampaignFixture(123,null,{},rulesFor('gridlock',mode));
 for(const [kind,[speed,damage]] of Object.entries(previous)){
  assert.equal(enemyTypes[kind].speed,speed*1.25*.85,kind);
  assert.equal(enemyTypes[kind].contact,damage*2,kind);
  s.enemies=[];s.time=0;
  assert.ok(spawnEnemy(s,kind,82,118,1));
  const e=s.enemies[0];assert.equal(e.maxHP,hpBefore[kind]*1.25*s.stats.threat*s.rules.pressure);assert.equal(e.speed,speed*1.25*.85*s.stats.threat*s.rules.speed);
  assert.equal(e.contact,damage*2*.65,'opening contact scaling');
  s.enemies=[];s.time=300;assert.ok(spawnEnemy(s,kind,82,118,1));
  const late=s.enemies[0];assert.equal(late.contact,damage*2,'full contact scaling');
  s.p.hp=100;s.invuln=0;s.shield=0;s.stats.armor=0;s.stats.impactResistance=0;
  contact(s,late,1/60);assert.equal(s.p.hp,100-damage*2);
 }
}
// Defenses still apply once, and incoming damage accounting survives revival.
{
 const s=createCampaignFixture(),e={kind:'car',x:s.p.x,z:s.p.z,hp:10,contact:20};
 s.stats.armor=3;s.stats.impactResistance=.25;
 contact(s,e,1/60);assert.equal(s.p.hp,88);
 contact(s,e,1/60);assert.equal(s.p.hp,88,'invulnerability');
 s.invuln=0;s.shield=1;contact(s,e,1/60);assert.equal(s.p.hp,88);assert.equal(s.shield,0);
 s.invuln=0;s.p.hp=2;s.stats.revival=1;contact(s,e,1/60);assert.equal(s.p.hp,50);
 assert.deepEqual(s.metrics.enemyDamage['car:contact'],{attempts:4,accepted:3,rawDamage:60,hpLost:14});
 const recorded=snapshot(s);s.invuln=0;contact(s,e,1/60);assert.equal(recorded.enemyDamage['car:contact'].attempts,4);
}
for(const [kind,damage] of [['bomber',30],['warden',52]]){
 const s=createCampaignFixture(),e={kind,x:s.p.x,z:s.p.z,hp:100,abilityCooldown:0};
 tickAbility(s,e,.01);tickAbility(s,e,1);assert.equal(s.p.hp,100-damage);
 assert.equal(s.metrics.enemyDamage[kind+':bomb'].hpLost,damage);
}
assert.equal(bossDefs.warden.damage,28);assert.equal(bossDefs.overlord.damage,32);
assert.equal(bossDefs.boss.damage,48);assert.equal(bossDefs.boss.followDamage,40);
{
 const s=createCampaignFixture(),e={kind:'warden',x:s.p.x,z:s.p.z,hp:100,bossCooldown:0};
 tickBossAttack(s,e,.01);tickBossProjectiles(s,1.35);assert.equal(s.p.hp,72);
 assert.equal(s.metrics.enemyDamage['warden:artillery'].hpLost,28);assert.equal(s.metrics.bossDamage,28);
}
{
 const s=createCampaignFixture(),e={kind:'overlord',x:s.p.x,z:s.p.z,hp:100,bossCooldown:0};
 tickBossAttack(s,e,.01);tickBossProjectiles(s,.86);assert.equal(s.p.hp,68);
 assert.equal(s.metrics.enemyDamage['overlord:missile'].hpLost,32);
}
{
 const s=createCampaignFixture();
 s.hazards=[{kind:'debris',radius:4,x:s.p.x,z:s.p.z,phase:0}];tickHazards(s,.1);
 assert.equal(s.p.hp,94);assert.equal(s.metrics.hazardDamage,6);assert.equal(s.metrics.enemyDamage,undefined);
}
for(const cap of [8,12,18]){
 const p={x:0,z:0,yaw:0,velocity:cap};
 for(const [kind,d] of Object.entries(enemyTypes)){
  const e={kind,x:0,z:-30,hp:100,speed:d.speed};
  for(let i=0;i<190;i++)tickRearPursuit(e,p,1/60,cap);
  assert.ok(Math.abs(pursuitSpeed(e)-Math.max(d.speed,cap*1.02))<1e-8);
  e.bossRecovery=1;assert.equal(pursuitSpeed(e),d.speed);
 }
}
console.log('Enemy balance: all 13 roster values, three modes, opening/full contact, protection and revival, bomb/artillery/missile damage, unchanged hazards, 102% cap and damage attribution passed');
// Simultaneous specialist and boss threats share the same invulnerability window;
// doubling damage must not introduce bypasses for overlapping attack sources.
{
 const s=createCampaignFixture(),p=s.p;
 const bomber={kind:'bomber',x:p.x,z:p.z,hp:100,abilityCooldown:0};
 const boss={kind:'overlord',x:p.x,z:p.z,hp:100,bossCooldown:0};
 const traffic={kind:'car',x:p.x,z:p.z,hp:100,contact:20};
 tickAbility(s,bomber,.01);tickBossAttack(s,boss,.01);
 s.shield=1;tickBossProjectiles(s,.85);
 assert.equal(s.shield,0);assert.equal(p.hp,100);
 tickAbility(s,bomber,1);contact(s,traffic,1/60);
 assert.equal(p.hp,100,'shared protection against simultaneous attacks');
 assert.equal(s.metrics.enemyDamage['overlord:missile'].accepted,1);
 assert.equal(s.metrics.enemyDamage['bomber:bomb'].accepted,0);
 assert.equal(s.metrics.enemyDamage['car:contact'].accepted,0);
 s.invuln=0;tickBossProjectiles(s,.32);
 assert.equal(p.hp,68,'next missile lands after protection expires');
 assert.equal(s.metrics.damageTaken,32);
}
console.log('Overlapping enemy attacks preserve shared shield and invulnerability behavior');
