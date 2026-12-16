import test from 'node:test';
import assert from 'node:assert/strict';
import {BATTLEFIELD_ARCHETYPES,FORMATION_FAMILIES,archetypeFootprint,formationMetrics,formationFitsFamily,archetypeAllowsObjective} from '../hex-generation-archetypes.mjs';
import {hexDisk,hexKey,hexNeighbors} from '../hex.mjs';

test('E7B every declared archetype radius produces a deterministic connected footprint',()=>{
 const rows=[];
 for(const [id,a] of Object.entries(BATTLEFIELD_ARCHETYPES))for(const radius of a.radii){
  const f=archetypeFootprint(id,radius);
  assert.deepEqual(f,archetypeFootprint(id,radius));
  assert.ok(f.cells.length>=a.min&&f.cells.length<=a.max,id);
  const keys=new Set(f.cells.map(hexKey)),seen=new Set([hexKey(f.cells[0])]),queue=[f.cells[0]];
  assert.equal(keys.size,f.cells.length);
  for(let i=0;i<queue.length;i++)for(const p of hexNeighbors(queue[i])){const k=hexKey(p);if(keys.has(k)&&!seen.has(k)){seen.add(k);queue.push(p);}}
  assert.equal(seen.size,keys.size,id);
  assert.deepEqual(f.omit,hexDisk(radius).filter(p=>!keys.has(hexKey(p))));
  for(const objective of a.objectives)assert.ok(archetypeAllowsObjective(id,objective));
  assert.equal(archetypeAllowsObjective(id,'invalid-objective'),false);
  rows.push({id,radius,tiles:f.cells.length,omitted:f.omit.length});
 }
 assert.throws(()=>archetypeFootprint('unknown',3));
 assert.throws(()=>archetypeFootprint('compact',5));
 console.log('S05_E7B_FOOTPRINTS '+JSON.stringify(rows));
});
test('E7B formation families distinguish geometry without character identities',()=>{
 const examples={cluster:[[0,0],[1,0],[0,1]],line:[[-2,0],[0,0],[2,0]],wedge:[[0,-1],[-1,1],[1,0]],staggered:[[-2,1],[0,-1],[1,1]],flank:[[-2,0],[-1,0],[2,-2]],distributed:[[-3,1],[1,-3],[2,1]]};
 for(const [id,points] of Object.entries(examples)){
  assert.ok(Object.hasOwn(FORMATION_FAMILIES,id));
  assert.ok(formationFitsFamily(points,id),id);
  assert.deepEqual(formationMetrics(points),formationMetrics(points.map(([q,r])=>[-r+7,q+r-4])));
 }
 assert.equal(formationFitsFamily(examples.cluster,'distributed'),false);
 assert.equal(formationFitsFamily(examples.wedge,'line'),false);
 assert.throws(()=>formationMetrics([[0,0],[0,0]]));
 console.log('S05_E7B_FORMATIONS '+JSON.stringify(Object.fromEntries(Object.entries(examples).map(([id,p])=>[id,formationMetrics(p)]))));
});
