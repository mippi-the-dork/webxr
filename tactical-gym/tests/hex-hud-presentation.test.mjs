import test from 'node:test';import assert from 'node:assert/strict';import {practice,unit,unitActions,actionSpec,targets,ACTIONS,routes,checkpoint,act} from '../hex-combat.mjs';import {abilityHUD,abilityGroup,actionEconomy,ACTION_GROUPS,rotationHUD} from '../hex-hud-presentation.mjs';
test('all abilities map to one presentation category and real action costs/targets',()=>{for(const spec of Object.values(ACTIONS))assert.ok(ACTION_GROUPS.some(([id])=>id===abilityGroup(spec)));const s=practice(),before=JSON.stringify(s);for(const u of s.units){const data=abilityHUD(s,u.id);assert.deepEqual(data.map(x=>x.action),unitActions(s,u.id));for(const d of data){assert.deepEqual(d.spec,actionSpec(s,u.id,d.action));assert.equal(d.legalCount,u.team==='player'?targets(s,u.id,d.action).length:0);if(u.team==='enemy')assert.equal(d.unavailable,'Inspection only');}}assert.equal(JSON.stringify(s),before);});
test('AP availability and reserve capacity are distinct and inspection is pure',()=>{const s=practice(),u=unit(s,'v');u.baseAP=3;u.reserveCapacity=2;u.ap=4;const a=actionEconomy(u);assert.equal(a.pips.length,5);assert.equal(a.pips.filter(x=>x.filled).length,4);assert.equal(a.pips.filter(x=>x.reserve&&x.filled).length,1);u.ap=0;assert.ok(abilityHUD(s,'v').every(x=>x.unavailable==='Not enough AP'));assert.ok(abilityHUD(s,'v',true).every(x=>x.unavailable==='Wait for your turn'));});

test('rotation is a separate zero AP group, available to spent living heroes only during player phase',()=>{const s=practice(),u=unit(s,'v');u.ap=0;const before=JSON.stringify(s),data=rotationHUD(s,'v');assert.equal(ACTION_GROUPS.length,5);assert.deepEqual(data.map(d=>[d.direction,d.spec.cost,d.group,d.unavailable]),[[-1,0,'rotate',''],[1,0,'rotate','']]);assert.ok(rotationHUD(s,'v',true).every(d=>d.unavailable));assert.deepEqual(rotationHUD(s,s.units.find(v=>v.team==='enemy').id),[]);assert.equal(JSON.stringify(s),before);});

// S05-B: consolidation is a presentation decision, not an action removal.
test('Ranger movement consolidation preserves actual outcomes and modified routes',()=>{
 for(const mods of [[],['scout','trailblazer'],['pathfinder','pathfinderstride'],['glassbow','mudbound'],['surefoot'],['march','ironstep']]){
  const s=practice();s.modifiers=mods;const r=unit(s,'r');
  const before=JSON.stringify(s),data=abilityHUD(s,'r',false,true),hidden=!data.some(d=>d.action==='move');
  assert.ok(data.some(d=>d.action==='reposition'));assert.ok(data.some(d=>d.action==='climb'));
  assert.ok(abilityHUD(s,'r',false,false).some(d=>d.action==='move'));
  assert.equal(JSON.stringify(s),before);
  const basic=routes(s,r,'move'),advanced=routes(s,r,'reposition');
  if(hidden)for(const [p,route] of basic){
   const other=advanced.get(p);assert.ok(other);assert.equal(other.damage,route.damage);assert.deepEqual(other.path,route.path);
   const x=checkpoint(s),y=checkpoint(s);assert.ok(act(x,'r','move',p).ok);assert.ok(act(y,'r','reposition',p).ok);
   assert.deepEqual(x.units,y.units);assert.deepEqual(x.tiles,y.tiles);assert.equal(x.outcome,y.outcome);assert.deepEqual(x.stats,y.stats);
  }
 }
 const flat=practice();for(const t of flat.tiles){t.h=0;t.surface='grass';t.wall=false;}
 assert.ok(!abilityHUD(flat,'r',false,true).some(d=>d.action==='move'));
 flat.modifiers=['glassbow','mudbound','scout','trailblazer'];
 assert.ok(abilityHUD(flat,'r',false,true).some(d=>d.action==='move'));
});
