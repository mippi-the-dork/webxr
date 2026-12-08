import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {auditOrders,auditTable,restrictionCases} from './pacing-audit.mjs';
import {campaignDifficulty} from '../campaign-difficulty.mjs';
import {orderLesson,speedLesson} from '../onboarding.mjs';
import {WAVES} from '../sim.mjs';
test('all 80 audited orders retain their certified mastery and count semantics',()=>{
 const rows=auditOrders(),a=rows.slice(0,50),b=rows.slice(50);
 assert.equal(rows.length,80);assert.equal(rows.reduce((n,r)=>n+r.correct,0),349);
 assert.ok(rows.every(r=>r.correct===r.cones&&r.mastery&&r.pass>=r.masteryCount&&r.masteryCount>0));
 assert.deepEqual(a.filter(r=>r.gold>0).map(r=>r.wave),[32,42,45,48,49]);
 assert.deepEqual(a.filter(r=>r.pass!==r.perfect).map(r=>r.wave),[42]);
 assert.deepEqual(b.filter(r=>r.passDone&&r.pass<=2).map(r=>r.wave),[56,62,71]);
 assert.equal(b.filter(r=>!r.passDone).length,4);assert.equal(b.filter(r=>!r.masteryDone).length,3);
 assert.deepEqual(a.filter(r=>r.baseRating!==r.rating).map(r=>[r.wave,r.baseRating,r.rating]),[[30,2,3],[34,3,4],[35,4,3]]);
 assert.ok(fs.readFileSync(new URL('./campaign-pacing-audit.md',import.meta.url),'utf8').includes(auditTable(rows)),'regenerate table with node tests/pacing-audit.mjs');
 for(const r of restrictionCases.filter(x=>x.restriction==='area-only'&&x.expected[0]===0))assert.ok(campaignDifficulty(r.wave).reasons.includes('A fixed layout requires a different pattern'));
});
test('quota example illustrates an early rejection and all arrival markers stay equal',()=>{
 const html=orderLesson(WAVES[1],x=>x.join(' '));
 assert.match(html,/Example passing result/);assert.match(html,/aria-label="Rejected">×<\/i><i class="required"/);
 assert.match(html,/any 2 accepted cones pass the order/);
 const exact=orderLesson(WAVES[0],x=>x.join(' '));assert.doesNotMatch(exact,/aria-label="Rejected"/);
 const main=fs.readFileSync(new URL('../main.mjs',import.meta.url),'utf8'),section=main.slice(main.indexOf('function updateOrderResults()'),main.indexOf('function updateStats()'));
 assert.match(section,/All '\+w.count\+' arrivals, in exit order/);
 assert.doesNotMatch(section,/spare|First '\+required/);
});
test('speed illustration uses common tile centers, not one step per half-tile',()=>{
 const html=speedLesson();assert.equal((html.match(/<i class=/g)||[]).length,9);
 assert.match(html,/left:25%/);assert.match(html,/left:50%/);assert.match(html,/left:100%/);
 assert.match(html,/Each tick mark is one tile center/);
});
