import assert from 'node:assert/strict';
import {TYPES,fresh,boardFor,build,sell,step,start,next,orderFor,unlocked,canBuildPattern,testGame} from '../sim.mjs?v=20261207-4';
import {newPark,expandPath,compactPath,proofLayout,replayOrder,validateProof,sharedFragment,readShared,recordTest,loadLibrary,storeLibrary,canCreate,resultText,refreshDraftProof} from '../creative-core.mjs';
import {validateLevel,encodeLevel} from '../level-codec.mjs?v=20261207-4';
import {checkpoint,record,loadProgress} from '../progression.mjs';
const level=validateLevel({...newPark(),name:'Mippi’s Park',creator:'Mippi',orders:[newPark().orders[0],newPark().orders[0]],machines:['mango'],upgrades:false,obstacles:[[0,1]],props:[{x:0,z:1,type:'picnic'}]});
assert.deepEqual(expandPath(compactPath(expandPath(level.path))),expandPath(level.path));
let g=fresh(0,level),b=boardFor(g);assert.equal(b.width,8);assert.equal(b.props[0].type,'picnic');assert.ok(!unlocked(g,'apple'));assert.ok(!canBuildPattern(g,'mango','north'));
const tile=b.tiles.find(t=>t.x===-3&&t.z===-1);assert.ok(build(g,tile.id,'mango'));assert.ok(!build(g,tile.id,'mango'));assert.ok(start(g));
for(let n=0;n<500&&g.phase==='run';n++)step(g,1);
assert.equal(g.phase,'complete');assert.equal(g.correct,2);const proof=[proofLayout(g)];assert.ok(replayOrder(level,0,proof[0]));
let save=loadProgress(null);checkpoint(save,g);record(save,g);assert.deepEqual(save,loadProgress(null));
assert.ok(next(g));assert.equal(g.wave,1);assert.equal(g.credits,6);assert.equal(orderFor(g).count,2);assert.equal(boardFor(g),b);assert.ok(testGame(g,0).customLevel);
assert.ok(start(g));for(let n=0;n<500&&g.phase==='run';n++)step(g,1);assert.equal(g.phase,'won');proof.push(proofLayout(g));assert.ok(validateProof(level,proof).perfect);
const link=sharedFragment(level,proof);assert.deepEqual(readShared(link).level,level);assert.ok(readShared(link).verification.perfect);assert.equal(readShared(sharedFragment(level)).verification,null);
assert.equal(validateProof(level,[{lane:0,carts:[]},proof[1]]),null);assert.equal(readShared(link.replace(/&proof=.*/,'&proof=bad')).verification,null);
const sharedText=resultText(level,[replayOrder(level,0,proof[0]),replayOrder(level,1,proof[1])]);
assert.ok(sharedText.startsWith('🍦 Scoop Loop · '));
assert.ok(sharedText.includes('2/2'));
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};storeLibrary(storage,[{id:'draft',park:level}]);assert.ok(recordTest(storage,'draft',encodeLevel(level),0,proof[0]));assert.ok(recordTest(storage,'draft',encodeLevel(level),1,proof[1]));assert.ok(validateProof(level,loadLibrary(storage)[0].proof).perfect);assert.ok(!recordTest(storage,'draft','wrong',1,proof[1]));assert.ok(!canCreate(save));save.records[49]={};assert.ok(canCreate(save));
const level2=validateLevel({...newPark(),extraPaths:[[[-3,2],[2,2]]],fixtures:[{x:-3,z:-1,type:'mango'}],logs:[{route:0,s:2}],birds:[{route:1,phase:2,period:8,drops:[1,2]}],orders:[{...newPark().orders[0],inputs:[{stack:['mango'],recipe:['mango','cherry'],pace:.5,route:0,phase:1},{stack:[],recipe:['blueberry'],pace:2,route:1,phase:3}]}]});
assert.equal(boardFor(fresh(0,level2)).routes.length,2);
assert.deepEqual(readShared(sharedFragment(level2)).level,level2);
console.log('Custom simulation, two-lane modifiers, fixture/hazard serialization, budget and availability, campaign isolation, proof rejection, local library and verified/perfect share links passed.');

