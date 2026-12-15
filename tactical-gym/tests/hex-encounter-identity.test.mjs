import test from 'node:test';import assert from 'node:assert/strict';import {encounterCatalog,openingProbe,OBJECTIVE_TYPES,encounterPressure} from '../hex-encounter-identity.mjs';import {encounterState,ENCOUNTERS} from '../hex-encounters.mjs';
test('every encounter has a grounded objective and composition identity',()=>{const rows=encounterCatalog();assert.equal(rows.length,Object.keys(ENCOUNTERS).length);for(const r of rows){assert.ok(OBJECTIVE_TYPES[r.kind]);assert.ok(r.enemyCount>0);assert.ok(r.heightSpan>=0);assert.equal(r.kind,encounterState(r.id).objective?.kind??'combat');}});
test('hex opening probe is pure and reports bounded legal setups',()=>{for(const id of ['ridge','defend','watchtower','floodgate']){const s=encounterState(id),before=JSON.stringify(s),p=openingProbe(s);assert.equal(JSON.stringify(s),before);assert.ok(p.improvedSetups<=p.terrainActions);assert.ok(p.examples.length<=3);}});


test('encounter pressure distinguishes authored objective and enemy mechanics without mutating state',()=>{
 const rows=Object.keys(ENCOUNTERS).map(id=>{const s=encounterState(id),before=JSON.stringify(s),p=encounterPressure(s);assert.equal(JSON.stringify(s),before);assert.equal(p.objective,s.objective?.kind??'combat');return [id,p];});
 const byId=Object.fromEntries(rows);
 assert.equal(byId.defend.objective,'defend');assert.equal(byId.escort.objective,'escort');
 assert.equal(byId.quarry.area,1);assert.equal(byId.causeway.terrain,1);assert.equal(byId.terraces.leap,1);
 assert.ok(byId.citadel.terrain>0);assert.ok(byId.warden.displacement>0);
 assert.ok(byId.watchtower.elevated>0);
});
