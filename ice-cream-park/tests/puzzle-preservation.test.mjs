import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Deliberately pinned to the accepted puzzle baseline. A failing hash calls for
// explicit review, not automatic regeneration. These are Git blob SHA-1 hashes.
// This protects authored content, reference layouts and Gold benchmarks; the
// simulation and replay tests independently check behavior.
const baseline=[
  [
    "campaign.mjs",
    "f6117288316e656736ff42a15a6a6d30a4577a15"
  ],
  [
    "bonus-orders.mjs",
    "653d067c792ad26779989f544e708d2d0a91b008"
  ],
  [
    "tests/solutions.json",
    "0c45b575eb1aaf31c95685fc52318a453dab522e"
  ],
  [
    "tests/bonus-solutions.json",
    "123f3a933a97e5ce45ea17d6e30d10a47b51be14"
  ],
  [
    "mastery-benchmarks.mjs",
    "1df528037f80cdb241c1bd8c7ba267b0323300b1"
  ]
];
for(const [path,expected] of baseline)test('preserve accepted puzzle baseline: '+path,()=>{
 const raw=readFileSync(new URL('../'+path,import.meta.url));
 const actual=createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex');
 assert.equal(actual,expected,'Protected puzzle source changed. Review the change and its effect on existing solutions and achievements before deliberately updating the baseline.');
});
