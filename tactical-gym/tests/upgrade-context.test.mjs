// Matched positive/negative contexts for every non-job common/uncommon/rare upgrade.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,unit,key,copy,act,reason,previewAction,endRound,MODIFIERS} from '../sim.mjs';
const k=key;
function arena(mods=[]){const s=fresh();s.modifiers=mods;for(const t of s.tiles)Object.assign(t,{h:0,wall:false,immutable:false,surface:'grass'});for(const u of s.units)u.hp=0;return s;}
function place(s,id,x,z,h=0,hp=undefined,face=0){const u=unit(s,id);Object.assign(u,{pos:k(x,z),hp:hp??({v:12,r:8,g:9,b:9,m:6,b2:9}[id]),ap:2,face});s.tiles[u.pos].h=h;return u;}
const damage=(s,id,a,p)=>previewAction(s,id,a,p).targetDamage;
function run(s,id,a,p){assert.ok(act(s,id,a,p).ok);return s;}
function matched(id,setup,check){test('Contextual upgrade: '+MODIFIERS[id].name,()=>{const base=arena();setup(base);const upgraded=copy(base);upgraded.modifiers=[id];check(base,upgraded);});}
for(const [id,hero] of [['march','v'],['stonepath','g']])matched(id,s=>{place(s,hero,0,3);place(s,'m',6,6);},(a,b)=>{assert.ok(reason(a,hero,'move',k(4,3)));assert.equal(reason(b,hero,'move',k(4,3)),null);assert.equal(reason(a,hero,'move',k(3,3)),null);});
for(const [id,hero] of [['surefoot','r'],['earthwalk','g']])matched(id,s=>{place(s,hero,0,3);place(s,'m',6,6);s.tiles[k(1,3)].surface='mud';},(a,b)=>{assert.ok(reason(a,hero,'move',k(3,3)));assert.equal(reason(b,hero,'move',k(3,3)),null);a.tiles[k(1,3)].surface=b.tiles[k(1,3)].surface='grass';assert.equal(reason(a,hero,'move',k(3,3)),reason(b,hero,'move',k(3,3)));});
for(const [id,range,high,face,bonus] of [['closeaim',2,0,0,1],['farshot',4,0,0,1],['rearshot',3,0,1,2],['steadyshot',3,0,0,1],['highground',3,1,0,2]])matched(id,s=>{place(s,'r',0,3,high);place(s,'m',range,3,0,6,face);},(a,b)=>{assert.equal(damage(b,'r','shoot',k(range,3))-damage(a,'r','shoot',k(range,3)),bonus);});
matched('flank',s=>{place(s,'v',1,3);place(s,'b',2,3,0,9,1);},(a,b)=>{assert.equal(damage(b,'v','strike',k(2,3))-damage(a,'v','strike',k(2,3)),2);unit(a,'b').face=unit(b,'b').face=3;assert.equal(damage(a,'v','strike',k(2,3)),damage(b,'v','strike',k(2,3)));});
matched('edge',s=>{place(s,'v',1,3);place(s,'b',2,3,0,9,0);},(a,b)=>assert.equal(damage(b,'v','strike',k(2,3))-damage(a,'v','strike',k(2,3)),1));
for(const [id,x,h,wall] of [['ledgeforce',1,1,false],['collisionforce',1,0,true],['edgeforce',5,0,false]])matched(id,s=>{place(s,'v',x,3,h);place(s,'b',x+1,3,h);if(wall)Object.assign(s.tiles[k(x+2,3)],{wall:true,immutable:true});},(a,b)=>assert.equal(damage(b,'v','shove',k(x+1,3))-damage(a,'v','shove',k(x+1,3)),1));
matched('sight',s=>{place(s,'r',0,3);place(s,'m',5,3);},(a,b)=>{assert.ok(reason(a,'r','shoot',k(5,3)));assert.equal(reason(b,'r','shoot',k(5,3)),null);});
matched('reach',s=>{place(s,'g',0,3);place(s,'m',6,6);},(a,b)=>{assert.ok(reason(a,'g','raise',k(4,3)));assert.equal(reason(b,'g','raise',k(4,3)),null);});
matched('uplift',s=>{place(s,'g',1,3);place(s,'v',2,3,0,5);place(s,'m',6,6);},(a,b)=>{run(a,'g','raise',k(2,3));run(b,'g','raise',k(2,3));assert.equal(unit(b,'v').hp-unit(a,'v').hp,1);});
for(const [id,n] of [['subsidence',1],['tremor',2]])matched(id,s=>{place(s,'g',1,3);place(s,'m',2,3,1);},(a,b)=>assert.equal(damage(b,'g','lower',k(2,3))-damage(a,'g','lower',k(2,3)),n));
for(const id of ['fault','landslide'])matched(id,s=>{place(s,'g',1,3);place(s,'m',6,6);s.tiles[k(2,3)].h=s.tiles[k(3,3)].h=1;},(a,b)=>{run(a,'g','lower',k(2,3));run(b,'g','lower',k(2,3));assert.equal(a.tiles[k(3,3)].h,1);assert.equal(b.tiles[k(3,3)].h,0);});
matched('aftershock',s=>{place(s,'v',1,3,1);place(s,'b',2,3,1);place(s,'m',3,2);},(a,b)=>{run(a,'v','shove',k(2,3));run(b,'v','shove',k(2,3));assert.equal(unit(a,'m').hp-unit(b,'m').hp,2);});
matched('ricochet',s=>{place(s,'r',0,3);place(s,'b',2,3,0,9,0);place(s,'m',4,3);},(a,b)=>{run(a,'r','shoot',k(2,3));run(b,'r','shoot',k(2,3));assert.equal(unit(a,'m').hp-unit(b,'m').hp,2);});
matched('pursuit',s=>{place(s,'v',1,3);place(s,'b',2,3,0,3,0);place(s,'m',6,6);},(a,b)=>{run(a,'v','strike',k(2,3));run(b,'v','strike',k(2,3));assert.equal(unit(b,'v').ap-unit(a,'v').ap,1);});
matched('stance',s=>{place(s,'v',1,3);place(s,'r',2,3);place(s,'m',4,3);},(a,b)=>{assert.ok(reason(a,'v','guard',k(2,3)));assert.equal(reason(b,'v','guard',k(2,3)),null);run(b,'v','guard',k(2,3));endRound(a);endRound(b);assert.equal(unit(b,'r').hp-unit(a,'r').hp,2);});
