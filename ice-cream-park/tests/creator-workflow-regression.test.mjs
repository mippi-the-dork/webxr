import test from 'node:test';
import assert from 'node:assert/strict';
import {newPark,loadLibrary,storeLibrary,refreshDraftProof,recordTest,verificationRequirements,replayOrder,DRAFTS_KEY} from '../creative-core.mjs';
import {restoreAnalysis,retainAnalysis} from '../creator-analysis-state.mjs';
import {validateLevel,encodeLevel} from '../level-codec.mjs';
import {fresh,boardFor} from '../sim.mjs';
import {PASS_CAP,MASTERY_CAP} from '../shared-analysis.mjs';
const memory=()=>({data:new Map(),getItem(k){return this.data.get(k)??null;},setItem(k,v){this.data.set(k,v);}});
function fixture(){
 const park=validateLevel(newPark()),code=encodeLevel(park);
 const board=boardFor(fresh(0,park));
 const layout=board.tiles.filter(t=>t.kind==='empty').map(t=>({lane:0,carts:[[t.id,'mango','area']]})).find(l=>replayOrder(park,0,l)?.mastery.perfect);
 assert.ok(layout,'simple creator park has a perfect layout');
 const draft={id:'qa-draft',park,proofCode:code,proof:[layout]};
 const result={countCap:PASS_CAP,masteryCap:MASTERY_CAP,passing:1,mastery:1,exact:false,cancelled:true,examples:{passing:{layout},mastery:{layout}}};
 return {park,code,layout,draft,result};
}
test('interrupted analysis retains witnesses without summing overlapping searches',()=>{
 const {draft,code,result}=fixture();
 retainAnalysis(draft,code,0,{...result,passing:12,mastery:3});
 retainAnalysis(draft,code,0,{...result,passing:5,mastery:2,examples:{}});
 const restored=restoreAnalysis(draft,code)[0];
 assert.equal(restored.passing,12);assert.equal(restored.mastery,3);
 assert.deepEqual(restored.examples,result.examples);assert.equal(restored.exact,false);
 restored.examples.mastery.layout.carts.length=0;
 assert.deepEqual(restoreAnalysis(draft,code)[0].examples,result.examples);
 const storage=memory();assert.ok(storeLibrary(storage,[draft]));
 assert.deepEqual(restoreAnalysis(loadLibrary(storage)[0],code),restoreAnalysis(draft,code));
});
test('verified creator status requires matching analysis and a manual playtest on the exact revision',()=>{
 const {park,code,layout,draft,result}=fixture(),storage=memory();
 retainAnalysis(draft,code,0,result);
 assert.deepEqual(verificationRequirements(park,draft)[0],{passing:true,mastery:true,manual:false,ready:false});
 assert.ok(storeLibrary(storage,[draft]));assert.ok(recordTest(storage,draft.id,code,0,layout));
 const tested=loadLibrary(storage)[0];
 assert.equal(verificationRequirements(park,tested)[0].ready,true);
 const before=structuredClone(tested);
 tested.park=validateLevel({...park,name:'Revised park'});
 const editedCode=encodeLevel(tested.park);assert.notEqual(editedCode,code);
 assert.equal(refreshDraftProof(tested).kept,1,'still-valid layout can be retained');
 assert.deepEqual(restoreAnalysis(tested,editedCode),[]);
 assert.equal(verificationRequirements(tested.park,tested)[0].ready,false);
 assert.ok(storeLibrary(storage,[tested]));
 assert.equal(recordTest(storage,draft.id,code,0,layout),false,'old gameplay report rejected');
 assert.equal(verificationRequirements(before.park,before)[0].ready,true,'exact saved revision remains verifiable');
});
test('creator storage failures do not report a successful save',()=>{
 const broken={getItem(){throw Error('blocked');},setItem(){throw Error('quota');}};
 assert.deepEqual(loadLibrary(broken),[]);assert.equal(storeLibrary(broken,[]),false);
 const storage=memory();storage.setItem(DRAFTS_KEY,'{bad');assert.deepEqual(loadLibrary(storage),[]);
});
