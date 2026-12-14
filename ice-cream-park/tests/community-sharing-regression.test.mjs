import test from 'node:test';
import assert from 'node:assert/strict';
import {newPark,sharedFragment,readShared,replayOrder,loadStaticLayout,proofLayout} from '../creative-core.mjs';
import {validateLevel,encodeLevel} from '../level-codec.mjs';
import {fresh,boardFor,start,step} from '../sim.mjs';
import {parseParkLink,visitPark,loadPassport,PASSPORT_KEY,remixPark,creditText,saveParkRun,resumeParkRun,PARK_RUNS_KEY} from '../community.mjs';
const memory=()=>({data:new Map(),getItem(k){return this.data.get(k)??null;},setItem(k,v){this.data.set(k,v);}});
function fixture(){
 const level=validateLevel({...newPark(),creator:'QA Creator'});
 const layout=boardFor(fresh(0,level)).tiles.filter(t=>t.kind==='empty').map(t=>({lane:0,carts:[[t.id,'mango','area']]})).find(l=>replayOrder(level,0,l)?.mastery.perfect);
 assert.ok(layout);return {level,layout};
}
test('analysis-only draft links survive passport reload without acquiring verification',()=>{
 const {level}=fixture(),storage=memory(),fragment=sharedFragment(level,null,[[1,1,0,0]]);
 const parsed=parseParkLink('https://example.test/game/'+fragment);
 assert.ok(visitPark(storage,parsed.park,parsed.fragment).saved);
 const [entry]=loadPassport(storage);assert.equal(entry.fragment,fragment);assert.equal(entry.verification,'draft');
 assert.deepEqual(readShared(entry.fragment).analysis,[[1,1,0,0]]);
});
test('passport checks proof rather than trusting stored verification labels',()=>{
 const {level,layout}=fixture(),storage=memory(),verified=sharedFragment(level,[layout]);
 const parsed=parseParkLink(verified);assert.ok(visitPark(storage,parsed.park,parsed.fragment).saved);
 assert.equal(loadPassport(storage)[0].verification,'perfect');
 const draft=parseParkLink(encodeLevel(level));visitPark(storage,draft.park,draft.fragment);
 assert.equal(loadPassport(storage)[0].verification,'perfect');
 const entries=JSON.parse(storage.getItem(PASSPORT_KEY));entries[0].fragment=sharedFragment(level)+'&proof=invalid';storage.setItem(PASSPORT_KEY,JSON.stringify(entries));
 assert.equal(loadPassport(storage)[0].verification,'draft');
 assert.equal(loadPassport(storage)[0].fragment,sharedFragment(level));
 assert.throws(()=>parseParkLink('invalid park code'));
 const remix=remixPark(level);assert.equal(creditText(remix),'Remix of '+level.name+' by QA Creator');
 assert.equal(creditText(remixPark(remix)),creditText(remix));
});
test('interrupted community park restores legal layout and rejects corrupted placements',()=>{
 const {level,layout}=fixture(),storage=memory(),g=loadStaticLayout(level,0,layout);
 assert.ok(start(g));step(g,.25);assert.ok(saveParkRun(storage,g,[]));
 const saved=resumeParkRun(storage,level);assert.equal(saved.game.phase,'plan');assert.equal(saved.game.credits,g.credits);
 assert.deepEqual(proofLayout(saved.game),layout);assert.equal(saved.game.attempts,g.attempts);
 const entries=JSON.parse(storage.getItem(PARK_RUNS_KEY));entries[0].layout.carts.push(entries[0].layout.carts[0]);storage.setItem(PARK_RUNS_KEY,JSON.stringify(entries));
 assert.equal(resumeParkRun(storage,level),null);
});
