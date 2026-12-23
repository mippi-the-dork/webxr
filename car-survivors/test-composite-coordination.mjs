import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {weaponStats,rankDescription} from './weapon-data.mjs';
import {weaponUpgradePreview} from './item-help.mjs';
import {tickWeapons,tickShots} from './weapons.mjs';
import {tickZones} from './combat-effects.mjs';
import {tickSentries,tickWreckMarks} from './new-combat.mjs';
import {contact} from './ramming.mjs';
import {weaponFeedback} from './weapon-feedback.mjs';
import {composites} from './composite-data.mjs';
const f=(id,rank=1)=>{const s=createCampaignFixture();s.weapons=[{id,rank,cooldown:0}];s.ranks={[id]:rank};s.enemies=[];s.grid.rebuild([]);s.engine='running';s.p.yaw=0;return {s,w:s.weapons[0],v:weaponStats(id,rank,s.stats)}};
const e=(s,x,z,hp=1000)=>({x:s.p.x+x,z:s.p.z+z,hp,mass:1,yaw:0});
const add=(s,...es)=>{s.enemies=es;s.grid.rebuild(es)};
const tick=(s,dt=0)=>tickWeapons(s,s.grid,null,Infinity,dt);
{
 const {s,w,v}=f('weapon-road-hammer');s.travelDelta=v.chargeDistance;s.boosting=false;tick(s);assert.equal(w.hammerCharge,v.chargeDistance);assert.equal(s.compositeFronts?.length||0,0);s.travelDelta=0;s.boosting=true;tick(s);assert.equal(s.compositeFronts.length,1);assert.equal(w.hammerCharge,0);const target=e(s,0,1);add(s,target);tickZones(s,s.grid,.05);assert.ok(target.hp<1000);const hp=target.hp;tickZones(s,s.grid,.05);assert.equal(target.hp,hp);
}
{
 const {s,w,v}=f('weapon-crosswind');tick(s);assert.equal(s.shots.length,2*v.count);assert.ok(s.shots.every(b=>b.radius<1));assert.ok(w.crosswindPending);assert.ok(s.combatFX.some(e=>e.kind==='crosswind-corridor'&&e.radius===v.corridorWidth));assert.equal(weaponFeedback(w,s.time).recovery,1);const b=s.shots.find(b=>b.vx>0),target=e(s,1,0);add(s,target);b.x=target.x;b.z=target.z;tickShots(s,s.grid,0);assert.ok(target.kz<0);const before=s.shots.length;tick(s,v.convergenceDelay);assert.equal(w.crosswindPending,null);assert.equal(s.shots.length,before+2*v.count);
}
{
 const {s,w,v}=f('weapon-kill-switch');const a=e(s,0,2),b=e(s,0,4),c=e(s,0,6);add(s,a,b,c);tick(s);assert.ok(a.wreckMark?.triggerOnly);a.hp=0;tickWreckMarks(s,s.grid,0);assert.equal(b.hp,1000);tick(s,v.markDelay);assert.ok(b.hp<1000&&c.hp<1000);assert.ok(!b.wreckMark&&!c.wreckMark);assert.equal(w.killPending,null);
}
{
 const {s,w,v}=f('weapon-siege-engine');const target=e(s,0,3);add(s,target);tick(s);assert.ok(w.siegePending);assert.ok(s.sentries.every(q=>q.coordinated&&q.burst===0));tickSentries(s,s.grid,.01);assert.equal(target.hp,1000);const q=w.siegePending.escort;tick(s,v.lockDelay);assert.ok(target.hp<1000);assert.equal(q.burst,v.escortBurst);tickSentries(s,s.grid,.01);assert.equal(q.burst,v.escortBurst-1);
}
{
 const {s,w,v}=f('weapon-event-horizon');const a=e(s,0,3),b=e(s,1,4);add(s,a,b);tick(s);assert.ok(w.anchorMission);tick(s,.1);assert.ok(a.wreckMark?.triggerOnly);assert.ok(b.wreckMark?.triggerOnly);tick(s,v.anchorLife);assert.equal(w.anchorMission,null);assert.ok(s.combatFX.some(e=>e.kind==='singularity-collapse'));assert.ok(a.hp<1000&&b.hp<1000);assert.ok(!a.wreckMark&&!b.wreckMark);
}
{
 const {s,w,v}=f('weapon-redline');s.p.velocity=12;s.travelDelta=v.cruiseDistance;s.boosting=false;tick(s);assert.equal(w.redlinePhase,'boost');s.travelDelta=0;s.boosting=true;tick(s,v.boostCharge+.01);assert.equal(w.redlinePhase,'impact');const a=e(s,0,1),b=e(s,0,4);add(s,a,b);assert.equal(contact(s,a,.01),true);tick(s);assert.ok(w.redlineField);tick(s,.1);assert.ok(b.hp<1000);s.p.velocity=0;tick(s,.1);assert.equal(w.redlineField,null);
}
{
 const {s,w,v}=f('weapon-afterburn');tick(s);s.p.z+=v.stripSpacing+.1;w.cooldown=0;tick(s,.1);assert.ok(s.shots.every(b=>b.radius<1));const z=s.zones.find(z=>z.source===w.id);assert.ok(z?.ignited,'fresh rear strip ignites');assert.ok(s.combatFX.some(e=>e.kind==='afterburn-ignite'));assert.ok(s.fuelTrails.some(q=>q.source===w.id));assert.ok(z.burningUntil>0);const a=e(s,z.x-s.p.x,z.z-s.p.z);add(s,a);s.evolutionClock=z.burningUntil+.01;tickZones(s,s.grid,.1);assert.ok(Math.abs(a.kx||0)+Math.abs(a.kz||0)>0,'cooled strip slips');
}
{
 const {s,w,v}=f('final-verdict',8);const a=e(s,0,3),b=e(s,1,4);add(s,a,b);tick(s);assert.equal(w.anchorMission.phase,'designate');assert.equal(w.zonesRemaining,2);tick(s,v.lockDelay);assert.equal(w.anchorMission.phase,'gather');assert.ok(a.wreckMark?.triggerOnly);tick(s,v.anchorLife);assert.equal(w.anchorMission.phase,'collapse');assert.ok(w.anchorMission.eligible.length>0);assert.ok(!a.wreckMark&&!b.wreckMark);assert.ok(a.hp<1000);for(let i=0;w.anchorMission&&i<20;i++)tick(s,v.collapseSpacing+.01);assert.equal(w.anchorMission,null);assert.equal(w.zonesRemaining,1);tick(s,.36);assert.ok(w.anchorMission);assert.equal(w.anchorMission.phase,'designate');
}
for(const [id,rankKey,ocKey] of [['road-hammer','chargeDistance','reserveSlots'],['crosswind','pullImpulse','count'],['kill-switch','markDamage','linkBudget'],['siege-engine','escortDamage','escortBurst'],['event-horizon','anchorForce','count'],['redline','cruiseDistance','retention'],['afterburn','stripWidth','count'],['final-verdict','markDamage','zoneCount']]){
 const {s,w}=f(id);assert.notEqual(weaponStats(id,1,s.stats)[rankKey],weaponStats(id,6,s.stats)[rankKey]);assert.notEqual(weaponStats(id,6,s.stats)[ocKey],weaponStats(id,11,s.stats)[ocKey]);assert.ok(rankDescription(id,2).length>10);assert.ok(weaponUpgradePreview(id,s).length>0);tick(s);assert.equal(w.componentState,undefined);
}
{
 const {s,w,v}=f('road-hammer',11);s.travelDelta=v.chargeDistance*100;tick(s);assert.equal(w.hammerCharge,v.chargeDistance*v.reserveSlots);s.travelDelta=0;s.boosting=true;tick(s);assert.equal(s.compositeFronts.length,1);tick(s,0);assert.equal(s.compositeFronts.length,1);tickZones(s,s.grid,0);assert.equal(s.compositeFronts.length,1);
}
{
 const {s,w,v}=f('redline',11);s.p.velocity=0;s.travelDelta=v.cruiseDistance*2;tick(s);assert.equal(w.redlinePhase,'cruise');assert.equal(w.cruise||0,0);s.p.velocity=12;s.boosting=false;tick(s);assert.equal(w.redlinePhase,'boost');s.travelDelta=0;tick(s,v.phaseWindow+.1);assert.equal(w.redlinePhase,'cruise');assert.equal(w.cruise,v.cruiseDistance*v.retention);
}
{
 const {s,w,v}=f('siege-engine',11);const a=e(s,0,3),b=e(s,1,9);add(s,a,b);tick(s);assert.ok(w.siegePending.companions.length>0);assert.notEqual(w.siegePending.companions[0].target,w.siegePending.target);tick(s,v.lockDelay);assert.ok(s.sentries.filter(q=>q.burst>0).length>=2);
}
assert.equal(composites.length,8);
console.log('Eight composite controllers: coordinated triggers, collision, mark ownership, escort authorization, oil ignition, staged collapse and mechanic progression passed');

