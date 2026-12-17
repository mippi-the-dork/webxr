import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {rulesFor} from './stages.mjs';
import {bossDefs,planBossAttack,clipBossRay,VOLLEY_SPEED,VOLLEY_LIFE,VOLLEY_HIT_RADIUS} from './boss-patterns.mjs';
import {tickBossAttack,tickBossProjectiles,BOSS_WARNING_CAP,BOSS_SHOT_CAP} from './boss-attacks.mjs';
import {volleyWarnings,warningShapes} from './combat-vfx.mjs';
import {abilitySpeed,tickAbility,moveCommittedAbility} from './enemy-abilities.mjs';
import {pursuitSpeed,tickRearPursuit} from './enemy-pursuit.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {stageEvents} from './stage-encounters.mjs';
import {encounters,tickDirector} from './director.mjs';
const fresh=()=>createCampaignFixture(123,null,{},rulesFor('gridlock'));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function fixture(kind,expected){
 const s=fresh(),road=s.roadSession.road,g=road.map.graph;
 for(const a of g.nodes)for(const b of g.nodes){
  if(dist(a,b)<12||dist(a,b)>24||!road.contains(a,4)||!road.contains(b,2))continue;
  if(clipBossRay(road,a,b).blocked)continue;
  Object.assign(s.p,{x:b.x,z:b.z,yaw:Math.atan2(b.x-a.x,b.z-a.z),velocity:0});
  const e={kind,x:a.x,z:a.z,hp:100,maxHP:100,size:1.2,speed:5,yaw:s.p.yaw,bossCooldown:0,abilityCooldown:0};
  const plan=planBossAttack(s,e);if(plan.length!==expected)continue;
  s.enemies=[e];return {s,e,road};
 }
 assert.fail('No road fixture for '+kind+' / '+expected);
}
{
 const {s,e,road}=fixture('overlord',3),plan=planBossAttack(s,e);
 assert.deepEqual(plan.map(q=>q.life),[.85,1.17,1.49]);
 tickBossAttack(s,e,.01);assert.equal(s.bossWarnings.length,3);assert.equal(s.metrics.bossPatterns,1);assert.equal(abilitySpeed(e),0);
 const original={x:e.x,z:e.z};tickAbility(s,e,.1);assert.ok(!e.warning);
 assert.ok(moveCommittedAbility(road,e,.1,vehicleClearance(e)));assert.deepEqual({x:e.x,z:e.z},original);
 const rays=volleyWarnings(s);assert.equal(rays.length,3);
 for(const ray of rays){assert.equal(ray.width,2*VOLLEY_HIT_RADIUS);assert.ok(dist({x:ray.x1,z:ray.z1},{x:ray.x2,z:ray.z2})<=VOLLEY_SPEED*VOLLEY_LIFE+1e-8)}
 s.invuln=100;tickBossProjectiles(s,.84);assert.equal(s.metrics.bossMissiles||0,0);
 tickBossProjectiles(s,.01);assert.equal(s.metrics.bossMissiles,1);assert.equal(s.bossWarnings.length,2);assert.ok(e.bossWindup);
 const first=s.bossShots[0];assert.ok(dist(first,e)<1e-6,'new shot moves only for residual time');
 assert.ok(Math.abs(first.vx-Math.cos(plan[0].angle)*VOLLEY_SPEED)<1e-8);
 tickBossProjectiles(s,.31);assert.equal(s.metrics.bossMissiles,1);
 tickBossProjectiles(s,.01);assert.equal(s.metrics.bossMissiles,2);assert.equal(volleyWarnings(s).length,1);
 tickBossProjectiles(s,.32);assert.equal(s.metrics.bossMissiles,3);assert.equal(volleyWarnings(s).length,0);
 assert.equal(e.bossWindup,false);assert.equal(e.bossRecovery,bossDefs.overlord.recovery);
 e.rearPressure=1;e.rearSpeedCap=12;assert.equal(pursuitSpeed(e),5);assert.equal(abilitySpeed(e),.55);
 tickRearPursuit(e,s.p,.1,12);assert.ok(e.rearPressure<1);
 tickAbility(s,e,.1);assert.ok(!e.warning);
 e.bossCooldown=0;tickBossAttack(s,e,.1);assert.equal(s.bossWarnings.length,0,'recovery gate');
}
{
 const {s,e}=fixture('warden',3);const plan=planBossAttack(s,e);
 assert.ok(plan[0].life<plan[1].life&&plan[1].life<plan[2].life);
 assert.ok(plan.every((q,i)=>plan.slice(0,i).every(p=>dist(p,q)>=bossDefs.warden.radius)));
 tickBossAttack(s,e,.01);const rings=warningShapes(s);assert.equal(rings.length,3);assert.ok(rings.every(r=>r.kind==='artillery'&&r.radius===bossDefs.warden.radius));
 const start=s.p.hp;tickBossProjectiles(s,1.34);assert.equal(s.p.hp,start);
 tickBossProjectiles(s,.01);assert.equal(s.metrics.bossArtillery,1);assert.equal(s.p.hp,start-bossDefs.warden.damage);
 s.invuln=0;Object.assign(s.p,{x:plan[1].x,z:plan[1].z});tickBossProjectiles(s,.55);assert.equal(s.metrics.bossArtillery,2);assert.equal(s.p.hp,start-2*bossDefs.warden.damage);
 s.invuln=0;Object.assign(s.p,{x:plan[2].x+20,z:plan[2].z});tickBossProjectiles(s,.55);assert.equal(s.metrics.bossArtillery,3);assert.equal(s.p.hp,start-2*bossDefs.warden.damage);
 assert.equal(e.bossRecovery,bossDefs.warden.recovery);
}
{
 const {s,e}=fixture('boss',3),plan=planBossAttack(s,e);assert.equal(plan[0].life,plan[1].life);
 assert.ok(plan.slice(0,2).every(q=>dist(q,s.p)>q.radius));assert.ok(plan[2].life>plan[0].life);assert.ok(dist(plan[0],plan[1])>plan[0].radius+plan[1].radius);
 tickBossAttack(s,e,.01);assert.equal(warningShapes(s).length,2);assert.ok(warningShapes(s).every(q=>q.kind==='bracket'));
 const hp=s.p.hp;tickBossProjectiles(s,1.15);assert.equal(s.metrics.bossArtillery,2);assert.equal(s.p.hp,hp,'center escape lane remains safe through the first pair');assert.equal(warningShapes(s).length,1);assert.ok(warningShapes(s)[0].progress<1e-8);
 Object.assign(s.p,{x:plan[0].x,z:plan[0].z});tickBossProjectiles(s,.9);assert.equal(s.metrics.bossArtillery,3);assert.equal(s.p.hp,hp,'move into cleared lane to evade follow-up');
 Object.assign(s.p,{x:plan[2].x,z:plan[2].z});e.bossCooldown=0;e.bossRecovery=0;tickBossAttack(s,e,.01);Object.assign(s.p,{x:plan[0].x,z:plan[0].z});tickBossProjectiles(s,1.15);assert.equal(s.p.hp,hp-bossDefs.boss.damage);
}
{
 const {s,e,road}=fixture('overlord',3);tickBossAttack(s,e,.01);s.invuln=100;tickBossProjectiles(s,.85);
 e.frozen=1;tickBossProjectiles(s,.01);assert.equal(s.bossWarnings.length,0);assert.equal(s.metrics.bossMissiles,1);assert.equal(e.bossWindup,false);assert.ok(s.bossShots.length>0,'launched missiles survive interruption');
 const first=s.bossShots[0];assert.ok(road.contains(first));
 e.frozen=0;e.bossCooldown=0;e.bossRecovery=0;tickBossAttack(s,e,.01);
 e.recycledAt=10;e.bossWindup=false;e.bossRecovery=0;tickBossProjectiles(s,.02);assert.equal(s.bossWarnings.length,0);assert.equal(e.bossRecovery,0,'stale warning cannot alter new relocation state');
}
{
 const {s,e}=fixture('overlord',3);
 s.bossWarnings=Array.from({length:BOSS_WARNING_CAP-2},()=>({kind:'artillery'}));
 tickBossAttack(s,e,.1);assert.equal(s.bossWarnings.length,BOSS_WARNING_CAP-2);assert.ok(!e.bossWindup);
 s.bossWarnings=[];s.bossShots=Array.from({length:BOSS_SHOT_CAP-2},()=>({life:1}));tickBossAttack(s,e,.1);assert.equal(s.bossWarnings.length,0);
}
// Test continuous clipping across a real interior island, not just outside endpoints.
{
 const s=createCampaignFixture(),road=s.roadSession.road,nodes=road.map.graph.nodes;let pair=null;
 for(const a of nodes){for(const b of nodes){
  if(dist(a,b)<15||dist(a,b)>100||!road.contains(a,1)||!road.contains(b,1))continue;
  const q=clipBossRay(road,a,b);if(q.blocked&&dist(q.end,b)>3){pair={a,b};break}
 }if(pair)break}
 assert.ok(pair,'cross-island shot fixture');
 const {a,b}=pair;Object.assign(s.p,{x:b.x,z:b.z});const hp=s.p.hp;
 const shot={x:a.x,z:a.z,vx:b.x-a.x,vz:b.z-a.z,life:2,damage:20};s.bossShots=[shot];tickBossProjectiles(s,1);
 assert.equal(s.bossShots.length,0);assert.equal(s.p.hp,hp,'missile cannot tunnel across road gaps');assert.ok(dist(shot,b)>3);
}
{
 const {s,e}=fixture('overlord',3),shot={x:e.x,z:e.z,vx:Math.sin(e.yaw)*VOLLEY_SPEED,vz:Math.cos(e.yaw)*VOLLEY_SPEED,life:.1,damage:16};
 s.bossShots=[shot];tickBossProjectiles(s,1);assert.equal(s.bossShots.length,0);assert.ok(dist(e,shot)<=2.3+1e-7,'lifetime bounds movement');
}
for(const id of ['dead-end','scrap-city','gridlock','final']){
 const s=createCampaignFixture(123,null,{},rulesFor(id)),events=stageEvents(s,encounters),index=events.findIndex(q=>q.kind==='boss');assert.ok(index>=0,id+' scheduled heavy artillery');
 s.time=events[index].time;s.eventCycle=0;s.eventIndex=index;s.spawn=100;tickDirector(s,0,82,118);
 assert.ok(s.enemies.some(e=>e.kind==='boss'&&e.crate));assert.equal(s.eventIndex,index+1);
}
console.log('Boss patterns: staggered missiles and walking artillery, twin bracket escape, recovery, freeze/relocation, atomic caps, swept boundary/lifetime and scheduled reward encounters passed');

