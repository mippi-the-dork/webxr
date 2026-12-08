import {test} from 'node:test';import assert from 'node:assert/strict';import {ProcessingWindow} from '../shared/ar/performance.mjs';
test('processing measurements stay bounded and count calls rather than polling',()=>{
 const m=new ProcessingWindow({limit:10,budgetMs:20});for(let i=0;i<100;i++)m.add(i);m.add(NaN);
 const a=m.snapshot(1000);assert.equal(a.calls,100);assert.equal(a.windowSamples,10);assert.equal(a.overBudget,79);assert.equal(a.p95Ms,98);assert.equal(a.maxMs,99);
 for(let i=0;i<1000;i++)assert.deepEqual(m.snapshot(1100),a);
 m.add(3);assert.equal(m.snapshot(1600).calls,101);assert.equal(m.values.length,10);
});
