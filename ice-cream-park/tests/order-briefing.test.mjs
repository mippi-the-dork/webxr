import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {campaignBriefing} from '../briefing.mjs';
import {WAVES,LEVELS,coneSpec} from '../sim.mjs';
import {LEVEL_LESSONS} from '../campaign.mjs';
import {BONUS_ORDERS} from '../bonus-orders.mjs';
import {modifiersFor,MODIFIER_LESSONS} from '../modifier-guide.mjs';
import {orderLesson,modifierVisual} from '../onboarding.mjs';
import {resultReportVisibility} from '../attempt-report.mjs';
const stack=items=>items.join(' › ')||'EMPTY';
const all=Object.keys(MODIFIER_LESSONS);
const firstUses={slow:3,loaded:5,mixed:7,fast:9,shifted:41,lane:45};
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
function actualKeys(w){
 const specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i));
 return Object.entries({
  slow:specs.some(x=>x.pace===.5),fast:specs.some(x=>x.pace===2),loaded:specs.some(x=>x.stack.length),
  mixed:specs.some(x=>JSON.stringify(x)!==JSON.stringify(specs[0])),shifted:specs.some(x=>x.phase!==1),
  lane:specs.some(x=>x.route===1)||w.inputs?.some(x=>x.route==='choice')
 }).filter(([,v])=>v).map(([k])=>k);
}
test('all 50 campaign orders teach the actual mechanics, not stale seen flags or a neighboring order',()=>{
 const first={};
 for(const [wave,w] of WAVES.entries()){
  const b=campaignBriefing(wave,all),fresh=campaignBriefing(wave),replay=campaignBriefing(wave,all,{replay:true});
  assert.ok(b.focus.length>20,wave);assert.equal(b.level,Math.floor(wave/5));assert.equal(b.order,wave%5);
  assert.deepEqual(b.active,actualKeys(w),wave);assert.deepEqual(fresh.detailed,b.active,wave);
  assert.deepEqual(replay.detailed,b.active,wave);assert.deepEqual(b.detailed,b.first,wave);
  assert.deepEqual(b.reminders,b.active.filter(k=>!b.first.includes(k)),wave);
  for(const k of b.first){assert.equal(first[k],undefined);first[k]=wave;}
  assert.equal(b.levelLesson,wave%5===0);
  assert.equal(campaignBriefing(wave,all,{includeLevel:true}).levelLesson,true);
  const h=orderLesson(w,stack);
  for(let i=0;i<w.count;i++){const c=coneSpec(w,i);assert.ok(h.includes(stack(c.recipe)),wave);assert.ok(h.includes(stack(c.stack)),wave);}
  assert.ok(LEVEL_LESSONS[b.level].steps.length);
 }
 assert.deepEqual(first,firstUses);
 assert.equal(campaignBriefing(3,all).practice,'speed');assert.equal(campaignBriefing(9,all).practice,'fast');
 assert.equal(campaignBriefing(4,all).practice,null,'do not send normal-speed players to the speed practice');
 assert.equal(campaignBriefing(45).practice,'lanes');
 assert.equal(campaignBriefing(6).practice,'cherry-empty');
 assert.equal(campaignBriefing(41,all).practice,'entry-beat');
 assert.equal(campaignBriefing(43).practice,'bird-empty');
 assert.match(campaignBriefing(46).focus,/paths are assigned/);
 assert.ok(LEVELS[5].fixtures.length&&LEVELS[6].lots.length&&LEVELS[7].logs.length&&LEVELS[8].birds.length&&LEVELS[9].routes.length===2);
});
test('all 30 bonus orders derive their active modifiers from the actual ticket; variants are labeled distinctly',()=>{
 for(const w of BONUS_ORDERS)assert.deepEqual(modifiersFor(w),actualKeys(w));
 assert.match(orderLesson(WAVES[3],stack),/>½×<\/span>/);
 assert.doesNotMatch(modifierVisual('slow',stack),/2×/);
 assert.doesNotMatch(modifierVisual('fast',stack),/½×/);
 assert.match(orderLesson(WAVES[14],stack),/>1×<\/span>[\s\S]*>2×<\/span>/);
 assert.match(orderLesson(WAVES[0],stack),/Entry beat 1/);
 assert.match(orderLesson(WAVES[41],stack),/Entry beat 1[\s\S]*Entry beat 3/);
 assert.match(modifierVisual('shifted',stack,WAVES[43]),/2 · IN/);
 assert.doesNotMatch(modifierVisual('shifted',stack,WAVES[43]),/3 · IN/);
 assert.match(orderLesson(WAVES[45],stack,1),/Path choice: B/);
 assert.match(orderLesson(WAVES[46],stack),/Path A[\s\S]*Path B/);
 assert.deepEqual(modifiersFor({recipe:['mango'],count:2,pace:1,mixed:true}),['loaded','mixed']);
});
test('the detailed report stays expanded until dismissed and can be reopened for every finished outcome',()=>{
 for(const phase of ['failed','complete','won']){
  const outcome=phase==='failed'?'fail':'pass';
  assert.deepEqual(resultReportVisibility(phase,false),{panel:true,button:false,outcome});
  assert.deepEqual(resultReportVisibility(phase,true),{panel:false,button:true,outcome});
  assert.deepEqual(resultReportVisibility(phase,false),{panel:true,button:false,outcome});
 }
 for(const phase of ['plan','run'])for(const collapsed of [true,false]){
  assert.deepEqual(resultReportVisibility(phase,collapsed),{panel:false,button:false,outcome:'pass'});
 }
});
test('the UI uses one briefing path and provides labeled, accessible report controls',()=>{
 const main=read('main.mjs'),html=read('index.html'),css=read('style.css');
 assert.match(main,/function showModifierIntro\(\)\{showGuide\(true,false,false\);\}/);
 assert.match(main,/renderOrderBrief\(replay,includeLevel\)/);
 assert.match(main,/campaignBriefing\(game.wave,modifierSeen/);
 for(const id of ['order-report-open','order-report-close']){
  assert.match(html,new RegExp('id="'+id+'"[^>]*aria-label='));
  assert.ok(css.includes('#'+id));assert.ok(main.includes("$('"+id+"').onclick"));
 }
 assert.match(html,/<div id="results"[^>]*><div id="results-content"><\/div><button id="order-report-close"/);
 assert.match(html,/id="order-report-open"[^>]*aria-controls="results"/);
 const celebration=html.match(/<div id="order-toast".*?(?=\n)/)[0];
 assert.doesNotMatch(celebration,/order-report-(?:close|open)/);
 assert.match(main,/function clearOrderFeedback\(\)\{\s*reportCollapsed=false/);
 assert.match(main,/resultReportVisibility\(game.phase,reportCollapsed\)/);
 assert.match(main,/renderAttemptReport\(\);if\(\['failed','complete','won'\]\.includes\(game.phase\)\)\{\$\('results-content'\)\.innerHTML=/);
 assert.match(main,/orderToastLife=milestone\?4:2.6/);
 assert.match(main,/if\(orderToastLife<=0\)\{\$\('order-toast'\)\.hidden=true;\$\('confetti'\)\.replaceChildren\(\);\}/);
 assert.match(main,/reportCollapsed=saved.reportCollapsed/);
 assert.match(main,/reportCollapsed=!!viewHandoff\?\.reportCollapsed/);
});

test('briefings mirror live ticket speeds, entrance arrows, input icons and type numbering for every order',()=>{
 for(const w of [...WAVES,...BONUS_ORDERS])for(const choice of [0,1]){
  const all=Array.from({length:w.count},(_,i)=>coneSpec(w,i,choice)),unique=[...new Map(all.map(s=>[JSON.stringify(s),s])).values()];
  const h=orderLesson(w,stack,choice);
  assert.equal((h.match(/class="lesson-cone-type"/g)||[]).length,unique.length);
  assert.equal((h.match(/class="order-cone"/g)||[]).length,unique.length);
  assert.deepEqual([...h.matchAll(/class="order-speed"[^>]*>.*?<\/svg>([^<]+)<\/span>/g)].map(m=>m[1]),unique.map(s=>s.pace===.5?'½×':s.pace+'×'));
  assert.deepEqual([...h.matchAll(/class="order-entry-beat path-([ab])"[^>]*>Entry beat (\d)/g)].map(m=>[m[1],Number(m[2])]),unique.map(s=>[s.route?'b':'a',s.phase]));
  const seq=h.match(/class="lesson-sequence"><small>CONE ORDER<\/small>(.*?)<\/div>/);
  if(unique.length>1)assert.deepEqual([...seq[1].matchAll(/<b>(\d+)<\/b>/g)].map(m=>Number(m[1])),all.map(s=>unique.findIndex(u=>JSON.stringify(u)===JSON.stringify(s))+1));
  else assert.equal(seq,null);
 }
 const same={recipe:['mango'],count:2,pace:1,inputs:[{route:'choice'},{route:0}]};
 assert.equal((orderLesson(same,stack,0).match(/class="lesson-cone-type"/g)||[]).length,1);
 assert.equal((orderLesson(same,stack,1).match(/class="lesson-cone-type"/g)||[]).length,2);
 assert.match(modifierVisual('shifted',stack,WAVES[41]),/1 · IN[\s\S]*3 · IN/);
});
