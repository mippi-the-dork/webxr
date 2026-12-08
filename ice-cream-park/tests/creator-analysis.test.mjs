import assert from 'node:assert/strict';
import {analyzeOrder,censusText,censusProgressText,WORKSHOP_SOLUTION_CAP,WORKSHOP_MASTERY_CAP} from '../creator-census.mjs';
import {findLayout} from '../creative-solver.mjs';
import {newPark,replayOrder,loadLibrary,storeLibrary} from '../creative-core.mjs';
import {campaignTemplate} from '../creator-templates.mjs';
import {validateLevel,encodeLevel} from '../level-codec.mjs';
import {readFileSync} from 'node:fs';
import {restoreAnalysis,retainAnalysis} from '../creator-analysis-state.mjs';
const full=r=>r.mastery.perfect&&r.mastery.efficient&&r.mastery.compact&&r.mastery.steady;
function examples(p,i,r){
 if(r.passing){assert.ok(r.examples.passing);assert.ok(replayOrder(p,i,r.examples.passing.layout));}
 else assert.equal(r.examples.passing,null);
 if(r.mastery){assert.ok(r.examples.mastery);assert.ok(full(replayOrder(p,i,r.examples.mastery.layout)));}
 else assert.equal(r.examples.mastery,null);
}
// Real reproduction: the previous 1800-trial search misses 05:04 entirely,
// despite the exhaustive count proving over a million passing layouts.
const hard=campaignTemplate(4),quick=await findLayout(hard,3,{limit:1800});
assert.equal(quick.layout,null);assert.equal(quick.checked,1800);
let first=null;
const r=await analyzeOrder(hard,3,{onProgress:(n,t,k,s)=>{if(s.examples?.passing&&!first)first=s;}});
assert.ok(r.exact);assert.deepEqual([r.passing,r.mastery],[100001,236]);examples(hard,3,r);
assert.ok(first&&!first.passingDone&&first.examples.passing);
assert.equal(r.countCap,WORKSHOP_SOLUTION_CAP);assert.equal(r.masteryCap,WORKSHOP_MASTERY_CAP);assert.equal(first.countCap,100000);
assert.match(censusText(r),/100,000\+ passing · 236 full mastery/);
assert.match(censusProgressText({...r,passingDone:true,masteryDone:true,phase:'passing'}),/100,000\+ passing · 236 mastery/);
// A real campaign puzzle has >1,000 mastery layouts and >100,000 passing
// layouts; hitting the mastery cap must not incorrectly cap passing too.
const rich=campaignTemplate(4),richResult=await analyzeOrder(rich,4,{quickSearch:false});
assert.ok(richResult.exact&&richResult.passingDone&&richResult.masteryDone);
assert.deepEqual([richResult.passing,richResult.mastery],[100001,1001]);examples(rich,4,richResult);
assert.match(censusText(richResult),/100,000\+ passing · 1,000\+ full mastery/);
const p=validateLevel({...newPark(),machines:['mango'],upgrades:false,orders:[{...newPark().orders[0],par:0,cartPar:0}]});
const passing=await analyzeOrder(p,0,{quickSearch:false});assert.ok(passing.exact&&passing.passing>0&&!passing.mastery);examples(p,0,passing);
const zero=validateLevel({...p,machines:[]});const none=await analyzeOrder(zero,0,{quickSearch:false});assert.ok(none.exact);assert.deepEqual([none.passing,none.mastery],[0,0]);examples(zero,0,none);
const incoming=validateLevel({...p,orders:[{...p.orders[0],money:0,inputs:[{stack:['mango']}]}]});
const empty=await analyzeOrder(incoming,0,{quickSearch:false});assert.equal(empty.passing,1);assert.equal(empty.mastery,1);assert.deepEqual(empty.examples.passing.layout.carts,[]);examples(incoming,0,empty);
const two=campaignTemplate(9),choice=await analyzeOrder(two,0,{quickSearch:false,frontierOnly:true,cancel:()=>false});assert.ok(choice.passing>0);examples(two,0,choice);
let stop=false;const partial=await analyzeOrder(hard,3,{quickSearch:false,progressInterval:0,sliceMs:1,cancel:()=>stop,onProgress:(n,t,k,s)=>{if(s.examples?.passing)stop=true;}});
assert.ok(partial.cancelled&&!partial.exact&&partial.passing>0);examples(hard,3,partial);
// Saved results survive navigation and a second stopped attempt without adding
// overlapping counts together; a changed draft must never reuse them.
const code=encodeLevel(hard),draft={id:'park',park:hard};
retainAnalysis(draft,code,3,r);
retainAnalysis(draft,code,4,richResult);
retainAnalysis(draft,code,3,partial);
const memory={value:'',setItem(k,v){this.value=v;},getItem(){return this.value;}};
assert.ok(storeLibrary(memory,[draft]));
const saved=loadLibrary(memory)[0],restored=restoreAnalysis(saved,code);
assert.equal(restored[3].passing,r.passing);assert.equal(restored[3].mastery,r.mastery);assert.ok(restored[3].exact);examples(hard,3,restored[3]);
assert.equal(restored[4].mastery,1001);examples(hard,4,restored[4]);
assert.deepEqual(restoreAnalysis(saved,encodeLevel({...hard,money:hard.money+1})),[]);
const stoppedDraft={id:'partial',park:hard};retainAnalysis(stoppedDraft,code,3,partial);
assert.ok(storeLibrary(memory,[stoppedDraft]));const kept=restoreAnalysis(loadLibrary(memory)[0],code)[3];assert.ok(kept.finished&&kept.cancelled&&!kept.exact);examples(hard,3,kept);
const html=readFileSync(new URL('../creative.html',import.meta.url),'utf8'),ui=readFileSync(new URL('../creative.mjs',import.meta.url),'utf8');
assert.match(html,/>Analyze park<\/button>/);assert.match(html,/>Stop analyzing<\/button>/);assert.match(ui,/retainAnalysis\(draft,code,i,r\)/);assert.match(ui,/'Analyze order'/);assert.doesNotMatch(html,/Check for solutions/);assert.doesNotMatch(ui,/'Count static solutions'/);assert.match(ui,/analyzeOrder\(p,i/);assert.match(ui,/Playtest layout/);
console.log('Unified analysis: real heuristic miss recovered, exact counts, replayable passing/mastery witnesses, zero, empty, path choice and cancellation validated.');
