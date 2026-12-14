import test from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTERS,encounterState} from '../hex-encounters.mjs';
import {encounterCatalog,encounterIdentity} from '../hex-encounter-identity.mjs';
import {alive,unit,targets,unitActions,actionSpec,validState,distance,previewAction} from '../hex-combat.mjs';

const tally=(rows,key)=>Object.fromEntries([...rows.reduce((m,r)=>{const k=key(r);m.set(k,(m.get(k)??0)+1);return m;},new Map()).entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])));
test('Q01 catalogue inventory identifies objective, composition and opening decision coverage',()=>{
 const catalog=encounterCatalog(),rows=[];
 assert.equal(catalog.length,Object.keys(ENCOUNTERS).length);
 for(const entry of catalog){
  const s=encounterState(entry.id);assert.ok(validState(s),entry.id);
  const enemies=alive(s).filter(u=>u.team==='enemy'),heroes=alive(s).filter(u=>u.team==='player');
  const opening={};
  for(const u of heroes){
   const actions=unitActions(s,u.id);
   const attacks=actions.filter(a=>['enemy','unit'].includes(actionSpec(s,u.id,a)?.target));
   const legal=attacks.flatMap(a=>targets(s,u.id,a).map(p=>({a,p})));
   const damaging=legal.filter(({a,p})=>previewAction(s,u.id,a,p).damageDetails?.some(d=>d.amount>0&&unit(s,d.id)?.team==='enemy'));
   opening[u.id]={attacks:legal.length,damaging:damaging.length,move:targets(s,u.id,'move').length,nearest:Math.min(...enemies.map(v=>distance(s,u.pos,v.pos)))};
  }
  const g=unit(s,'g');
  const terrain=['raise','lower'].reduce((n,a)=>n+targets(s,g.id,a).length,0);
  rows.push({...entry,opening,terrain,enemyKinds:[...new Set(enemies.map(u=>u.kind))].sort()});
 }
 const signatures={};
 for(const r of rows)(signatures[r.kind+':'+r.composition]??=[]).push(r.id);
 const repeated=Object.entries(signatures).filter(([,v])=>v.length>1).sort((a,b)=>b[1].length-a[1].length);
 const roles=tally(rows.flatMap(r=>r.enemyKinds.map(kind=>({kind}))),r=>r.kind);
 const noOpening=rows.filter(r=>Object.values(r.opening).every(v=>v.damaging===0)).map(r=>r.id);
 console.log('HEX_CONTENT_CATALOG '+JSON.stringify({total:rows.length,objectives:tally(rows,r=>r.kind),roles,uniqueSignatures:Object.keys(signatures).length,repeated,noOpening,boardSizes:tally(rows,r=>String(r.tiles))}));
 for(const r of rows)console.log('HEX_CONTENT_ENCOUNTER '+JSON.stringify(r));
});
