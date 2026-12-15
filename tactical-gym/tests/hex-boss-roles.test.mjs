import test from 'node:test';import assert from 'node:assert/strict';import {encounterState} from '../hex-encounters.mjs';import {CLASSES,unitActions,actionSpec,validState,beginEnemy,enemyAction,unit,targets,previewAction,checkpoint,distance} from '../hex-combat.mjs';
test('nine enemy classes have three real actions and alternate bosses have distinct role names',()=>{assert.equal(Object.keys(CLASSES).length,12);for(const id of ['rustwarden','glassoracle','gravelord','siegekeeper','thunderhand','riftwarden','obsidian','ashmarshal','ashqueen','voidoracle','worldbreaker','lasttitan']){const s=encounterState(id);assert.ok(s.units.some(u=>u.role===id));assert.ok(validState(s));assert.ok(beginEnemy(s));let count=0;while(s.phase==='enemy'&&!s.outcome&&count++<40)enemyAction(s);assert.ok(count<40);assert.ok(validState(s));}});
test('new boss attack specifications are mechanically distinct',()=>{assert.equal(actionSpec(encounterState('worldbreaker'),'b','shove').damage,4);assert.equal(actionSpec(encounterState('voidoracle'),'m','shoot').range,6);assert.equal(actionSpec(encounterState('thunderhand'),'bo','volley').cost,1);});


// S05-D5: controlled counterplay on existing boss boards. Keep the actual
// boss role and attack rules; normalize terrain to isolate each mechanic.
function bossFixture(id){
 const s=encounterState(id),boss=s.units.find(u=>u.role===id);
 assert.ok(boss,id);
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 const at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 boss.pos=at(0,0);unit(s,'v').pos=at(-1,0);unit(s,'r').pos=at(-2,0);unit(s,'g').pos=at(-2,1);
 for(const u of s.units.filter(u=>u.team==='enemy'&&u.id!==boss.id)){u.hp=0;u.ap=0;}
 boss.face=0;
 return {s,boss,at};
}
function hit(s,id,action,boss){const p=previewAction(s,id,action,boss.pos);assert.ok(p.ok,p.error);return p.targetDamage;}
test('Rust Warden and Rift Warden armor have baseline surface and elevation counterplay',()=>{
 for(const id of ['rustwarden','riftwarden']){
  const {s,boss}=bossFixture(id),base=hit(s,'v','strike',boss);
  if(id==='rustwarden')s.tiles[boss.pos].surface='mud';else s.tiles[boss.pos].h=1;
  assert.equal(hit(s,'v','strike',boss),base-2,id);
  if(id==='rustwarden')s.tiles[boss.pos].surface='grass';else s.tiles[unit(s,'v').pos].h=1;
  assert.equal(hit(s,'v','strike',boss),base,id);
 }
});
test('Glass Oracle and Obsidian King create opposite adjacent attack incentives',()=>{
 for(const [id,delta] of [['glassoracle',1],['obsidian',-1]]){
  const {s,boss,at}=bossFixture(id),r=unit(s,'r');
  const ranged=hit(s,'r','shoot',boss);
  r.pos=at(0,-1);
  assert.equal(hit(s,'r','shoot',boss),ranged+delta,id);
 }
});
test('Siege Keeper and Last Titan lose protection when support is removed',()=>{
 for(const [id,delta] of [['siegekeeper',2],['lasttitan',1]]){
  const {s,boss,at}=bossFixture(id),base=hit(s,'v','strike',boss);
  const support=s.units.find(u=>u.team==='enemy'&&u.id!==boss.id&&(id!=='siegekeeper'||u.kind==='medic'));
  assert.ok(support,id);support.hp=1;support.pos=at(1,0);
  assert.equal(hit(s,'v','strike',boss),base-delta,id);
  support.hp=0;assert.equal(hit(s,'v','strike',boss),base,id);
 }
});
test('Ash Queen mud bonus is avoidable and Ash Marshal depends on adjacent formation',()=>{
 const queen=bossFixture('ashqueen'),q=queen.s,v=unit(q,'v');q.phase='enemy';
 const base=hit(q,queen.boss.id,'shoot',v);q.tiles[v.pos].surface='mud';assert.equal(hit(q,queen.boss.id,'shoot',v),base+2);
 const marshal=bossFixture('ashmarshal'),s=marshal.s,m=marshal.boss,target=unit(s,'v');s.phase='enemy';
 const normal=hit(s,m.id,'strike',target),ally=s.units.find(u=>u.team==='enemy'&&u.id!==m.id);assert.ok(ally);ally.hp=1;ally.pos=marshal.at(1,0);
 assert.equal(hit(s,m.id,'strike',target),normal+2);ally.pos=marshal.at(2,0);assert.equal(hit(s,m.id,'strike',target),normal);
});
