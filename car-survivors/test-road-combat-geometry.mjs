import assert from 'node:assert/strict';
import {create} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {combatPoint,combatInside} from './road-combat-geometry.mjs';
import {activateNew,tickSentries} from './new-combat.mjs';
import {activateSpecial,tickZones,tickShield} from './combat-effects.mjs';
import {layFuelTrail,selectFuelVisualTrails,fuelVisuals,fuelFootprints,trailLights,FUEL_CAP,FUEL_VISUAL_CAP} from './fuel-trail.mjs';
import {tickBossAttack,tickBossProjectiles} from './boss-attacks.mjs';
import {tickShots} from './weapons.mjs';
assert.throws(()=>create(123,null,{},{...rulesFor('dead-end'),stage:'unknown-stage'}),/Unknown authored campaign stage/);
for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true}),road=s.roadSession.road,p=s.p;
 const outside={x:road.bounds.x0-20,z:road.bounds.z0-20};
 assert.equal(combatInside(s,outside.x,outside.z),false);
 const target=combatPoint(s,outside.x,outside.z,.3);assert.ok(road.contains(target,.3));
 const v={count:2,life:3,damage:1,radius:2,speed:12,interval:1.4,burnDamage:1,burnDuration:1};
 activateNew(s,s.grid,{id:'weapon-sentry'},v,'sentry');assert.equal(s.sentries.length,2);assert.ok(s.sentries.every(q=>road.contains(q)));
 activateSpecial(s,s.grid,{id:'weapon-oil'},v,'oil');activateSpecial(s,s.grid,{id:'weapon-mortar'},v,'mortar',outside);assert.equal(s.zones.length,4);assert.ok(s.zones.every(q=>road.contains(q)));
 const fuel={id:'weapon-fuel',fuelPose:{x:p.x-1,z:p.z,yaw:p.yaw}};assert.ok(layFuelTrail(s,fuel,v));assert.ok(s.fuelTrails.every(q=>road.contains(q,.3)));
 const boss={kind:'boss',hp:10,x:p.x,z:p.z,bossCooldown:0};tickBossAttack(s,boss,1/60);assert.ok(s.bossWarnings.length>=1&&s.bossWarnings.length<=3);assert.ok(s.bossWarnings.every(q=>road.contains(q)));
 s.bossShots=[{...outside,vx:0,vz:0,life:2,damage:1}];tickBossProjectiles(s,1/60);assert.equal(s.bossShots.length,0);
 const boundary=road.boundary.segments.find(q=>{const dx=q.b.x-q.a.x,dz=q.b.z-q.a.z,l=Math.hypot(dx,dz);return l>1&&road.contains({x:(q.a.x+q.b.x)/2-dz/l*.5,z:(q.a.z+q.b.z)/2+dx/l*.5},.01)});
 // Lifecycle checks run independently of enemy movement and the director.
 const shield={id:'weapon-shield',rank:1};s.weapons=[shield];tickShield(s,1/60);
 assert.ok(s.shield>0,stage+' shield initialization');s.shield=0;s.shieldTimer=.01;tickShield(s,.02);assert.ok(s.shield>0,stage+' shield recharge');
 for(let i=0;i<240;i++){s.time+=1/60;tickZones(s,s.grid,1/60);tickSentries(s,s.grid,1/60)}
 assert.equal(s.zones.length,0,stage+' zone expiration');assert.equal(s.fuelTrails.length,0,stage+' fuel expiration');assert.equal(s.sentries.length,0,stage+' sentry expiration');
 assert.ok(boundary);const dx=boundary.b.x-boundary.a.x,dz=boundary.b.z-boundary.a.z,l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
 s.shots=[{x:(boundary.a.x+boundary.b.x)/2+nx*.5,z:(boundary.a.z+boundary.b.z)/2+nz*.5,vx:-nx*10,vz:-nz*10,kind:'ricochet',life:2,radius:.7,pierce:1,hits:new Set()}];
 tickShots(s,s.grid,.1,82,118);assert.equal(s.shots.length,1);assert.ok(road.contains(s.shots[0],.01));assert.ok(s.shots[0].vx*nx+s.shots[0].vz*nz>0);
}
console.log('FF15.2b authored road combat geometry passed');

 // Shared selection must preserve the prior independently selected rendering outputs.
 {
 const s=create(123,null,{},rulesFor('gridlock'),{authoredRoad:true}),p=s.p;
 s.fuelTrails=Array.from({length:FUEL_CAP},(_,i)=>({x:p.x+(i%90)-45,z:p.z+Math.floor(i/90)-40,life:i%11===0?0:3,total:6,radius:1.5,source:'fuel',id:i}));
 s.enemies=[{x:p.x,z:p.z,hp:10,size:1,burning:{life:2}}];
 const reference=[];for(let i=s.fuelTrails.length-1;i>=0&&reference.length<FUEL_VISUAL_CAP;i--){const q=s.fuelTrails[i];if(q.life>0&&(q.x-p.x)**2+(q.z-p.z)**2<65**2)reference.push(q)}
 const selected=selectFuelVisualTrails(s);assert.equal(selected.length,FUEL_VISUAL_CAP);assert.deepEqual(selected,reference);
 const original=s.fuelTrails.slice();
 assert.deepEqual(fuelVisuals(s,selected),fuelVisuals(s));assert.deepEqual(fuelFootprints(s,selected),fuelFootprints(s));assert.deepEqual(trailLights(s,3,selected),trailLights(s));
 assert.deepEqual(s.fuelTrails,original);assert.equal(fuelVisuals(s,selected).length,selected.length+2);
 p.x+=200;assert.equal(selectFuelVisualTrails(s).length,0);
 p.x-=200;for(const q of s.fuelTrails)q.life=0;assert.equal(selectFuelVisualTrails(s).length,0);
 console.log('FF15.7r shared fuel rendering selection, ordering, cap and fresh visibility passed');
 }

import {advanceCombatProjectile} from './road-combat-geometry.mjs';
// Non-ricochet shots retain free travel, including outside the road.
for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
 const s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true});
 const b={kind:'gun',x:s.p.x,z:s.p.z,vx:100,vz:50};const q=advanceCombatProjectile(s,b,10);
 assert.deepEqual(q.point,{x:b.x+1000,z:b.z+500});assert.equal(q.contacts.length,0);assert.ok(!s.roadSession.road.contains(q.point));
}
console.log('FF15.8g.3 shared projectile geometry preserves ordinary projectile travel');

// Geometry-dependent combat must not silently reactivate a retired ring.
{
 const s=create(123,null,{},rulesFor('gridlock'),{manualEncounters:true}),road=s.roadSession.road,p=s.p;
 const standalone={roadRuntime:road,p};
 assert.deepEqual(combatPoint(standalone,p.x,p.z),combatPoint(s,p.x,p.z));
 assert.equal(combatInside(standalone,p.x,p.z),true);
 assert.throws(()=>combatPoint({p},p.x,p.z),/Combat requires authored road geometry/);
 assert.throws(()=>combatInside({},0,0),/Combat requires authored road geometry/);
 assert.throws(()=>advanceCombatProjectile({}, {kind:'ricochet',x:0,z:0,vx:1,vz:1},1),/Combat requires authored road geometry/);
 assert.deepEqual(advanceCombatProjectile({}, {kind:'gun',x:0,z:0,vx:1,vz:2},1).point,{x:1,z:2});
}
console.log('Authored combat context, standalone runtime and missing geometry contracts passed');





