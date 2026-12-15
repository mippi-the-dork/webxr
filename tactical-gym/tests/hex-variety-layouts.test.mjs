import test from 'node:test';import assert from 'node:assert/strict';import {VARIETY_LAYOUTS} from '../hex-layout-revisions.mjs';import {encounterState} from '../hex-encounters.mjs';import {encounterIdentity} from '../hex-encounter-identity.mjs';import {newExpedition,encounterEntry} from '../hex-expedition.mjs';import {validState} from '../hex-combat.mjs';
test('version three changes deployment and terrain while preserving enemy HP, count and objectives',()=>{for(const id of Object.keys(VARIETY_LAYOUTS)){const a=encounterState(id,null,[],2),b=encounterState(id,null,[],3),x=encounterIdentity(a),y=encounterIdentity(b);assert.ok(validState(b),id);assert.notEqual(x.deployment,y.deployment,id);assert.notDeepEqual(a.tiles,b.tiles,id);assert.equal(x.enemyHP,y.enemyHP,id);assert.equal(x.enemyCount,y.enemyCount,id);assert.equal(x.kind,y.kind,id);}});
test('existing expedition version two retains its layout, new expeditions opt in',()=>{const r=newExpedition(3);r.node='ironbridge';assert.equal(r.layoutVersion,10);assert.ok(encounterEntry(r).units.some(u=>u.kind==='pikeman'));r.layoutVersion=2;assert.ok(!encounterEntry(r).units.some(u=>u.kind==='pikeman'));});


// S03: terrain workload increases without changing objective contracts or deployments.
test('version six earthworks retain legacy layouts and exceed base opening manipulation capacity',()=>{
 const expected={foundation:3,sunkenaltar:4,faultmonument:4,brokenobelisk:4,riftfoundation:5,earthenwall:3,raisedroad:4,stonecauseway:4,watchplatform:4,riftbridge:5};
 const work=s=>s.objective.zone.reduce((n,p)=>n+Math.max(0,s.objective.kind==='construct'?s.objective.height-s.tiles[p].h:s.tiles[p].h-s.objective.height),0);
 for(const [id,count] of Object.entries(expected)){
  const old=encounterState(id,null,[],5),s=encounterState(id,null,[],6);
  assert.ok(validState(s),id);
  assert.deepEqual(s.objective,old.objective,id);
  assert.deepEqual(s.units,old.units,id);
  assert.equal(work(old),2,id);
  assert.equal(work(s),count,id);
  assert.ok(work(s)>s.units.find(u=>u.id==='g').ap,id);
  for(let p=0;p<s.tiles.length;p++)if(!s.objective.zone.includes(p))assert.deepEqual(s.tiles[p],old.tiles[p],id);
  const r=newExpedition(17);r.node=id;r.layoutVersion=5;
  assert.equal(work(encounterEntry(r)),2,id);
  r.layoutVersion=6;assert.equal(work(encounterEntry(r)),count,id);
 }
});
