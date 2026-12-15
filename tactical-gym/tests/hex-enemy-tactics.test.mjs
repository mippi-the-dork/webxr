import test from 'node:test';import assert from 'node:assert/strict';import {hexDisk} from '../hex.mjs';import {createState,unit,enemyAction,copy,beginEnemy,targets,distance,previewAction,act} from '../hex-combat.mjs';
function setup(role,kind,positions,heights={}){const cells=hexDisk(3).map(coord=>({coord,h:heights[String(coord)]??0})),at=p=>cells.findIndex(c=>String(c.coord)===p);return createState(cells,[{id:'v',kind:'vanguard',team:'player',pos:at(positions[0]),hp:12,ap:2,face:0},{id:'r',kind:'ranger',team:'player',pos:at(positions[1]),hp:4,ap:2,face:0},{id:'e',kind,role,team:'enemy',pos:at(positions[2]),hp:6,ap:2,face:0}]);}
test('hunter prefers a lethal elevated shot over a nonlethal shot',()=>{const s=setup('hunter','marksman',['0,1','1,0','0,0'],{'0,0':2,'0,1':2});beginEnemy(s);const clone=copy(s);assert.deepEqual(enemyAction(s),enemyAction(clone));assert.deepEqual(s,clone);assert.equal(unit(s,'r').hp,0);});
test('titan chooses meaningful environmental shove',()=>{const s=setup('titan','bulwark',['1,0','-2,1','0,0'],{'1,0':1,'2,0':-2});beginEnemy(s);assert.equal(enemyAction(s).action,'shove');assert.equal(unit(s,'v').pos,s.coordinates.findIndex(c=>String(c)==='2,0'));});

import {encounterState} from '../hex-encounters.mjs';

// S05-D3: preserve authored terrain and specialist deployment. Move heroes
// to controlled legal positions and isolate the specialist from other AI.
function specialist(id,kind){
 const s=encounterState(id,null,[],10),e=s.units.find(u=>u.kind===kind);
 assert.ok(e,id);
 for(const u of s.units)if(u.id!==e.id&&u.team==='enemy'){u.hp=0;u.ap=0;}
 unit(s,'g').hp=0;unit(s,'g').ap=0;
 const spaces=s.tiles.flatMap((t,p)=>!t.wall&&p!==e.pos?[p]:[]);
 return {s,e,spaces,v:unit(s,'v'),r:unit(s,'r')};
}
test('Abandoned Quarry supports actual Bombardier area pressure on clustered heroes',()=>{
 const {s,e,spaces,v,r}=specialist('quarry','bombardier');
 s.phase='enemy';
 const pairs=spaces.flatMap(p=>spaces.filter(q=>q!==p&&distance(s,p,q)===1&&s.tiles[p].h===s.tiles[q].h).map(q=>[p,q]));
 const pair=pairs.find(([p,q])=>{v.pos=p;r.pos=q;return targets(s,e.id,'volley').some(x=>x===p||x===q);});
 assert.ok(pair,'Authored board must support a clustered attack');
 [v.pos,r.pos]=pair;const hp=v.hp+r.hp;
 assert.equal(enemyAction(s).action,'volley');assert.ok(v.hp<12&&r.hp<8);assert.equal(hp-v.hp-r.hp,4);
});
test('Sunken Causeway supports Saboteur creation of new mud on a legal target',()=>{
 const {s,e,spaces,v,r}=specialist('causeway','saboteur');r.hp=0;r.ap=0;s.phase='enemy';
 const p=spaces.find(p=>{v.pos=p;return s.tiles[p].surface==='grass'&&!s.tiles[p].immutable&&targets(s,e.id,'pinning').includes(p);});
 assert.notEqual(p,undefined);v.pos=p;assert.equal(enemyAction(s).action,'pinning');assert.equal(s.tiles[p].surface,'mud');assert.ok(v.hp<12);
});
test('Broken Terraces supports Shade leap into legal melee contact',()=>{
 const {s,e,spaces,v,r}=specialist('terraces','assassin');r.hp=0;r.ap=0;s.phase='enemy';
 const p=spaces.find(p=>{v.pos=p;return !targets(s,e.id,'strike').includes(p)&&targets(s,e.id,'leap').some(q=>distance(s,q,p)===1&&Math.abs(s.tiles[q].h-s.tiles[p].h)<=1);});
 assert.notEqual(p,undefined);v.pos=p;assert.equal(enemyAction(s).action,'leap');assert.ok(targets(s,e.id,'strike').includes(p));assert.equal(enemyAction(s).action,'strike');
});
test('Redoubt Pikeman threatens a target two tiles away without closing distance',()=>{
 const {s,e,spaces,v,r}=specialist('redoubt','pikeman');r.hp=0;r.ap=0;s.phase='enemy';
 const p=spaces.find(p=>{v.pos=p;return distance(s,e.pos,p)===2&&targets(s,e.id,'lunge').includes(p);});
 assert.notEqual(p,undefined);v.pos=p;const origin=e.pos;assert.equal(enemyAction(s).action,'lunge');assert.equal(e.pos,origin);assert.ok(v.hp<12);
});
test('Citadel Approach supports Stone Sentinel armor and elevation recovery',()=>{
 const {s,e,spaces,v,r}=specialist('citadel','geomguard');r.hp=0;r.ap=0;
 const p=spaces.find(p=>distance(s,p,e.pos)===1&&s.tiles[p].h===s.tiles[e.pos].h-1);
 assert.notEqual(p,undefined);v.pos=p;
 const elevated=previewAction(s,'v','strike',e.pos);assert.ok(elevated.ok);assert.ok(elevated.damageDetails.some(d=>d.breakdown.some(b=>b.label==='Stone Sentinel armor')));
 const lowered=copy(s);lowered.tiles[e.pos].h=lowered.tiles[p].h;assert.equal(previewAction(lowered,'v','strike',e.pos).targetDamage,elevated.targetDamage+1);
 const recovery=copy(s);recovery.tiles[e.pos].h=0;recovery.phase='enemy';assert.equal(enemyAction(recovery).action,'raise');assert.equal(recovery.tiles[e.pos].h,1);
});
