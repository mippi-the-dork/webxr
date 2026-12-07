import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PATH_IDENTITIES,pathAssignment,laneMarks,paintServiceTile,serviceTileColor} from '../path-visuals.mjs';
import {LEVELS,WAVES,fresh,boardFor,coneSpec,isPath,pathAt,tileAt,machineCover} from '../sim.mjs';
import {deliveryPoint} from '../delivery.mjs';
const choices=WAVES.filter(w=>w.inputs?.some(s=>s.route==='choice'));assert.ok(choices.length);
for(const w of WAVES)for(const route of [0,1]){
 const a=pathAssignment(w,route,coneSpec);
 assert.equal(a.counts.reduce((n,c)=>n+c,0),w.count);
 assert.deepEqual(a.counts,[0,1].map(r=>Array.from({length:w.count},(_,i)=>coneSpec(w,i,route)).filter(c=>c.route===r).length));
 assert.equal(a.selectable,choices.includes(w));
}
for(const [route,id] of PATH_IDENTITIES.entries())for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const marks=laneMarks(route,dx,dz);assert.equal(marks.length,id.marks*2);
 for(const m of marks){assert.ok(Math.abs(m.x)+m.w/2<.49&&Math.abs(m.z)+m.h/2<.49);assert.ok(Math.abs(dx*m.z-dz*m.x)>.30);}
}
assert.notEqual(PATH_IDENTITIES[0].color,PATH_IDENTITIES[1].color);
const calls=[];const ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>{calls.push([k,...args]);assert.ok(args.filter(a=>typeof a==='number').every(Number.isFinite));};}});
for(const ok of [undefined,true,false]){paintServiceTile(ctx,0,0,ok);assert.ok(calls.some(c=>c[0]==='roundRect'));assert.ok(serviceTileColor(ok));}
for(const b of LEVELS)for(const [r,route] of b.routes.entries()){for(const s of [-1,-2]){const q=pathAt(s,route),t=tileAt(q.x,q.z,b);assert.ok(!isPath(t));}const d=deliveryPoint(b,r);const tile=tileAt(d.toX,d.toZ,b);assert.ok(!isPath(tile));}
const g=fresh(9),html=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.ok(html.includes('id="route-panel"')&&html.includes('id="route-a"')&&html.includes('id="route-b"'));assert.ok(html.indexOf('id="route-panel"')<html.indexOf('id="start"'));assert.equal(boardFor(g).routes.length,2);
console.log('Path identities, direction-safe marker geometry, service paver artwork, non-processing tiles and per-order route assignments passed.');
