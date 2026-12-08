import assert from 'node:assert/strict';
import {analyzeOrder,censusText,censusProgressText,WORKSHOP_SOLUTION_CAP} from '../creator-census.mjs';
import {findLayout} from '../creative-solver.mjs';
import {newPark,replayOrder} from '../creative-core.mjs';
import {campaignTemplate} from '../creator-templates.mjs';
import {validateLevel} from '../level-codec.mjs';
import {readFileSync} from 'node:fs';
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
assert.equal(r.countCap,WORKSHOP_SOLUTION_CAP);assert.equal(first.countCap,100000);
assert.match(censusText(r),/100,000\+ passing · 236 full mastery/);
assert.match(censusProgressText({...r,passingDone:true,masteryDone:true,phase:'passing'}),/100,000\+ passing · 236 mastery/);
const p=validateLevel({...newPark(),machines:['mango'],upgrades:false,orders:[{...newPark().orders[0],par:0,cartPar:0}]});
const passing=await analyzeOrder(p,0,{quickSearch:false});assert.ok(passing.exact&&passing.passing>0&&!passing.mastery);examples(p,0,passing);
const zero=validateLevel({...p,machines:[]});const none=await analyzeOrder(zero,0,{quickSearch:false});assert.ok(none.exact);assert.deepEqual([none.passing,none.mastery],[0,0]);examples(zero,0,none);
const incoming=validateLevel({...p,orders:[{...p.orders[0],money:0,inputs:[{stack:['mango']}]}]});
const empty=await analyzeOrder(incoming,0,{quickSearch:false});assert.equal(empty.passing,1);assert.equal(empty.mastery,1);assert.deepEqual(empty.examples.passing.layout.carts,[]);examples(incoming,0,empty);
const two=campaignTemplate(9),choice=await analyzeOrder(two,0,{quickSearch:false,frontierOnly:true,cancel:()=>false});assert.ok(choice.passing>0);examples(two,0,choice);
let stop=false;const partial=await analyzeOrder(hard,3,{quickSearch:false,progressInterval:0,sliceMs:1,cancel:()=>stop,onProgress:(n,t,k,s)=>{if(s.examples?.passing)stop=true;}});
assert.ok(partial.cancelled&&!partial.exact&&partial.passing>0);examples(hard,3,partial);
const html=readFileSync(new URL('../creative.html',import.meta.url),'utf8'),ui=readFileSync(new URL('../creative.mjs',import.meta.url),'utf8');
assert.match(html,/>Analyze park<\/button>/);assert.match(ui,/'Analyze order'/);assert.doesNotMatch(html,/Check for solutions/);assert.doesNotMatch(ui,/'Count static solutions'/);assert.match(ui,/analyzeOrder\(p,i/);assert.match(ui,/Playtest layout/);
console.log('Unified analysis: real heuristic miss recovered, exact counts, replayable passing/mastery witnesses, zero, empty, path choice and cancellation validated.');
