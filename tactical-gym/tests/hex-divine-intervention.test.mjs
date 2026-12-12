import test from 'node:test';import assert from 'node:assert/strict';
import {practice,unit,act,reason,previewAction,gravityPlan,validState,apLimit} from '../hex-combat.mjs';
import {newExpedition,godOffer} from '../hex-expedition.mjs';
test('Second Wind restores other heroes, never caster',()=>{
 const s=practice(),v=unit(s,'v'),r=unit(s,'r'),g=unit(s,'g');s.modifiers.push('godsecondwind');r.ap=0;g.ap=apLimit(g)-1;
 const before=JSON.stringify(s);assert.ok(previewAction(s,'v','secondwind',v.pos).ok);assert.equal(JSON.stringify(s),before);
 assert.ok(act(s,'v','secondwind',v.pos).ok);assert.equal(v.ap,0);assert.equal(r.ap,2);assert.equal(g.ap,apLimit(g));assert.ok(validState(s));
});
test('Gravity Well preview matches deterministic unoccupied destinations',()=>{
 const s=practice(),r=unit(s,'r');s.modifiers.push('godgravity');
 const target=s.tiles.findIndex((_,i)=>reason(s,'r','gravitywell',i)===null);assert.ok(target>=0);
 const plan=gravityPlan(s,r,target),before=JSON.stringify(s),p=previewAction(s,'r','gravitywell',target);
 assert.equal(JSON.stringify(s),before);assert.deepEqual(p.moves.map(x=>[x.id,x.to]).sort(),plan.map(x=>[x.id,x.to]).sort());
 assert.ok(act(s,'r','gravitywell',target).ok);for(const m of plan)assert.equal(unit(s,m.id).pos,m.to);assert.ok(validState(s));
});
test('Rebirth restores fallen ally at empty destination, not AP',()=>{
 const s=practice(),v=unit(s,'v'),g=unit(s,'g');s.modifiers.push('godrebirth');v.hp=0;
 assert.ok(reason(s,'g','rebirth',g.pos));const target=s.tiles.findIndex((_,i)=>reason(s,'g','rebirth',i)===null);assert.ok(target>=0);
 const before=JSON.stringify(s);assert.ok(previewAction(s,'g','rebirth',target).ok);assert.equal(JSON.stringify(s),before);
 assert.ok(act(s,'g','rebirth',target).ok);assert.equal(v.hp,6);assert.equal(v.ap,0);assert.equal(v.pos,target);assert.equal(g.ap,0);assert.ok(validState(s));
});
test('expanded God pool preserves legacy chance and ownership limit',()=>{
 const oldIds=['godhammer','godstarfall','godgenesis'],seen=new Set();
 for(let seed=1;seed<=10000;seed++){
  const r=newExpedition(seed,null,36);r.stage=7;r.status='reward';
  const old={...r};delete old.godCatalog;const a=godOffer(r),b=godOffer(old);
  assert.equal(Boolean(a),Boolean(b));if(b)assert.ok(oldIds.includes(b));if(a){seen.add(a);r.modifiers=[a];assert.equal(godOffer(r),null);}
 }
 assert.equal(seen.size,6);
});
