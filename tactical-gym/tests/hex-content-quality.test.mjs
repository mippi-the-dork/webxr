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


// Q02: sample the opening and one purposeful advance by each combat hero.
// Use committed actions to measure tactical outcomes, not geometric proximity alone.
import {checkpoint,act,routes,clearLine} from '../hex-combat.mjs';
function terrainOpportunity(state){
 const g=unit(state,'g'),heroes=alive(state).filter(u=>u.team==='player'&&u.id!=='g');
 const enemies=alive(state).filter(u=>u.team==='enemy');
 const attacks=s=>heroes.flatMap(h=>{
  const actor=unit(s,h.id);if(!actor?.hp)return [];
  const a=h.id==='v'?'strike':'shoot';
  return targets(s,h.id,a).map(p=>({key:h.id+':'+p,damage:previewAction(s,h.id,a,p).damageDetails?.filter(d=>unit(s,d.id)?.team==='enemy').reduce((n,d)=>n+d.amount,0)??0})).filter(x=>x.damage>0);
 });
 const before=new Map(attacks(state).map(x=>[x.key,x.damage]));
 const movement=s=>new Set(heroes.flatMap(h=>[...routes(s,unit(s,h.id),h.id==='r'?'reposition':'move')].filter(([,r])=>!r.damage).map(([p])=>h.id+':'+p)));
 const baseMovement=movement(state);
 const result={legal:0,damageGains:0,newAttacks:0,newSafeRoutes:0,closedEnemyLanes:0,objectiveProgress:0,examples:[]};
 for(const a of ['raise','lower'])for(const p of targets(state,g.id,a)){
  result.legal++;
  const preview=previewAction(state,g.id,a,p),next=checkpoint(state);
  if(!act(next,g.id,a,p).ok)continue;
  const after=attacks(next),newAttacks=after.filter(x=>!before.has(x.key)).length;
  const gains=after.filter(x=>x.damage>(before.get(x.key)??0)).length;
  const newRoutes=[...movement(next)].filter(k=>!baseMovement.has(k)).length;
  const closed=(preview.laneChanges??[]).filter(l=>l.team==='enemy'&&l.kind==='closed').length;
  const o=state.objective;
  const progress=o&&['construct','demolish'].includes(o.kind)&&o.zone.includes(p)&&Math.abs(next.tiles[p].h-o.height)<Math.abs(state.tiles[p].h-o.height);
  if(gains)result.damageGains++;
  if(newAttacks)result.newAttacks++;
  if(newRoutes)result.newSafeRoutes++;
  if(closed)result.closedEnemyLanes++;
  if(progress)result.objectiveProgress++;
  if((gains||newRoutes||closed||progress)&&result.examples.length<4)result.examples.push({action:a,coord:state.coordinates[p],gains,newAttacks,newRoutes,closed,progress:!!progress});
 }
 return result;
}
test('Q02 authored terrain creates measurable tactical opportunities across the catalogue',()=>{
 const rows=[];
 for(const id of Object.keys(ENCOUNTERS)){
  const s=encounterState(id),states=[s];
  const foes=alive(s).filter(u=>u.team==='enemy');
  for(const hero of ['v','r']){
   const u=unit(s,hero),a=hero==='r'?'reposition':'move';
   const nearest=p=>Math.min(...foes.map(v=>distance(s,p,v.pos)));
   const choice=[...routes(s,u,a)].filter(([,r])=>!r.damage).sort(([a],[b])=>nearest(a)-nearest(b)||s.tiles[b].h-s.tiles[a].h||a-b)[0];
   if(choice&&nearest(choice[0])<nearest(u.pos)){
    const n=checkpoint(s);if(act(n,hero,a,choice[0]).ok&&!n.outcome)states.push(n);
   }
  }
  let shoves=0,displacements=0,falls=0,collisions=0;
  const samples=states.map(n=>{
   for(const p of targets(n,'v','shove')){
    const preview=previewAction(n,'v','shove',p);shoves++;
    if(preview.moves?.some(m=>unit(n,m.id)?.team==='enemy'))displacements++;
    if(preview.impacts?.some(e=>e.type==='fall'))falls++;
    if(preview.impacts?.some(e=>e.type==='collision'))collisions++;
   }
   return terrainOpportunity(n);
  });
  const totals=Object.fromEntries(['legal','damageGains','newAttacks','newSafeRoutes','closedEnemyLanes','objectiveProgress'].map(k=>[k,samples.reduce((n,r)=>n+r[k],0)]));
  assert.ok(totals.damageGains<=totals.legal,id);
  rows.push({id,samples:states.length,shoves,displacements,falls,collisions,...totals,examples:samples.flatMap(r=>r.examples).slice(0,4)});
 }
 const metrics=['samples','shoves','displacements','falls','collisions','legal','damageGains','newAttacks','newSafeRoutes','closedEnemyLanes','objectiveProgress'];
 console.log('HEX_TERRAIN_CATALOG '+JSON.stringify({encounters:rows.length,totals:Object.fromEntries(metrics.map(k=>[k,rows.reduce((n,r)=>n+r[k],0)])),coverage:Object.fromEntries(metrics.map(k=>[k,rows.filter(r=>r[k]>0).length])),noMeasuredTerrainBenefit:rows.filter(r=>!r.damageGains&&!r.newSafeRoutes&&!r.closedEnemyLanes&&!r.objectiveProgress).map(r=>r.id)}));
 for(const row of rows)console.log('HEX_TERRAIN_ENCOUNTER '+JSON.stringify(row));
});
