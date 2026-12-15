import test from 'node:test';import assert from 'node:assert/strict';import {hexDisk} from '../hex.mjs';import {createState,unit,act,previewAction,beginEnemy,targets,checkpoint} from '../hex-combat.mjs';import {unitMarkers} from '../hex-presentation.mjs';
function setup(modifiers=[]){const cells=hexDisk(3).map(coord=>({coord,h:0})),at=p=>cells.findIndex(c=>String(c.coord)===p);return createState(cells,[{id:'v',kind:'vanguard',team:'player',pos:at('0,0'),hp:12,ap:2,face:0},{id:'r',kind:'ranger',team:'player',pos:at('0,1'),hp:8,ap:2,face:0},{id:'g',kind:'geomancer',team:'player',pos:at('-1,0'),hp:9,ap:2,face:0},{id:'m',kind:'marksman',team:'enemy',pos:at('1,0'),hp:6,ap:2,face:0}],{modifiers});}
test('lower creates baseline strike bonus, upgraded by Fault Strike without stacking',()=>{for(const [mods,bonus] of [[[],1],[['faultstrike'],2]]){const s=setup(mods),m=unit(s,'m');assert.equal(previewAction(s,'v','strike',m.pos).targetDamage,3);assert.ok(act(s,'g','lower',m.pos).ok);assert.equal(previewAction(s,'v','strike',m.pos).targetDamage,3+bonus);assert.ok(unitMarkers(s,m).some(x=>x.label.startsWith('Lowered')));assert.ok(beginEnemy(s));assert.deepEqual(s.combo,{});}});
test('successful shove enables ranger bonus, upgraded by Follow Through without stacking',()=>{for(const [mods,bonus] of [[[],1],[['followthrough'],2]]){const s=setup(mods),m=unit(s,'m');assert.ok(act(s,'v','shove',m.pos).ok);assert.equal(previewAction(s,'r','shoot',m.pos).targetDamage,3+bonus);assert.ok(unitMarkers(s,m).some(x=>x.label.startsWith('Displaced')));assert.ok(act(s,'r','shoot',m.pos).ok);assert.equal(m.hp,5-(3+bonus));}});
test('blocked shove does not grant displacement bonus',()=>{const s=setup(),m=unit(s,'m'),landing=s.coordinates.findIndex(c=>String(c)==='2,0');s.tiles[landing].wall=true;assert.ok(act(s,'v','shove',m.pos).ok);assert.ok(!s.combo?.m?.pushed);});


// S05-C: cooperation should create legal options, not only damage bonuses.
test('Raise establishes melee access without spending the Vanguard AP',()=>{
 const s=setup(),v=unit(s,'v'),m=unit(s,'m');s.tiles[m.pos].h=2;
 assert.ok(!targets(s,'v','strike').includes(m.pos));
 const before=v.ap,preview=previewAction(s,'g','raise',v.pos);
 assert.ok(preview.ok);assert.ok(preview.access.some(x=>x.hero==='v'&&x.action==='strike'&&x.target==='m'));assert.equal(s.tiles[v.pos].h,0);
 const spent=checkpoint(s);unit(spent,'v').ap=0;assert.ok(!previewAction(spent,'g','raise',v.pos).access.some(x=>x.hero==='v'));
 assert.ok(act(s,'g','raise',v.pos).ok);
 assert.equal(v.ap,before);assert.equal(s.tiles[v.pos].h,1);
 assert.ok(targets(s,'v','strike').includes(m.pos));
 assert.ok(act(s,'v','strike',m.pos).ok);
});

test('friendly Shove grants positional access at a health and AP cost',()=>{
 const s=setup(),v=unit(s,'v'),r=unit(s,'r'),m=unit(s,'m'),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 r.pos=at(1,0);m.pos=at(3,0);s.tiles[at(2,0)].h=0;
 const hp=r.hp,ap=r.ap,landing=at(2,0),p=previewAction(s,'v','shove',r.pos);
 assert.ok(p.ok);assert.ok(p.moves.some(x=>x.id==='r'&&x.to===landing));
 assert.ok(act(s,'v','shove',r.pos).ok);assert.equal(r.pos,landing);assert.equal(r.hp,hp-1);assert.equal(r.ap,ap);assert.equal(v.ap,1);
 assert.ok(!s.combo?.r?.pushed);
});

test('raising an intervening tile closes an enemy firing lane without damaging either unit',()=>{
 const s=setup(),m=unit(s,'m'),r=unit(s,'r'),at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 m.pos=at(2,0);r.pos=at(0,0);unit(s,'v').pos=at(-1,1);const cover=at(1,0);
 const enemy=checkpoint(s);enemy.phase='enemy';assert.ok(targets(enemy,'m','shoot').includes(r.pos));
 const p=previewAction(s,'g','raise',cover);assert.ok(p.ok);assert.ok(p.laneChanges.some(x=>x.source==='m'&&x.target==='r'&&x.kind==='closed'));
 assert.ok(act(s,'g','raise',cover).ok);assert.equal(r.hp,8);assert.equal(m.hp,6);
 assert.ok(beginEnemy(s));assert.ok(!targets(s,'m','shoot').includes(r.pos));
});
