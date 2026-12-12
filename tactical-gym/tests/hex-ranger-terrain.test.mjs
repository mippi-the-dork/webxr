import test from 'node:test';import assert from 'node:assert/strict';
import {practice,unit,unitActions,reason,act,previewAction,validState} from '../hex-combat.mjs';
for(const [action,stone] of [['washout','washoutstone'],['sapperbolt','sapperboltstone']]){
 test(action+' unlock, legal target and preview',()=>{
  const s=practice(),r=unit(s,'r');assert.ok(!unitActions(s,'r').includes(action));s.modifiers.push(stone);
  let target;
  for(let i=0;i<s.tiles.length;i++){
   if(s.units.some(u=>u.pos===i))continue;
   const old={...s.tiles[i]};Object.assign(s.tiles[i],action==='washout'?{surface:'mud',wall:false,immutable:false}:{wall:true,immutable:true});
   if(!reason(s,'r',action,i)){target=i;break;}Object.assign(s.tiles[i],old);
  }
  assert.notEqual(target,undefined);assert.ok(reason(s,'r',action,r.pos));
  const marked=structuredClone(s);marked.objective={kind:'capture',zone:[target]};assert.ok(reason(marked,'r',action,target));
  const before=JSON.stringify(s),p=previewAction(s,'r',action,target);assert.equal(JSON.stringify(s),before);assert.ok(p.terrainChanges.length);
  assert.ok(act(s,'r',action,target).ok);assert.equal(r.ap,0);assert.equal(s.tiles[target].surface,action==='washout'?'water':'mud');assert.equal(s.tiles[target].wall,false);assert.ok(validState(s));
 });
}
