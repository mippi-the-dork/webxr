import test from 'node:test';
import assert from 'node:assert/strict';
import {orderTeachingFacts,modifiersFor} from '../modifier-guide.mjs';
import {beatExample,timingLesson,orderLesson,parkMechanicLessons} from '../onboarding.mjs';
import {progressiveHints} from '../hints.mjs';
import {traceActionLabel} from '../learning-feedback.mjs';

const ticket=(slot={})=>({count:2,required:1,recipe:['mango'],pace:1,inputs:[slot]});
const board={fixtures:[],logs:[],birds:[]};
test('the actual cone slots determine the modifiers and custom hint topics',()=>{
 const cases=[
  [{pace:.5},'slow',/half a tile/],
  [{pace:2},'fast',/two tiles/],
  [{phase:3},'shifted',/Entry beat/],
  [{stack:['mango']},'loaded',/starting scoops/],
  [{route:'choice'},'lane',/assigned path/],
  [{stack:['mango','apple']},'loaded',/top layer/],
  [{recipe:['mango','cherry']},null,/Cherry/]
 ];
 for(const [slot,modifier,hint] of cases){
  const w=ticket(slot);
  if(modifier)assert.ok(modifiersFor(w).includes(modifier),modifier);
  assert.match(progressiveHints({customLevel:{},wave:0},w,board)[0].text,hint);
 }
 const mixed={...ticket(),inputs:[{},{pace:2}]};
 assert.equal(orderTeachingFacts(mixed).mixed,true);
 assert.ok(modifiersFor(mixed).includes('mixed'));
});
test('custom park lessons reflect the actual board and available stands',()=>{
 assert.deepEqual(parkMechanicLessons(ticket(),board),[]);
 assert.deepEqual(parkMechanicLessons(ticket({recipe:['mango','cherry']}),board,{cherry:true}),[1]);
 assert.deepEqual(parkMechanicLessons(ticket({stack:['mango','apple']}),board,{unscoop:true}),[4]);
 assert.deepEqual(parkMechanicLessons(ticket(),{fixtures:[{type:'reclaim'}],logs:[{}],birds:[{}]},{upgrades:true}),[4,5,6,7,8]);
 assert.deepEqual(parkMechanicLessons(ticket(),board,{cherry:true,unscoop:true,reference:true}),[1,4]);
});
test('the timing example carries its scoop across beats and quota is visibly an example',()=>{
 assert.deepEqual([1,2,3,4].map(b=>beatExample(b).stack),Array.from({length:4},()=>['mango']));
 assert.match(timingLesson(2),/Mango scoop stays/);
 assert.match(timingLesson(4),/still carrying Mango/);
 assert.match(timingLesson(),/Waiting cones cannot receive scoops yet/);
 assert.match(orderLesson(ticket(),s=>s.join(' ')),/Example pass:/);
});
test('history labels distinguish actual changes from harmless hazard encounters',()=>{
 assert.equal(traceActionLabel({reason:'log',changed:false}),'Log crossed · cone empty');
 assert.equal(traceActionLabel({reason:'bird',changed:false,before:[]}),'Bird drop · cone empty');
 assert.equal(traceActionLabel({reason:'bird',changed:false,before:['dirty:mango']}),'Already spoiled · no change');
 assert.equal(traceActionLabel({reason:'bird',changed:true}),'Top scoop spoiled');
 assert.equal(traceActionLabel({reason:'empty',type:'cherry'}),'Cherry needs a scoop');
});
