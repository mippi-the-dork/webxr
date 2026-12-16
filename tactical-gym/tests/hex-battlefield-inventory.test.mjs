import test from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {newExpedition,settleBattle,chooseReward,campOptions,chooseCamp,routeOptions,enterNode} from '../hex-expedition.mjs';
import {validState} from '../hex-combat.mjs';

// Twelve dihedral transforms on axial coordinates, followed by translation.
// Team formations are position-only by design: unit identity, facing, elevation,
// and enemy composition are tracked separately rather than inflating counts.
function transform([q,r],rotation,mirror){
 if(mirror)[q,r]=[r,q];
 for(let i=0;i<rotation;i++)[q,r]=[-r,q+r];
 return [q,r];
}
function canonical(points){
 if(!points.length)return '[]';
 const variants=[];
 for(const mirror of [false,true])for(let rotation=0;rotation<6;rotation++){
  const rows=points.map(([q,r,...data])=>[...transform([q,r],rotation,mirror),...data]);
  const minQ=Math.min(...rows.map(p=>p[0])),minR=Math.min(...rows.map(p=>p[1]));
  variants.push(JSON.stringify(rows.map(([q,r,...d])=>[q-minQ,r-minR,...d]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])));
 }
 return variants.sort()[0];
}
function signatures(s){
 const terrain=s.coordinates.map(([q,r],i)=>[q,r,s.tiles[i].h,s.tiles[i].wall,s.tiles[i].surface,s.tiles[i].immutable]);
 const formation=team=>canonical(s.units.filter(u=>u.team===team).map(u=>s.coordinates[u.pos]));
 return {footprint:canonical(s.coordinates),terrain:canonical(terrain),player:formation('player'),enemy:formation('enemy'),composition:s.units.filter(u=>u.team==='enemy').map(u=>u.kind+':'+(u.role??'')).sort().join('|')};
}
function groups(rows,key){
 const m=new Map();for(const row of rows){const k=row[key];if(!m.has(k))m.set(k,[]);m.get(k).push(row.id);}
 return [...m.values()].sort((a,b)=>b.length-a.length||a[0].localeCompare(b[0]));
}
test('E7A canonical geometry and deployment inventory',()=>{
 const p=[[0,0],[1,0],[0,2]];
 for(const mirror of [false,true])for(let rot=0;rot<6;rot++)assert.equal(canonical(p),canonical(p.map(x=>transform(x,rot,mirror).map((v,i)=>v+[7,-4][i]))));
 assert.notEqual(canonical(p),canonical([[0,0],[1,0],[0,1]]));
 const rows=Object.keys(ENCOUNTERS).sort().map(id=>{
  const s=encounterState(id,null,[],14);assert.ok(validState(s),id);
  return {id,tiles:s.tiles.length,open:s.tiles.filter(t=>!t.wall).length,objective:s.objective?.kind??'elimination',...signatures(s)};
 });
 assert.equal(rows.length,Object.keys(ENCOUNTERS).length);
 const summary=Object.fromEntries(['footprint','terrain','player','enemy','composition'].map(k=>[k,groups(rows,k)]));
 console.log('S05_E7A_CATALOG '+JSON.stringify({total:rows.length,groups:summary,rows:rows.map(({id,tiles,open,objective})=>({id,tiles,open,objective}))}));
});

// Forced victories isolate campaign selection from combat performance.
// This is sampled exposure, not an exhaustive proof of reachability or actual
// player choice frequency. No route rules are disabled and no encounters injected.
test('E7A sampled production campaign exposure inventory',()=>{
 const exposure=new Map(),byLength={};
 for(const length of [12,24,36]){
  const seen=new Set();
  for(let seed=1;seed<=32;seed++){
   const r=newExpedition(seed,null,length);assert.equal(r.layoutVersion,14);
   for(let stage=0;stage<length;stage++){
    if(!exposure.has(r.node))exposure.set(r.node,{offers:0,entries:0,lengths:new Set(),stages:new Set()});
    exposure.get(r.node).entries++;seen.add(r.node);
    r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(chooseReward(r,'skip'));
    if(stage===length-1)break;
    if(campOptions(r).length)assert.ok(chooseCamp(r,'leave'));
    const options=routeOptions(r);assert.ok(options.length);
    for(const id of options){
     assert.ok(Object.hasOwn(ENCOUNTERS,id),id);
     if(!exposure.has(id))exposure.set(id,{offers:0,entries:0,lengths:new Set(),stages:new Set()});
     const row=exposure.get(id);row.offers++;row.lengths.add(length);row.stages.add(stage+1);seen.add(id);
    }
    assert.ok(enterNode(r,options[(seed+stage)%options.length]));
   }
  }
  byLength[length]=[...seen].sort();
 }
 const observed=[...exposure.keys()].sort();
 const rows=observed.map(id=>({id,...signatures(encounterState(id,null,[],14))}));
 const summary=Object.fromEntries(['footprint','terrain','player','enemy','composition'].map(k=>[k,groups(rows,k).length]));
 console.log('S05_E7A_EXPOSURE '+JSON.stringify({runs:96,observed:observed.length,distinct:summary,byLength,unobserved:Object.keys(ENCOUNTERS).filter(id=>!exposure.has(id)).sort(),exposure:Object.fromEntries([...exposure].map(([id,v])=>[id,{offers:v.offers,entries:v.entries,lengths:[...v.lengths].sort((a,b)=>a-b),stages:[...v.stages].sort((a,b)=>a-b)}]))}));
});
