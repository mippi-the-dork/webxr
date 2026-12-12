import test from 'node:test';import assert from 'node:assert/strict';
import {dioramaFootprint,tabletopTheme,encounterTabletop} from '../hex-diorama.mjs';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {hexToWorld} from '../hex.mjs';
test('authored themes distinguish representative environments',()=>{
 const examples={ford:'wetland',orchard:'ruins',quarry:'crystal',warden:'fortress',ridge:'highland'};
 for(const [id,key] of Object.entries(examples))assert.equal(tabletopTheme(id).key,key);
 assert.equal(new Set(Object.keys(examples).map(id=>tabletopTheme(id).base)).size,5);
 assert.equal(tabletopTheme('unknown').key,'highland');
});
test('every encounter retains deterministic peripheral prop limits',()=>{
 for(const id of Object.keys(ENCOUNTERS)){
  const s=encounterState(id),points=s.coordinates.map(c=>hexToWorld(c,.62));
  const radius=dioramaFootprint(points).radius;
  const props=encounterTabletop(points,radius,id);
  assert.deepEqual(props,encounterTabletop(points,radius,id));assert.ok(props.length<=8);
  for(const p of props){
   assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));
   assert.ok(points.every(([x,z])=>Math.hypot(x-p.x,z-p.z)>.9));
   assert.ok(Math.hypot(p.x,p.z)<radius);
   assert.ok(tabletopTheme(id).props.includes(p.kind));
  }
 }
});
