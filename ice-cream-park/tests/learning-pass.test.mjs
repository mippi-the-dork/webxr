import test from 'node:test';
import assert from 'node:assert/strict';
import {PRACTICE,availablePractice,practicePark,createPracticeGame,practiceAllowed} from '../practice.mjs';
import {diagnoseCone,orderDiagnosis,traceLocations} from '../learning-feedback.mjs';
import {progressiveHints} from '../hints.mjs';
import {createPlaytestLog,reportOrderKey,REPORT_KEY} from '../playtest-log.mjs';
import {mechanicTemplate,MECHANIC_STARTERS,campaignTemplate} from '../creator-templates.mjs';
import {diagnoseOrder} from '../park-design.mjs';
import {fresh,boardFor,orderFor,tileAt,build,move,swap,sell,upgrade,patternOptions,unlocked,TYPES,coneSpec,start,step} from '../sim.mjs?v=20261208-25';
import {validateLevel,encodeLevel,decodeLevel} from '../level-codec.mjs';

const finish=g=>{assert.ok(start(g));for(let i=0;i<60&&g.phase==='run';i++)step(g,1);return g;};
const intended={
 timing:'build mango area -2,1',coverage:'move -3,2 to -3,1',stack:'swap -2,-1 with 1,1',
 speed:'move -3,1 to -2,1',cherry:'move 3,1 to 0,1','cherry-empty':'move -1,1 to 3,1',
 fast:'move -3,1 to -1,1',clash:'move -3,-1 to 1,1',unscoop:'move -3,1 to 0,1',
 fixed:'move 0,1 to -2,-1',patterns:'upgrade -3,2 north',hazard:'move -3,1 to 1,1',
 bird:'move -3,1 to 0,1','entry-beat':'move -3,1 to -1,1','bird-empty':'move -3,1 to 1,1',lanes:'choose B'
};
function practiceActions(g,e){
 const b=boardFor(g),lots=b.tiles.filter(t=>t.kind==='empty'),out=[];
 const add=(label,apply)=>out.push({label,apply});
 for(const t of lots){
  const pos=t.x+','+t.z;
  for(const type of Object.keys(TYPES).filter(k=>unlocked(g,k)))for(const p of e.upgrades?['area',...patternOptions(type)]:['area'])add('build '+type+' '+p+' '+pos,a=>build(a,t.id,type,p));
  const m=g.machines[t.id];if(!m||m.fixed)continue;
  add('sell '+pos,a=>sell(a,t.id));
  for(const u of lots){if(t.id===u.id)continue;add('move '+pos+' to '+u.x+','+u.z,a=>move(a,t.id,u.id));if(t.id<u.id)add('swap '+pos+' with '+u.x+','+u.z,a=>swap(a,t.id,u.id));}
  for(const p of patternOptions(m.type))add('upgrade '+pos+' '+p,a=>upgrade(a,t.id,p));
 }
 if(e.extraPaths)add('choose B',a=>{a.routeChoice=1;return true;});
 return out;
}
test('every practice park starts wrong and has exactly one successful single planning action',()=>{
 assert.deepEqual(PRACTICE.map(e=>e.id).sort(),Object.keys(intended).sort());
 for(const e of PRACTICE){
  const p=practicePark(e.id);assert.deepEqual(decodeLevel(encodeLevel(p)),p);assert.equal(p.orders.length,1);assert.equal(p.orders[0].count,2);
  assert.ok(p.lots.length<=3,e.id+' has too many plots');
  const g=createPracticeGame(e.id);
  assert.equal(finish(structuredClone(g)).phase,'failed',e.id+' default must fail');
  for(const delay of [.2,1.1,2.2,3.3,4.4,10]){const waiting=structuredClone(g);step(waiting,delay);assert.equal(finish(waiting).phase,'failed',e.id+' must fail after waiting '+delay+'s');}
  const passing=[];
  for(const {label,apply} of practiceActions(g,e)){
   const a=structuredClone(g);if(!apply(a))continue;
   finish(a);if(a.phase==='won'){assert.equal(a.correct,2);assert.ok(a.results.every(r=>r.ok&&r.history.length));passing.push(label);}
  }
  assert.deepEqual(passing,[intended[e.id]],e.id);
 }
 assert.deepEqual(availablePractice(0,0).map(e=>e.id),['timing','coverage']);
 assert.ok(availablePractice(0,1).some(e=>e.id==='stack'));
 assert.ok(availablePractice(0,3).some(e=>e.id==='speed'));
 assert.ok(!availablePractice(6).some(e=>e.id==='bird'));
 assert.ok(!availablePractice(8,0).some(e=>e.id==='entry-beat'));
 assert.ok(availablePractice(8,1).some(e=>e.id==='entry-beat'));
 assert.ok(availablePractice(1,1).some(e=>e.id==='cherry-empty'));
 assert.ok(availablePractice(8,3).some(e=>e.id==='bird-empty'));
 assert.equal(availablePractice(0,0,true).length,PRACTICE.length);
});
test('practice wrong states and correct outcomes demonstrate the intended rules',()=>{
 const run=(id,correct=false)=>{
  const g=createPracticeGame(id);
  if(correct)assert.ok(practiceActions(g,PRACTICE.find(e=>e.id===id)).find(a=>a.label===intended[id]).apply(g));
  return finish(g).results[0].history;
 };
 assert.ok(run('cherry',true).some(h=>h.reason==='capped'&&!h.changed));
 assert.ok(run('cherry-empty').some(h=>h.type==='cherry'&&h.reason==='empty'&&!h.changed&&h.before.length===0));
 const log=run('hazard',true);assert.deepEqual(log.map(h=>[h.type,h.before,h.after]),[['log',['apple'],[]],['mango',[],['mango']]]);
 const bird=run('bird-empty',true);assert.deepEqual(bird.map(h=>[h.type,h.changed,h.pulse,h.after]),[['bird',false,4,[]],['mango',true,4,['mango']]]);
 assert.ok(run('bird-empty').some(h=>h.reason==='bird'&&h.changed));
 assert.equal(coneSpec(orderFor(createPracticeGame('entry-beat')),0).phase,3);
 assert.ok(run('entry-beat',true).some(h=>h.type==='mango'&&h.pulse===2&&h.beat===1));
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
