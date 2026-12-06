import assert from 'node:assert/strict';
import {LEVEL_DEFS} from '../campaign.mjs';
import {createBoard, LEVELS, coneSpec} from '../sim.mjs';
import {validateLevel,encodeLevel,decodeLevel,levelFragment,levelFromFragment,MAX_LEVEL_CODE} from '../level-codec.mjs';
for(const [i,def] of LEVEL_DEFS.entries()){
 const normalized=validateLevel(def),code=encodeLevel(def),restored=decodeLevel(code);
 assert.ok(code.length<=MAX_LEVEL_CODE);assert.deepEqual(restored,normalized);
 assert.deepEqual(levelFromFragment(levelFragment(def)),normalized);
 const board=createBoard(restored,i);assert.deepEqual(board.tiles,LEVELS[i].tiles);
 for(const [o,w] of def.orders.entries())for(let n=0;n<w.count;n++)assert.deepEqual(coneSpec(restored.orders[o],n),coneSpec(w,n));
}
const base=structuredClone(LEVEL_DEFS[0]),bad=mutate=>{const copy=structuredClone(base);mutate(copy);assert.throws(()=>validateLevel(copy),/Invalid custom level/);};
bad(d=>d.width=999);bad(d=>d.path[1]=d.path[0]);bad(d=>d.path[1]=[999,999]);bad(d=>d.path.push(d.path[0]));bad(d=>d.orders[0].pace=1.5);bad(d=>d.orders[0].count=10000);bad(d=>d.orders[0].recipe=['reclaim']);bad(d=>d.orders[0].required=90);bad(d=>d.name='<script>');bad(d=>d.fixtures=[{x:d.path[0][0],z:d.path[0][1],type:'mango'}]);bad(d=>d.extraPaths=[d.path]);bad(d=>d.orders[0].inputs=[{route:3}]);bad(d=>d.hack='eval()');
for(const code of ['', '!', 'a'.repeat(MAX_LEVEL_CODE+1), btoa(JSON.stringify({v:99,level:base}))])assert.throws(()=>decodeLevel(code),/Invalid custom level/);
console.log('Ten authored boards round-trip through versioned share fragments; invalid sizes, coordinates, routes, recipes, fixtures, inputs and codes rejected.');
