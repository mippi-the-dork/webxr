import test from 'node:test';import assert from 'node:assert/strict';
import {practice,unit,unitActions,reason,act,previewAction,validState,terrainPattern} from '../hex-combat.mjs';
for(const [action,stone] of [['equilibrium','equilibriumstone'],['ridgeweave','ridgeweavestone']]){
 test(action+' pattern legality and committed elevation changes',()=>{
  const s=practice(),g=unit(s,'g');assert.ok(!unitActions(s,'g').includes(action));s.modifiers.push(stone);
  const target=s.tiles.findIndex((t,i)=>reason(s,'g',action,i)===null);assert.ok(target>=0);
  const pattern=terrainPattern(s,g,target,action),before=JSON.stringify(s),p=previewAction(s,'g',action,target);
  assert.equal(JSON.stringify(s),before);assert.equal(p.terrainChanges.length,pattern.length);
  if(action==='ridgeweave'){assert.equal(pattern.length,2);assert.equal(pattern.reduce((n,x)=>n+x.delta,0),0);}
  const fixed=structuredClone(s);fixed.tiles[target].immutable=true;assert.ok(reason(fixed,'g',action,target));
  const heights=s.tiles.map(t=>t.h);assert.ok(act(s,'g',action,target).ok);
  for(let i=0;i<s.tiles.length;i++)assert.equal(s.tiles[i].h,heights[i]+(pattern.find(x=>x.pos===i)?.delta??0));
  assert.equal(g.ap,0);assert.ok(validState(s));
 });
}