// A narrow shoulder cannot fit the bracket: one announced centered impact
// replaces the entire pair rather than compressing its safe gap.
{
 const s=fresh(),road=s.roadSession.road;let found=false;
 for(const seg of road.boundary.segments){
  const dx=seg.b.x-seg.a.x,dz=seg.b.z-seg.a.z,len=Math.hypot(dx,dz);if(len<2)continue;
  for(const side of [-1,1]){
   const p={x:(seg.a.x+seg.b.x)/2-dz/len*side*2.5,z:(seg.a.z+seg.b.z)/2+dx/len*side*2.5,yaw:Math.atan2(dx,dz),velocity:0};
   if(!road.contains(p,vehicleClearance(s.p)))continue;
   Object.assign(s.p,p);const plan=planBossAttack(s,{kind:'boss',x:p.x,z:p.z,hp:20});
   if(plan.length===1){assert.ok(dist(plan[0],p)<1e-7);found=true;break}
  }
  if(found)break;
 }
 assert.ok(found,'narrow road fallback fixture');
}
// Run the real campaign step, including preparation, shared navigation and
// attack resolution, for each boss. They must hold position, recover and resume.
{
 const {step}=await import('./sim.mjs');
 for(const kind of ['warden','overlord','boss']){
  const {s,e,road}=fixture(kind,3);s.started=true;s.invuln=100;s.weapons=[];s.ranks={};
  // Give the barrage priority for this controlled encounter.
  e.abilityCooldown=100;let windupFrames=0,recoveryFrames=0,after=0,prior={x:e.x,z:e.z};
  for(let i=0;i<360;i++){
   const wasWindup=e.bossWindup;
   step(s,{x:0,y:0,boost:false},1/60);
   assert.ok(road.contains(e,vehicleClearance(e)));
   if(wasWindup&&e.bossWindup){windupFrames++;assert.ok(dist(e,prior)<1e-8,'boss moved during locked attack');}
   if(e.bossRecovery>0)recoveryFrames++;
   if(!e.bossWindup&&!e.bossRecovery&&s.metrics.bossPatterns>0)after+=dist(e,prior);
   prior={x:e.x,z:e.z};
  }
  assert.ok(windupFrames>40&&recoveryFrames>40&&after>0,kind+' integrated phases');
  assert.ok(s.metrics.bossPatterns>0);
  console.log(kind+' campaign phases '+JSON.stringify({windupFrames,recoveryFrames,after:+after.toFixed(2),missiles:s.metrics.bossMissiles||0,artillery:s.metrics.bossArtillery||0}));
 }
}
