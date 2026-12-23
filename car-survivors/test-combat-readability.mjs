import assert from 'node:assert/strict';
import {emitFX,tickCombatFX,effectPriority,combatRenderSegments,warningShapes,volleyWarnings,effectSegments,COMBAT_FX_CAP,COMBAT_SEGMENT_CAP,WARNING_CAP,VOLLEY_LINE_CAP} from './combat-vfx.mjs';
import {pyroLook} from './pyro.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {tickWeapons,tickShots,tickTraps} from './weapons.mjs';
import {tickZones} from './combat-effects.mjs';
const s={p:{x:0,z:0},time:0,seed:123,enemies:[],combatFX:[]};
const add=(kind,x,z,options)=>emitFX(s,kind,x,z,options);
// Full pool of cosmetic sparks must not suppress a late-arriving signature.
for(let i=0;i<COMBAT_FX_CAP;i++)add('weapon-machine-gun',i+5,0,{shape:'spark',life:1});
assert.equal(s.combatFX.length,COMBAT_FX_CAP);
for(const kind of ['road-hammer','rear-warning','siege-target','singularity-collapse','aegis-barrier'])assert.ok(add(kind,0,0,{shape:'burst',radius:5,life:1}));
assert.equal(s.combatFX.length,COMBAT_FX_CAP);
assert.equal(s.combatFX.filter(e=>effectPriority(e)===3).length,5);
assert.equal(s.seed,123);
const important=s.combatFX.find(e=>e.kind==='siege-target');
for(let i=0;i<512;i++)add('weapon-machine-gun',0,0,{shape:'spark',life:1});
assert.ok(s.combatFX.includes(important));
// Within a saturated same-priority pool, a nearby event beats a remote one.
s.combatFX=[];for(let i=0;i<COMBAT_FX_CAP;i++)add('weapon-machine-gun',100+i,0,{shape:'spark',life:1});
add('weapon-machine-gun',1,0,{shape:'spark',life:1});assert.ok(s.combatFX.some(e=>e.x===1));assert.ok(!add('weapon-machine-gun',1000,0,{shape:'spark',life:1}));
// Identity refreshed in place, multiple independent controllers stay distinct.
s.combatFX=[];const a={},b={};
for(let i=0;i<120;i++){add('road-hammer',i,0,{shape:'line',radius:5,life:.08,refreshKey:a});add('road-hammer',0,i,{shape:'line',radius:5,life:.08,refreshKey:b});tickCombatFX(s,1/60)}
assert.equal(s.combatFX.length,2);assert.ok(s.combatFX.some(e=>e.x===119));assert.ok(s.combatFX.some(e=>e.z===119));tickCombatFX(s,1);assert.equal(s.combatFX.length,0);assert.ok(add('road-hammer',0,0,{shape:'line',refreshKey:a}));assert.equal(s.combatFX.length,1);
// Selection must retain a full ring and cull offscreen segments before budget.
s.combatFX=[];for(let i=0;i<200;i++)add('tesla',100+i,0,{shape:'burst',radius:5,life:1});add('siege-target',0,0,{shape:'burst',radius:5,life:1});
const target=s.combatFX.at(-1),need=effectSegments(target).length;
const selected=combatRenderSegments(s,()=>true,need);
assert.equal(selected.length,need);assert.ok(selected.every(q=>q.kind==='siege-target'));
const visible=combatRenderSegments(s,(q,e)=>e.x<10,COMBAT_SEGMENT_CAP);
assert.equal(visible.length,need);assert.ok(visible.every(q=>q.kind==='siege-target'));
assert.equal(combatRenderSegments(s,()=>true,need-1).filter(q=>q.kind==='siege-target').length,0,'never truncate an effect');
assert.ok(visible.every(q=>[q.x1,q.x2,q.z1,q.z2,q.y].every(Number.isFinite)));
assert.equal(s.combatFX.length,201,'render selection is read-only');
for(let i=0;i<WARNING_CAP+10;i++)s.enemies.push({x:i+100,z:0,hp:100,kind:'bomber',warning:.7});
s.enemies.push({x:1,z:1,hp:100,kind:'bomber',warning:.01});assert.equal(warningShapes(s).length,WARNING_CAP);assert.equal(warningShapes(s)[0].x,1);assert.equal(warningShapes(s)[0].radius,5);
s.bossWarnings=Array.from({length:80},(_,i)=>({kind:'volley',owner:{x:100+i,z:100,hp:1},angle:0,life:.5,total:1}));s.bossWarnings.push({kind:'volley',owner:{x:-1,z:0,hp:1},angle:0,life:.1,total:1});
const rays=volleyWarnings(s);assert.equal(rays.length,VOLLEY_LINE_CAP);assert.equal(rays[0].x1,-1);
// Actual live controller, not merely synthetic emission, refreshes one field.
const q=createCampaignFixture();q.weapons=[{id:'weapon-overcharge',rank:6,cooldown:0}];q.p.velocity=12;q.engine='running';
for(let i=0;i<120;i++){q.time+=1/60;tickWeapons(q,q.grid,null,Infinity,1/60);tickZones(q,q.grid,1/60);tickCombatFX(q,1/60)}
assert.ok(q.combatFX.filter(e=>e.kind==='overcharge-field').length<=1);
const smoke={type:'smoke',x:0,z:0,life:.5,total:1,size:2};
assert.ok(pyroLook(smoke,s.p).alpha<pyroLook(smoke,{x:100,z:0}).alpha);assert.ok(pyroLook(smoke,s.p).size<pyroLook(smoke,{x:100,z:0}).size);
assert.deepEqual(pyroLook({...smoke,type:'fire'},s.p),pyroLook({...smoke,type:'fire'},{x:100,z:0}));
console.log('Combat readability: priority admission, controller identity refresh, complete visible geometry, shared cap, threat-ordered hostile warnings and live controller passed');




