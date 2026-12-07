import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PATH_IDENTITIES,pathAssignment,gateColor,serviceSites,serviceSiteState,servicePaverCells,serviceCellState,paintServiceTile,serviceTileColor} from '../path-visuals.mjs';
import {LEVELS,WAVES,fresh,boardFor,coneSpec,isPath,pathAt,tileAt,machineCover} from '../sim.mjs';
import {deliveryPoint} from '../delivery.mjs';
const choices=WAVES.filter(w=>w.inputs?.some(s=>s.route==='choice'));assert.ok(choices.length);
for(const w of WAVES)for(const route of [0,1]){
 const a=pathAssignment(w,route,coneSpec);
 assert.equal(a.counts.reduce((n,c)=>n+c,0),w.count);
 assert.deepEqual(a.counts,[0,1].map(r=>Array.from({length:w.count},(_,i)=>coneSpec(w,i,route)).filter(c=>c.route===r).length));
 assert.equal(a.selectable,choices.includes(w));
}
assert.deepEqual(PATH_IDENTITIES.map(p=>[p.entrance,p.exit]),[['#75af8e','#d65d6b'],['#e89a48','#558ecb']]);
for(const route of [0,1])for(const kind of ['entrance','exit'])assert.equal(gateColor(route,kind),PATH_IDENTITIES[route][kind]);
for(const b of LEVELS){
 const sites=serviceSites(b,pathAt,deliveryPoint);
 for(const site of sites){
  const tile=tileAt(site.x,site.z,b);assert.equal(site.id,tile?.id);assert.ok(!tile||!isPath(tile)&&tile.kind!=='obstacle');
  const machines=[];if(site.id!==undefined)machines[site.id]={type:'mango'};
  if(site.kind==='approach'){assert.ok(serviceSiteState(site,[],()=>{}).visible);if(site.id!==undefined)assert.equal(serviceSiteState(site,machines,()=>{}).visible,false);}
  else for(const visible of [true,false])assert.equal(serviceSiteState(site,[],()=>({visible,ok:true})).visible,visible);
 }
}
const calls=[];const ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>{calls.push([k,...args]);assert.ok(args.filter(a=>typeof a==='number').every(Number.isFinite));};}});
for(const ok of [undefined,true,false]){paintServiceTile(ctx,0,0,ok);assert.ok(calls.some(c=>c[0]==='roundRect'));assert.ok(serviceTileColor(ok));}
for(const b of LEVELS)for(const [r,route] of b.routes.entries()){for(const s of [-1,-2]){const q=pathAt(s,route),t=tileAt(q.x,q.z,b);assert.ok(!isPath(t));}const d=deliveryPoint(b,r);const tile=tileAt(d.toX,d.toZ,b);assert.ok(!isPath(tile));}
const g=fresh(9),html=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.ok(html.includes('id="route-panel"')&&html.includes('id="route-a"')&&html.includes('id="route-b"'));assert.ok(html.indexOf('id="route-panel"')<html.indexOf('id="start"'));assert.equal(boardFor(g).routes.length,2);
const main=readFileSync(new URL('../main.mjs',import.meta.url),'utf8');assert.doesNotMatch(main,/laneMarks|lanePlaque|pathMaterials/);assert.match(main,/detail.visible=!covered.has\(id\)/);assert.match(main,/if\(paver\)paintServiceTile/);
console.log('Gate color pairs, clean service sites, service paver artwork, non-processing tiles and per-order route assignments passed.');

// A shared approach/apron coordinate must create exactly one slab. A
// visible delivery result takes precedence over a neutral preview.
const overlap=servicePaverCells([{kind:'approach',route:0,x:1,z:2,id:4},{kind:'apron',route:1,x:1,z:2,id:4}]);
assert.equal(overlap.length,1);assert.equal(overlap[0].sites.length,2);
assert.deepEqual(serviceCellState(overlap[0],[],()=>({visible:true,ok:false})),{visible:true,ok:false});
assert.deepEqual(serviceCellState(overlap[0],[],()=>({visible:false})),{visible:true,ok:undefined});
assert.deepEqual(serviceCellState(overlap[0],{4:{type:'mango'}},()=>({visible:false})),{visible:false,ok:undefined});
assert.match(main,/mountPaver\(models,parent,x,z/);assert.match(main,/setPaverState\(pad,a.ok\)/);
assert.doesNotMatch(main,/pad\.surface|pad\.g\.visible/);
