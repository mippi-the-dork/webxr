import test from 'node:test';import assert from 'node:assert/strict';
import {COMPACT_CANDIDATES,compactCandidate} from '../hex-spatial-candidates.mjs';
import {encounterState} from '../hex-encounters.mjs';
import {spatialProfile} from '../hex-spatial-audit.mjs';
import {validState,unit,targets,act,checkpoint} from '../hex-combat.mjs';
test('M04 compact candidates use nineteen connected tiles and independent deployments without replacing campaign layouts',()=>{
 for(const [id,c] of Object.entries(COMPACT_CANDIDATES)){
  const s=compactCandidate(id),p=spatialProfile(s),original=encounterState(c.base);
  assert.ok(validState(s));assert.equal(p.tiles,19);assert.equal(p.components,1);assert.equal(p.nearestEnemy,1);
  assert.equal(original.tiles.length,37);assert.equal(s.objective?.kind,original.objective?.kind);
  for(const hero of ['v','r','g'])assert.ok(targets(s,hero,'move').length>0);
  assert.ok(targets(s,'v','strike').length+targets(s,'v','shove').length>0);
  assert.ok(targets(s,'r','shoot').length>0);
  assert.ok(targets(s,'g','raise').length>0&&targets(s,'g','lower').length>0);
  assert.deepEqual(checkpoint(s).coordinates,s.coordinates);
 }
});
test('M04 compact alley permits immediate Vanguard engagement and Ranger follow-up',()=>{
 const s=compactCandidate('alley'),enemy=unit(s,'as'),hp=enemy.hp;
 assert.ok(act(s,'v','strike',enemy.pos).ok);assert.ok(enemy.hp<hp);
 assert.ok(targets(s,'r','shoot').length>0);
});