// Editing a verified park replays previously demonstrated layouts, rather than
// blindly transferring a badge or requiring all orders to be played manually.
const draft={id:'revision',park:structuredClone(level),proofCode:encodeLevel(level),proof:structuredClone(proof)};
draft.park.name='Renamed';assert.equal(refreshDraftProof(draft).kept,2);assert.ok(validateProof(validateLevel(draft.park),draft.proof).perfect);
draft.park.orders[1].recipe=['apple'];assert.equal(refreshDraftProof(draft).kept,1);assert.equal(draft.proof[1],null);assert.equal(validateProof(validateLevel(draft.park),draft.proof),null);
draft.park.orders.reverse();assert.equal(refreshDraftProof(draft).kept,1);assert.equal(draft.proof[0],null);assert.ok(replayOrder(validateLevel(draft.park),1,draft.proof[1]));
// A resize relocates IDs by tile coordinates, not by old row-major index.
draft.park.width=10;const oldID=draft.proof[1].carts[0][0];assert.equal(refreshDraftProof(draft).kept,1);assert.notEqual(draft.proof[1].carts[0][0],oldID);
assert.ok(replayOrder(validateLevel(draft.park),1,draft.proof[1]));
// An incomplete route does not erase evidence. Fixing it allows replay again.
const path=draft.park.path;draft.park.path=[];const previousCode=draft.proofCode;assert.equal(refreshDraftProof(draft).valid,false);assert.equal(draft.proofCode,previousCode);draft.park.path=path;assert.equal(refreshDraftProof(draft).kept,1);
// New restrictions cannot carry a stale pass.
draft.park.machines=['apple'];assert.equal(refreshDraftProof(draft).kept,0);assert.deepEqual(draft.proof,[null,null]);
const tampered={park:{...level,name:'New'},proofCode:encodeLevel(level),proof:[{lane:0,carts:[]}]};assert.equal(refreshDraftProof(tampered).kept,0);
console.log('Draft revisions, replay verification, reordered orders, coordinate-safe resizing, invalid intermediate edits, and stale proof rejection passed.');

// The new verification gate requires BOTH analyzed witnesses and current-revision manual tests.
const {verificationRequirements}=await import('../creative-core.mjs');
const {summaryForDraft,sharedCountLabel,PASS_CAP,MASTERY_CAP}=await import('../shared-analysis.mjs');
const {canonicalFragment}=await import('../community.mjs');
const current=loadLibrary(storage)[0],code=encodeLevel(level);
assert.ok(verificationRequirements(level,current).every(r=>r.manual&&!r.ready));
current.analysisCode=code;
current.analysisResults=proof.map(layout=>({passing:100001,mastery:1001,countCap:PASS_CAP,masteryCap:MASTERY_CAP,exact:true,examples:{passing:{layout},mastery:{layout}}}));
assert.ok(verificationRequirements(level,current).every(r=>r.ready));
const counts=summaryForDraft(current,code,2),withAnalysis=sharedFragment(level,proof,counts);
assert.deepEqual(readShared(withAnalysis).analysis,counts);assert.ok(readShared(withAnalysis).verification.perfect);
assert.deepEqual(readShared(canonicalFragment(readShared(withAnalysis),withAnalysis)).analysis,counts);
assert.equal(sharedCountLabel(100001,PASS_CAP,true),'100,000+');assert.equal(sharedCountLabel(1001,MASTERY_CAP,true),'1,000+');assert.equal(sharedCountLabel(20,PASS_CAP,false),'≥20');
assert.deepEqual(readShared(sharedFragment(level,null,[[20,1,0,0],null])).analysis,[[20,1,0,0],null]);
assert.equal(readShared(sharedFragment(level,null,[[100002,1,0,0],null])).analysis,null);
assert.equal(readShared(link).analysis,null);
assert.equal(readShared(link+'&analysis=bad').analysis,null);
const untested=structuredClone(current);untested.manualOrders[1]=false;assert.equal(verificationRequirements(level,untested)[1].ready,false);
untested.analysisResults[0].examples.mastery.layout={lane:0,carts:[]};assert.equal(verificationRequirements(level,untested)[0].mastery,false);
const revised=validateLevel({...level,name:'New revision'});assert.ok(verificationRequirements(revised,current).every(r=>!r.ready));assert.equal(summaryForDraft(current,encodeLevel(revised),2),null);
console.log('Analysis share metadata, partial and capped counts, legacy compatibility and current-revision verification gate passed.');
