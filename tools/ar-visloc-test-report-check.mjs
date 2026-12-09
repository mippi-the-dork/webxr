import assert from 'node:assert/strict';
import {reportMatches} from './ar-visloc-test-report.mjs';
for(const n of [0,1,2,10,11,100]){
 const report='Provider: visloc-marker\nVideo: 640 × 480 | tile taps: '+n+'\nPlaced: yes';
 assert(reportMatches({expected:'tile taps: '+n,report}));
 assert(!reportMatches({expected:'tile taps: '+(n+1),report}));
 assert(reportMatches({expected:'Placed: yes',report}));
}
assert(!reportMatches({expected:'tile taps: 1',report:'tile taps: 10'}));
assert(!reportMatches({expected:'tile taps: 0',report:'No report'}));
console.log('Exact report matching fixtures passed');
