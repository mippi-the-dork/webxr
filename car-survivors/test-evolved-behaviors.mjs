import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {weaponStats} from './weapon-data.mjs';
import {activateSpecial,tickZones} from './combat-effects.mjs';
import {activateNew,tickSentries,SENTRY_CAP} from './new-combat.mjs';
import {createRailWave,advanceRailWave,chevronEnds,waveContains} from './rail-wave.mjs';
import {effectSegments} from './combat-vfx.mjs';
import {deployableParts} from './deployable-art.mjs';
import {layFuelTrail,trailRadius} from './fuel-trail.mjs';
import {buildRoadGraph} from './road-graph.mjs';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function fixture(){const s=createCampaignFixture();s.enemies=[];s.grid.rebuild([]);return s}
{
 // Controlled junction: straight ahead wins over a perpendicular branch.
 const graph=buildRoadGraph([{id:'main',points:[{x:0,z:0},{x:10,z:0},{x:20,z:0}]},{id:'branch',points:[{x:10,z:0},{x:10,z:10}]}]);
 const road={map:{graph},nearestCenterline:()=>({edge:0,t:0}),clearInteriorMotion:()=>true};
 const s={p:{x:0,z:0},roadRuntime:road},v={radius:50,waveSpeed:24,waveWidth:2,damage:10};
 const w=createRailWave(s,v,'dead-rail',0);let maxZ=0;
 for(let i=0;i<150&&w.remaining>0;i++)advanceRailWave(s,w,1/60,q=>{maxZ=Math.max(maxZ,Math.abs(q.z))});
 assert.ok(Math.abs(w.x-20)<1e-5);assert.equal(maxZ,0);assert.equal(w.remaining,0);
}
{
 const s=fixture(),road=s.roadSession.road,v=weaponStats('dead-rail',1,s.stats),high=weaponStats('dead-rail',11,s.stats);
 assert.ok(high.waveWidth>v.waveWidth&&high.waveSpeed>v.waveSpeed);
 const q=road.nearestCenterline(s.p),edge=road.map.graph.edges[q.edge],a=road.map.graph.nodes[edge.a],b=road.map.graph.nodes[edge.b];
 Object.assign(s.p,q.point,{yaw:Math.atan2(b.x-a.x,b.z-a.z)});
 activateSpecial(s,s.grid,{id:'dead-rail'},v,'rail',null);
 const w=s.railWaves[0],e={x:w.x+w.dx*2,z:w.z+w.dz*2,hp:1000};
 s.enemies=[e];s.grid.rebuild([e]);
 for(let i=0;i<180&&s.railWaves.length;i++){tickZones(s,s.grid,1/60);assert.ok(road.contains(w,.15))}
 assert.equal(s.railWaves.length,0);assert.equal(e.hp,1000-v.damage);
 const wave={x:0,z:0,dx:1,dz:0,width:2},ends=chevronEnds(0,0,1,0,2);
 assert.ok(ends.every(p=>waveContains(wave,p)));assert.ok(!waveContains(wave,{x:1.5,z:0}));
 assert.equal(effectSegments({kind:'dead-rail',shape:'chevron',x:0,z:0,angle:0,radius:2,life:.1,total:.1}).length,4);
}
{
 const s=fixture(),road=s.roadSession.road,v=weaponStats('gun-nest',1,s.stats);
 for(let i=0;i<3;i++)activateNew(s,s.grid,{id:'weapon-gun-nest'},v,'sentry');
 assert.equal(s.sentries.length,2);assert.equal(new Set(s.sentries.map(q=>q.formation)).size,2);
 for(const q of s.sentries){assert.ok(road.contains(q,.8));for(const other of s.sentries)if(other!==q)assert.ok(dist(q,other)>=3.39)}
 const first=s.sentries[0],enemy={x:first.x,z:first.z,hp:1000};s.grid.rebuild([enemy]);
 tickSentries(s,s.grid,.01);assert.ok(enemy.hp<1000);assert.ok(Number.isFinite(first.turretYaw));
 const before=first.yaw;first.cooldown=0;tickSentries(s,s.grid,.01);assert.ok(Math.abs(first.yaw-before)<=.051);
 assert.ok(deployableParts('sentry',first,1).some(q=>q.yawOffset!==undefined));
 for(let i=0;i<30;i++)activateNew(s,s.grid,{id:'weapon-gun-nest'},v,'sentry');
 assert.ok(s.sentries.length<=SENTRY_CAP);
 tickSentries(s,s.grid,60);assert.equal(s.sentries.length,0);
 activateNew(s,s.grid,{id:'weapon-sentry'},weaponStats('weapon-sentry',1,s.stats),'sentry');assert.ok(!s.sentries[0].mobile);
}
{
 const s=fixture(),v=weaponStats('demolition',1,s.stats),target={x:s.p.x+3,z:s.p.z,hp:1000};s.grid.rebuild([target]);
 activateSpecial(s,s.grid,{id:'weapon-demolition'},v,'mortar',target);
 assert.equal(s.zones.length,v.count);assert.ok(s.zones.every((q,i)=>q.guide===target&&(!i||q.life>s.zones[i-1].life)));
 const first=s.zones[0],old={x:first.x,z:first.z};target.x+=1;tickZones(s,s.grid,.05);assert.ok(dist(first,old)>0);assert.ok(dist(first,old)<=.601);
 target.hp=0;const frozen={x:first.x,z:first.z};tickZones(s,s.grid,.05);assert.ok(dist(first,frozen)<1e-7);
}
{
 const s=fixture(),v=weaponStats('weapon-furnace',1,s.stats),w={id:'weapon-furnace'};layFuelTrail(s,w,v);s.p.z+=3;assert.ok(layFuelTrail(s,w,v));const q=s.fuelTrails[0],old={x:q.x,z:q.z},radius=trailRadius(q);tickZones(s,s.grid,.1);assert.ok(q.drift&&dist(q,old)>0&&trailRadius(q)>radius);
}
console.log('Dead Rail junction, range, single-hit and geometry; War Convoy slots, aim, cap and expiration; Demolition Rain guidance; Fire Bird drift passed');






