import test from 'node:test';
import assert from 'node:assert/strict';
import {MODIFIERS} from '../sim.mjs';
import {rewardContext} from '../presentation.mjs';
import {rewardStudy} from './reward-pool-audit.mjs';
test('Every modifier has a contextual use case',()=>{for(const id of Object.keys(MODIFIERS))assert.ok(rewardContext(id).useCase,id);});
test('Single-effect overlaps distinguish jobs from redundant upgrades',()=>{assert.equal(rewardContext('deadeye',['highground']).fullyShared,true);assert.equal(rewardContext('guardian',['stance']).fullyShared,false);assert.equal(rewardContext('fault',['landslide']).fullyShared,false);assert.equal(rewardContext('landslide',['fault']).fullyShared,true);});
test('Cross-character complementary reward context is symmetric',()=>{assert.ok(rewardContext('uplift',['highground']).synergy.length);assert.ok(rewardContext('highground',['uplift']).synergy.length);});
test('Reward audit completes a deterministic twelve-stage trajectory',()=>{const a=rewardStudy(42,'synergy','sniper');assert.deepEqual(a,rewardStudy(42,'synergy','sniper'));assert.equal(a.rows.length,12);for(const row of a.rows)assert.ok(row.choice==='skip'||row.entries.some(e=>e.id===row.choice));});
