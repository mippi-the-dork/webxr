import test from 'node:test';
import assert from 'node:assert/strict';
import {hexDisk} from '../hex.mjs';
import {createState,practice,unit,act,previewAction,undoMove,targets,orient,endRound,validState,checkpoint,reason} from '../hex-combat.mjs';
const setup=(heights={},positions={v:[0,0],r:[-2,1],g:[-1,0],b:[1,0],m:[2,-1]},mods=[])=>{
 const cells=hexDisk(3).map(coord=>({coord,h:heights[coord.join(',')]??0}));
 const units=Object.entries(positions).map(([id,p])=>({id,kind:({v:'vanguard',r:'ranger',g:'geomancer',b:'bulwark',m:'marksman'})[id],team:['v','r','g'].includes(id)?'player':'enemy',pos:cells.findIndex(c=>String(c.coord)===String(p)),hp:({v:12,r:8,g:9,b:9,m:6})[id],ap:2,face:id==='b'?3:0}));
 return createState(cells,units,{modifiers:mods});
};
const at=(s,q,r)=>s.coordinates.findIndex(p=>p[0]===q&&p[1]===r);
test('practice has valid distinct placements and legal core actions',()=>{const s=practice();assert.ok(validState(s));assert.ok(targets(s,'v','move').length);assert.ok(targets(s,'g','raise').length);});
test('damaging movement preview matches execution and undo restores full state',()=>{
 const s=setup({'0,0':2,'0,1':-2});const original=structuredClone(s),p=at(s,0,1);
 const preview=previewAction(s,'v','move',p);assert.equal(preview.damage,3);assert.deepEqual(s,original);assert.ok(act(s,'v','move',p).ok);assert.equal(unit(s,'v').hp,9);assert.equal(unit(s,'v').ap,1);assert.equal(s.stats.fallDamage,3);assert.ok(undoMove(s));assert.deepEqual(s,original);
});
test('shove resolves fall, initial damage and event evidence',()=>{
 const s=setup({'0,0':2,'1,0':2,'2,0':-2});assert.ok(act(s,'v','shove',at(s,1,0)).ok);assert.equal(unit(s,'b').pos,at(s,2,0));assert.equal(unit(s,'b').hp,5);assert.equal(s.stats.fallDamage,3);assert.ok(s.events.some(e=>e.type==='fall'));
});
test('frontal armor, rear attack and six direction orient',()=>{
 const s=setup({},undefined,['flank']);assert.ok(orient(s,'v',5));assert.equal(orient(s,'v',6),false);assert.ok(act(s,'v','strike',at(s,1,0)).ok);assert.equal(unit(s,'b').hp,8);unit(s,'b').face=0;assert.ok(act(s,'v','strike',at(s,1,0)).ok);assert.equal(unit(s,'b').hp,3);
});
test('terrain limits, occupied tile follows elevation, terraform six neighbors',()=>{
 const s=setup({},undefined,['worldshape']);const p=at(s,0,0);assert.ok(act(s,'g','terraform',p).ok);assert.equal(s.tiles[p].h,1);assert.equal(unit(s,'v').pos,p);assert.equal(s.tiles.filter(t=>t.h===1).length,7);unit(s,'g').ap=2;s.tiles[p].h=-2;assert.equal(reason(s,'g','lower',p),'Elevation limit');
});
test('invalid action does not consume AP or mutate state',()=>{const s=practice(),before=structuredClone(s);assert.equal(act(s,'v','strike',-1).ok,false);assert.deepEqual(s,before);});
test('enemy phase resolves and replenishes living hero AP',()=>{const s=practice();unit(s,'v').ap=0;assert.ok(endRound(s));assert.equal(s.phase,'player');assert.equal(s.round,2);assert.equal(unit(s,'v').ap,2);});
test('checkpoint isolates square data and strips undo',()=>{const s=practice();assert.ok(validState(checkpoint(s)));assert.equal(validState({version:1,tiles:Array(49)}),false);const p=targets(s,'v','move')[0];act(s,'v','move',p);assert.equal(checkpoint(s).undo,null);assert.ok(s.undo);});
