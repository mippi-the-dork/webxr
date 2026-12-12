import test from 'node:test';import assert from 'node:assert/strict';
import {practice,unit,unitActions,targets,act,previewAction,reason,validState} from '../hex-combat.mjs';
for(const [action,stone,surface] of [['barricade','barricadestone','grass'],['causeway','causewaystone','mud']]){
 test(action+' unlock, target restrictions, preview and execution',()=>{
  const s=practice(),v=unit(s,'v');
  assert.ok(!unitActions(s,'v').includes(action));s.modifiers.push(stone);
  assert.ok(unitActions(s,'v').includes(action));
  const candidates=s.tiles.map((t,i)=>i).filter(i=>!s.units.some(u=>u.pos===i));
  let target;
  for(const i of candidates){s.tiles[i].surface=surface;if(reason(s,'v',action,i)===null){target=i;break;}}
  assert.notEqual(target,undefined);
  assert.ok(reason(s,'v',action,v.pos));
  const fixed=structuredClone(s);fixed.tiles[target].immutable=true;assert.ok(reason(fixed,'v',action,target));
  const marked=structuredClone(s);marked.objective={kind:'capture',zone:[target]};assert.ok(reason(marked,'v',action,target));
  const before=JSON.stringify(s),p=previewAction(s,'v',action,target);assert.equal(JSON.stringify(s),before);assert.ok(p.terrainChanges.length);
  assert.ok(act(s,'v',action,target).ok);assert.equal(s.tiles[target].wall,action==='barricade');assert.equal(s.tiles[target].surface,'grass');assert.equal(v.ap,action==='barricade'?0:1);assert.ok(validState(s));
 });
}
