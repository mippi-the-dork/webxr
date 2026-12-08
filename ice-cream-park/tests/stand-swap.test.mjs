import assert from 'node:assert/strict';
import {test} from 'node:test';
import {fresh,boardFor,canPlace,build,step,canSwap,swap,state,layoutSnapshot,restoreLayout,constructionClock,start,nextSegmentActivation,PLAN_BUILD_SECONDS,patternOptions} from '../sim.mjs';

function twoStands(level=6){
 const g=fresh(level),[a,b]=boardFor(g).tiles.filter(t=>canPlace(g,t.id)).map(t=>t.id);
 assert.ok(build(g,a,'mango',patternOptions('mango')[0]));assert.ok(build(g,b,'apple'));
 step(g,PLAN_BUILD_SECONDS);return {g,a,b};
}
test('swap keeps stand identities, upgraded patterns, inventory and one reversible layout edit',()=>{
 const {g,a,b}=twoStands(),before=layoutSnapshot(g),now=constructionClock(g);
 assert.ok(canSwap(g,a,b));assert.ok(swap(g,a,b));
 for(const [to,from] of [[a,b],[b,a]]){
  const m=g.machines[to],old=before.machines[from];
  assert.equal(m.uid,old.uid);assert.equal(m.type,old.type);assert.equal(m.level,old.level);assert.equal(m.pattern,old.pattern);
  assert.equal(m.begin,now);assert.equal(m.finish,now+PLAN_BUILD_SECONDS);assert.equal(state(g,m),'building');
 }
 assert.equal(g.credits,before.credits);assert.equal(g.serial,before.serial);assert.equal(g.runEdits,0);assert.equal(canSwap(g,a,b),false);
 const after=layoutSnapshot(g);assert.ok(restoreLayout(g,before));assert.deepEqual(g.machines,before.machines);
 assert.ok(restoreLayout(g,after));assert.deepEqual(g.machines,after.machines);
 step(g,PLAN_BUILD_SECONDS);assert.ok(canSwap(g,b,a));
});
test('reject self, empty, fixed, building and locked swaps atomically',()=>{
 const {g,a,b}=twoStands(),empty=boardFor(g).tiles.find(t=>canPlace(g,t.id)).id;
 const rejected=(from,to)=>{const old=structuredClone(g);assert.equal(canSwap(g,from,to),false);assert.equal(swap(g,from,to),false);assert.deepEqual(g,old);};
 rejected(a,a);rejected(a,empty);rejected(empty,b);
 g.machines[a].fixed=true;rejected(a,b);rejected(b,a);g.machines[a].fixed=false;
 g.machines[b].finish=constructionClock(g)+1;rejected(a,b);rejected(b,a);
 g.machines[b].finish=constructionClock(g);g.phase='complete';rejected(a,b);
});
test('production swaps disable both stands until their own next-segment beats and count as a live edit',()=>{
 const {g,a,b}=twoStands();assert.ok(start(g));step(g,1.1);const money=g.credits,pulse=g.pulse;
 assert.ok(swap(g,a,b));assert.equal(g.runEdits,1);assert.equal(g.credits,money);
 assert.equal(g.machines[a].finish,nextSegmentActivation(pulse,'apple'));
 assert.equal(g.machines[b].finish,nextSegmentActivation(pulse,'mango'));
 assert.equal(state(g,g.machines[a]),'building');assert.equal(state(g,g.machines[b]),'building');
});
