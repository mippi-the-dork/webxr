import test from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTERS,ACT_POOLS,newExpedition,routeOptions,bossNode,battleFor} from '../expedition.mjs';
import {encounterGuidance,ENCOUNTER_GUIDANCE} from '../presentation.mjs';
import {copy,validSave} from '../sim.mjs';
test('Every first-act route and boss has meaningful optional guidance',()=>{
 const required=['ridge','defend','capture','escort','survive',...ACT_POOLS[0],'warden','oracle','titan'];
 for(const id of required){assert.ok(ENCOUNTERS[id],id);const g=encounterGuidance(id);assert.ok(g,id);for(const field of ['focus','hint','mastery'])assert.ok(typeof g[field]==='string'&&g[field].length>8,id+' '+field);}
 assert.equal(new Set(required.map(id=>encounterGuidance(id).focus)).size,required.length);
});
test('Guidance covers actual first-act route choices across seeded expeditions',()=>{
 for(let seed=0;seed<64;seed++){const r=newExpedition(seed);for(let stage=0;stage<3;stage++){const routes=routeOptions({...r,stage,status:'route'});assert.ok(routes.length);for(const id of routes)assert.ok(encounterGuidance(id),id);}assert.ok(encounterGuidance(bossNode(r,3)));}
});
test('Guidance never changes combat state or adds victory requirements',()=>{
 for(const id of Object.keys(ENCOUNTER_GUIDANCE)){const r=newExpedition(1),s=battleFor(id,r.hp,[],r.catalog),before=copy(s);assert.ok(validSave(s),id);encounterGuidance(id);assert.deepEqual(s,before);}
 assert.equal(encounterGuidance('unknown'),null);
});
