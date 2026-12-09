import test from 'node:test';
import assert from 'node:assert/strict';
import {PRACTICE,availablePractice,practicePark,createPracticeGame,practiceAllowed} from '../practice.mjs';
import {diagnoseCone,orderDiagnosis,traceLocations} from '../learning-feedback.mjs';
import {progressiveHints} from '../hints.mjs';
import {createPlaytestLog,reportOrderKey,REPORT_KEY} from '../playtest-log.mjs';
import {mechanicTemplate,MECHANIC_STARTERS,campaignTemplate} from '../creator-templates.mjs';
import {diagnoseOrder} from '../park-design.mjs';
import {fresh,boardFor,orderFor,tileAt,build,move,upgrade,start,step} from '../sim.mjs?v=20261208-25';
import {validateLevel,encodeLevel,decodeLevel} from '../level-codec.mjs';

test('all 13 practice parks are editable real levels with a verified full order',()=>{
 const plans={timing:[[-2,1,'mango']],coverage:[],stack:[[-3,1,'mango'],[-2,-1,'apple']],speed:[[-2,1,'mango']],cherry:[[0,1,'cherry']],fast:[[-1,1,'apple']],clash:[[-3,1,'mango'],[1,1,'blackberry']],unscoop:[[0,1,'reclaim']],fixed:[[-2,-1,'apple']],patterns:[],hazard:[[-2,1,'apple']],bird:[[0,1,'reclaim'],[1,-1,'mango']],lanes:[]};
 const finish=g=>{assert.ok(start(g));for(let i=0;i<45&&g.phase==='run';i++)step(g,1);return g;};
 for(const e of PRACTICE){
  const p=practicePark(e.id);assert.deepEqual(decodeLevel(encodeLevel(p)),p);assert.equal(p.orders.length,1);assert.equal(p.orders[0].count,2);
  const g=createPracticeGame(e.id),b=boardFor(g),at=(x,z)=>tileAt(x,z,b).id;assert.equal(g.phase,'plan');step(g,.4);
  if(e.id==='coverage')assert.ok(move(g,at(-3,2),at(-3,1)));
  if(e.id==='patterns')assert.ok(upgrade(g,at(-3,2),'north'));
  if(e.id==='lanes'){assert.equal(g.routeChoice,0);g.routeChoice=1;}
  for(const [x,z,t] of plans[e.id])assert.ok(build(g,at(x,z),t),e.id);
  finish(g);assert.equal(g.phase,'won',e.id);assert.equal(g.correct,2,e.id);assert.ok(g.results.every(r=>r.ok&&r.history.length),e.id);
  // An unedited layout (or the wrong path) fails, so the learner must actually act.
  const wrong=createPracticeGame(e.id);finish(wrong);assert.equal(wrong.phase,'failed',e.id);
 }
 assert.deepEqual(availablePractice(0,0).map(e=>e.id),['timing','coverage']);
 assert.ok(availablePractice(0,1).some(e=>e.id==='stack'));
 assert.ok(availablePractice(0,3).some(e=>e.id==='speed'));
 assert.ok(!availablePractice(6).some(e=>e.id==='bird'));
 assert.equal(availablePractice(0,0,true).length,PRACTICE.length);
});
test('the two-path practice requires changing the default route and supports recovery after failure',()=>{
 const g=createPracticeGame('lanes');
 assert.equal(g.routeChoice,0);
 const finish=()=>{assert.ok(start(g));for(let i=0;i<45&&g.phase==='run';i++)step(g,1);};
 finish();
 assert.equal(g.phase,'failed');assert.equal(g.correct,0);
 assert.ok(g.results.length&&g.results.every(r=>!r.ok&&r.stack.length===0));
 g.routeChoice=1;
 finish();
 assert.equal(g.phase,'won');assert.equal(g.correct,2);
 assert.ok(g.results.every(r=>r.ok&&r.stack.join(',')==='mango'));
});
test('practice has independent game state and cannot launch from active or editor runs',()=>{
 const original=fresh(0),before=structuredClone(original),a=createPracticeGame('coverage'),b=createPracticeGame('coverage');
 const id=tileAt(-3,2,boardFor(a)).id;step(a,.4);assert.ok(move(a,id,tileAt(-3,1,boardFor(a)).id));assert.notDeepEqual(a.machines,b.machines);assert.deepEqual(original,before);
 assert.ok(practiceAllowed(original));for(const opt of ['paused','debug','test','pending','creator'])assert.equal(practiceAllowed(original,{[opt]:true}),false);
 start(original);assert.equal(practiceAllowed(original),false);
});
test('diagnosis distinguishes missing, extra, wrong, sequence, and spoiled layers',()=>{
 const check=(stack,expected,kind)=>assert.equal(diagnoseCone({stack,expected,ok:false}).kind,kind);
 check([],['mango'],'missing');check(['mango','apple'],['mango'],'extra');check(['apple'],['mango'],'wrong');check(['apple','mango'],['mango','apple'],'sequence');check(['dirty:mango'],['mango'],'spoiled');
 const history=[{reason:'clash',tile:3,slot:2},{reason:'clash',tile:3,slot:4},{reason:'bird',changed:false,tile:5,slot:5}];
 const r={stack:[],expected:['mango'],history,ok:false};const d=diagnoseCone(r);
 assert.deepEqual(d.causes.map(c=>c.reason),['clash']);assert.deepEqual(traceLocations(history,d.causes[0].indices),[3,2,4]);
 assert.deepEqual(orderDiagnosis([r,{ok:true},r]),{missing:2});
});
test('all 50 campaign orders have rule-based hint tiers without reading the layout',()=>{
 for(let i=0;i<50;i++){const g=fresh(Math.floor(i/5));g.wave=i;const w=orderFor(g),b=boardFor(g);const hints=progressiveHints(g,w,b);assert.equal(hints.length,3);assert.ok(hints.every(h=>h.text.length));g.machines.fill(null);assert.deepEqual(progressiveHints(g,w,b),hints);}
});
test('local report is off by default, bounded, persists only aggregate fields, and clears independently',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const r=createPlaytestLog(storage);assert.equal(r.enabled,false);r.add('campaign:0','attempts');assert.equal(r.snapshot().orders.length,0);r.setEnabled(true);r.add('campaign:0','attempts');r.add('campaign:0','planningSeconds',1.6);r.add('campaign:0','badField');r.add('invalid','visits');assert.equal(r.snapshot().orders.length,1);r.flush();assert.equal(createPlaytestLog(storage).snapshot().orders[0].planningSeconds,2);assert.equal(createPlaytestLog(storage).snapshot().orders[0].attempts,1);
 const key=reportOrderKey({customLevel:{},wave:0},'private-level-code');assert.match(key,/^park:[0-9a-f]{8}:0$/);assert.ok(!key.includes('private'));r.add(key,'visits');
 for(let i=0;i<200;i++)r.add('campaign:'+i,'visits');assert.equal(r.snapshot().orders.length,160);r.clear();assert.equal(r.snapshot().orders.length,0);assert.equal(r.enabled,true);assert.ok(map.has(REPORT_KEY));
});
test('creator starters preserve an authored order and round trip without copying a solution',()=>{
 for(let i=0;i<MECHANIC_STARTERS.length;i++){const s=MECHANIC_STARTERS[i],p=mechanicTemplate(i),source=campaignTemplate(s.level);assert.equal(p.orders.length,1);assert.deepEqual(p.orders[0],source.orders[s.order]);assert.deepEqual(decodeLevel(encodeLevel(p)),p);assert.equal(diagnoseOrder(p,0).blocked,0);}
});
test('creator checks incompatible incoming stacks without claiming that timing works',()=>{
 const p=campaignTemplate(0);p.machines=['mango'];p.orders=[{...p.orders[0],recipe:['mango'],inputs:[{stack:['mango','apple']}]}];const q=validateLevel(p);assert.equal(diagnoseOrder(q,0).blocked,q.orders[0].count);assert.match(diagnoseOrder(q,0).issues[0].text,/Unscooper/);
});
