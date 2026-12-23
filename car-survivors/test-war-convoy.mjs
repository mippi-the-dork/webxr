import assert from 'node:assert/strict';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {tickWeapons} from './weapons.mjs';
import {tickSentries} from './new-combat.mjs';
import {weaponStats,allWeapons} from './weapon-data.mjs';
import {refresh} from './stats.mjs';
const s=createCampaignFixture();s.weapons=[{id:'weapon-gun-nest',rank:1,cooldown:0}];s.ranks={'weapon-gun-nest':1};refresh(s);
const w=s.weapons[0],v=weaponStats(w.id,1,s.stats),dt=1/60,road=s.roadSession.road;
assert.equal(allWeapons.find(q=>q.id==='thunder').name,'Constellation');
assert.ok(v.interval>=5);tickWeapons(s,s.grid,null,Infinity,dt);
const batch=[...s.sentries],origin=batch.map(q=>({x:q.x,z:q.z}));assert.equal(batch.length,v.count);
const a=batch[0],enemy={kind:'car',hp:1e5,maxHP:1e5,x:a.x,z:a.z};
const target=road.map.graph.nodes.filter(p=>road.contains(p,1)&&Math.hypot(p.x-a.x,p.z-a.z)>8&&Math.hypot(p.x-a.x,p.z-a.z)<16).sort((a,b)=>Math.hypot(a.x-s.p.x,a.z-s.p.z)-Math.hypot(b.x-s.p.x,b.z-s.p.z))[0];
assert.ok(target);Object.assign(enemy,{x:target.x,z:target.z});s.enemies=[enemy];
let expired=null,respawn=null,moved=false,fired=false;
for(let i=0;i<Math.ceil((v.life+v.interval+1)*60);i++){
 s.time+=dt;s.grid.rebuild(s.enemies);tickWeapons(s,s.grid,enemy,10,dt);tickSentries(s,s.grid,dt);
 if(s.sentries.some(q=>batch.includes(q))){assert.ok(s.sentries.every(q=>batch.includes(q)));assert.ok(s.sentries.every(q=>road.contains(q,.8)));moved||=Math.hypot(a.x-origin[0].x,a.z-origin[0].z)>1;fired||=enemy.hp<1e5;}
 if(!s.sentries.length)expired??=s.time;
 if(s.sentries.length&&!s.sentries.some(q=>batch.includes(q))){respawn=s.time;break}
}
assert.ok(moved,'escort moved toward combat');assert.ok(fired,'escort landed damage');assert.equal(s.metrics.convoyExplosions,batch.length);
assert.ok(expired&&respawn&&respawn-expired>=v.interval-dt*2);console.log('War Convoy moved, fired, exploded exactly once per vehicle, and waited '+(respawn-expired).toFixed(2)+'s after death');

