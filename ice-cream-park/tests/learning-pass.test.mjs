import test from 'node:test';
import assert from 'node:assert/strict';
import {PRACTICE,availablePractice,practiceOutcome,beginPractice,advancePractice,practiceSnapshot} from '../practice.mjs';
import {diagnoseCone,orderDiagnosis,traceLocations} from '../learning-feedback.mjs';
import {progressiveHints} from '../hints.mjs';
import {createPlaytestLog,reportOrderKey,REPORT_KEY} from '../playtest-log.mjs';
import {mechanicTemplate,MECHANIC_STARTERS,campaignTemplate} from '../creator-templates.mjs';
import {diagnoseOrder} from '../park-design.mjs';
import {fresh,boardFor,orderFor} from '../sim.mjs?v=20261208-25';
import {validateLevel,encodeLevel,decodeLevel} from '../level-codec.mjs';

test('each isolated practice has a passing and failing choice and can be stepped',()=>{
 for(const e of PRACTICE){const p=beginPractice(e.id,0);assert.equal(practiceSnapshot(p).done,false);advancePractice(p);assert.equal(practiceSnapshot(p).tick,1);advancePractice(p,true);assert.equal(practiceSnapshot(p).ok,true,e.id);assert.equal(practiceOutcome(e.id,1).ok,false,e.id);assert.ok(practiceSnapshot(p).history.length,e.id);}
 assert.deepEqual(availablePractice(0,0).map(e=>e.id),['timing','coverage','stack']);
 assert.ok(availablePractice(0,3).some(e=>e.id==='speed'));
 assert.ok(!availablePractice(6).some(e=>e.id==='bird'));
 assert.equal(availablePractice(0,0,true).length,PRACTICE.length);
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
