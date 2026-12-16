import assert from 'node:assert/strict';
import {performanceCapture,captureText} from './diagnostics.mjs';
const c=performanceCapture();assert.equal(c.summary(),null);
for(let i=0;i<100;i++)c.push({frame:i===99?1200:i>=95?30:16,simulation:3,render:2,interface:1,steps:1},i);
const q=c.summary();assert.equal(q.samples,100);assert.equal(q.p95,16);assert.equal(q.p99,30);assert.equal(q.max,1200);assert.equal(q.longFrames,1);assert.equal(q.over25ms,5);assert.equal(q.overflow,1);assert.equal(q.peakEnemies,99);assert.equal(q.simulation,3);assert.ok(captureText(q).includes('p99 30.00'));c.reset();assert.equal(c.summary(),null);console.log('P3.2 bounded performance capture passed');
