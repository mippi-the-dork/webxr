import test from 'node:test';import assert from 'node:assert/strict';
import {encounterState,ENCOUNTERS} from '../hex-encounters.mjs';
import {routeIntelligence} from '../hex-route-intelligence.mjs';
import {miniatureScene,renderRouteMiniature} from '../hex-route-miniature.mjs';
const info=(id,boss=false)=>routeIntelligence({battle:encounterState(id,null,[],11),boss,salvage:1,rewardIntel:{kind:'Standard',notes:[]}});
const doc={createElementNS(ns,tag){return {tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v;},append(...nodes){this.children.push(...nodes);}};}};
test('M09 miniature preserves sparse coordinates and deployment, with finite fitted bounds',()=>{
 for(const id of ['stonealley','refuge','brokenwell','threepaths','ironbridge']){
  const data=info(id),scene=miniatureScene(data);assert.equal(scene.tiles.length,data.tileCount);
  assert.equal(scene.units.length,data.map.units.length);assert.ok(scene.viewBox.every(Number.isFinite));
  const [x,y,w,h]=scene.viewBox;assert.ok(w>0&&h>0);
  for(const t of scene.tiles)assert.ok(t.x-24>=x&&t.x+24<=x+w&&t.y-24>=y&&t.y+24<=y+h);
  const svg=renderRouteMiniature(data,{document:doc,detail:true});assert.equal(svg.attrs.role,'img');
  assert.equal(svg.children.filter(n=>n.attrs['data-coordinate']).length,data.tileCount);
  assert.equal(svg.children.filter(n=>n.attrs['data-team']).length,data.map.units.length);
 }
});
test('M09 concealed miniatures produce identical SVG regardless of encounter geometry',()=>{
 const a=info('stonealley',true),b=info('brokenwell',true);
 assert.deepEqual(miniatureScene(a),miniatureScene(b));
 assert.equal(JSON.stringify(renderRouteMiniature(a,{document:doc,detail:true})),JSON.stringify(renderRouteMiniature(b,{document:doc,detail:true})));
 assert.equal(renderRouteMiniature(a,{document:doc}).children.length,2);
});

test('M11 assassination previews mark only the actual living objective target and conceal it when unscouted',()=>{
 const states=Object.keys(ENCOUNTERS).map(id=>encounterState(id,null,[],11)).filter(s=>s.objective?.kind==='assassinate');
 assert.ok(states.length>0);
 for(const s of states){
  const preview={battle:s,boss:false,salvage:1,rewardIntel:{kind:'Standard',notes:[]}},data=routeIntelligence(preview);
  assert.deepEqual(data.map.units.filter(u=>u.priorityTarget).map(u=>u.id),[s.objective.target]);
  for(const detail of [false,true]){
   const svg=renderRouteMiniature(data,{document:doc,detail});
   assert.equal(svg.children.flatMap(n=>n.children).filter(n=>n.attrs['data-priority-target']==='true').length,1);
   assert.match(svg.attrs['aria-label'],/priority target/);
   const hidden=routeIntelligence(preview,{mystery:true});
   assert.equal(hidden.map,null);
   assert.doesNotMatch(JSON.stringify(renderRouteMiniature(hidden,{document:doc,detail})),/priority.target|data-team|data-coordinate/i);
  }
 }
});
