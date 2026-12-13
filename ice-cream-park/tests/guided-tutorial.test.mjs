import test from 'node:test';
import assert from 'node:assert/strict';
import {GUIDED_LESSONS,loadTutorial,saveTutorial,pendingLesson,makeTutorial,tutorialStep,advanceTutorial,recordTutorialEvent} from '../guided-tutorial.mjs';
import {createPracticeGame} from '../practice.mjs';
import {boardFor,tileAt,build,move,swap,upgrade,start,step} from '../sim.mjs';
const initial=()=>({done:[],skipped:false});
test('mandatory tutorials follow campaign order and skip previously passed introductions',()=>{
 const p=initial();assert.equal(pendingLesson(p,0),'timing');p.done.push('timing');
 assert.equal(pendingLesson(p,0),'coverage');p.done.push('coverage');assert.equal(pendingLesson(p,0),null);
 assert.equal(pendingLesson(p,1),'stack');p.done.push('stack');assert.equal(pendingLesson(p,2),null);
 assert.equal(pendingLesson(p,3),'speed');p.done.push('speed');assert.equal(pendingLesson(p,5),'cherry');p.done.push('cherry');assert.equal(pendingLesson(p,6),'cherry-empty');p.done.push('cherry-empty');assert.equal(pendingLesson(p,9),'fast');p.done.push('fast');assert.equal(pendingLesson(p,10),'clash');p.done.push('clash');assert.equal(pendingLesson(p,20),'unscoop');p.done.push('unscoop');assert.equal(pendingLesson(p,24),null);assert.equal(pendingLesson(p,25),'fixed');p.done.push('fixed');assert.equal(pendingLesson(p,29),null);assert.equal(pendingLesson(p,30),'patterns');p.done.push('patterns');assert.equal(pendingLesson(p,35),'hazard');p.done.push('hazard');assert.equal(pendingLesson(p,40),'bird');p.done.push('bird');assert.equal(pendingLesson(p,41),'entry-beat');p.done.push('entry-beat');assert.equal(pendingLesson(p,43),'bird-empty');p.done.push('bird-empty');assert.equal(pendingLesson(p,45),'lanes');p.done.push('lanes');assert.equal(pendingLesson(p,49),null);
 assert.equal(pendingLesson(initial(),5,{0:{perfect:true},1:{perfect:true},3:{perfect:true},5:{perfect:true}}),null);
 assert.equal(pendingLesson({done:[],skipped:true},0),null);
});
test('tutorial progress survives a storage round trip and malformed records recover',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 assert.deepEqual(loadTutorial(storage),initial());
 assert.ok(saveTutorial(storage,{done:['timing','bad'],skipped:true}));
 assert.deepEqual(loadTutorial(storage),{done:['timing'],skipped:true});
 assert.equal(saveTutorial(null,initial()),false);
});
test('all sixteen guided lessons use valid targets and reach a successful real simulation outcome',()=>{
 for(const id of Object.keys(GUIDED_LESSONS)){
  const g=createPracticeGame(id),b=boardFor(g),t=makeTutorial(id);let selected=null,inspect=-1;
  const at=(x,z)=>tileAt(x,z,b).id;
  assert.equal(advanceTutorial(t,'finish'),false);
  for(const spec of GUIDED_LESSONS[id]){
   assert.equal(tutorialStep(t),spec);
   if(spec.action==='palette')selected='mango';
   if(spec.action==='tile'){
    const slot=at(spec.target.x,spec.target.z);
    if(spec.expect.inspect){assert.ok(g.machines[slot]);inspect=slot;}
    else if(selected){assert.ok(build(g,slot,selected));selected=null;}
    else if(g.machines[slot]){assert.ok(swap(g,inspect,slot));inspect=slot;}
    else{assert.ok(move(g,inspect,slot));inspect=slot;}
    if(spec.expect.type)assert.equal(g.machines[slot].type,spec.expect.type);
    if(spec.expect.empty)assert.equal(g.machines[at(...spec.expect.empty)],null);
   }
   if(spec.action==='hold'){inspect=at(spec.target.x,spec.target.z);assert.ok(g.machines[inspect]);}
   if(spec.action==='pattern'){assert.ok(upgrade(g,inspect,'north'));assert.equal(g.machines[inspect].pattern,'north');}
   if(spec.target.coverage){const slot=at(...spec.target.coverage);assert.ok(g.machines[slot]);}
   if(spec.action==='route'){assert.equal(g.routeChoice,0);assert.equal(spec.target.selector,'#route-b');g.routeChoice=1;}
   if(spec.action==='start')assert.ok(start(g));
   if(spec.action==='observe'){
    assert.equal(recordTutorialEvent(t,{kind:'process',type:spec.type||'mango',changed:false}),false);
    for(let i=0;i<240&&g.phase==='run'&&!t.observed;i++){step(g,.1);for(const e of g.events)recordTutorialEvent(t,e);}
    assert.ok(t.observed,id+' observation never occurred');assert.ok(Number.isInteger(t.eventTile));
   }
   if(spec.action==='finish'){
    for(let i=0;i<600&&g.phase==='run';i++)step(g,.1);
    assert.equal(g.phase,'won',id);assert.equal(g.correct,2,id);
   }
   assert.ok(advanceTutorial(t,spec.action));
  }
  assert.equal(tutorialStep(t),null);
 }
});

test('guided lesson definitions have complete instruction text and supported actions',()=>{
 assert.equal(Object.keys(GUIDED_LESSONS).length,16);
 for(const [id,steps] of Object.entries(GUIDED_LESSONS))for(const [i,s] of steps.entries()){
  assert.ok(typeof s.title==='string'&&s.title.trim(),id+': '+i+' title');
  assert.ok(typeof s.body==='string'&&s.body.trim(),id+': '+i+' body');
  assert.ok(['continue','palette','tile','start','observe','finish','hold','pattern','route'].includes(s.action),id+': '+i+' action');
  assert.ok(s.target,id+': '+i+' target');
 }
});
