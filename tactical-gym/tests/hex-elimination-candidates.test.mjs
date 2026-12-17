import test from 'node:test';
import assert from 'node:assert/strict';
import {PRODUCTION_LAYOUTS_V15} from '../hex-production-layouts-v15.mjs';
import {encounterState} from '../hex-encounters.mjs';
import {validState} from '../hex-combat.mjs';

test('A3 elimination adaptation structural screening',()=>{
 const rows=[];
 for(const row of PRODUCTION_LAYOUTS_V15.filter(r=>r.objective!=='elimination')){
  const layout={...structuredClone(row.layout),objective:null};
  const state=encounterState('ridge',null,[],15,layout);
  assert.ok(validState(state),row.id);
  assert.equal(state.objective,null);
  const players=state.units.filter(u=>u.team==='player'),enemies=state.units.filter(u=>u.team==='enemy');
  const neighbors=(a,b)=>{const q=a[0]-b[0],r=a[1]-b[1];return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))===1;};
  const reachable=new Set(players.map(u=>u.pos)),queue=[...reachable];
  while(queue.length){
   const i=queue.shift(),a=state.tiles[i];
   for(const [j,b] of Object.entries(state.tiles)){
    const k=Number(j);
    if(!reachable.has(k)&&!b.wall&&neighbors(state.coordinates[i],state.coordinates[k])&&b.h-a.h<=1){reachable.add(k);queue.push(k);}
   }
  }
  const accessible=enemies.every(u=>reachable.has(u.pos));
  rows.push({id:row.id,archetype:row.archetype,sourceObjective:row.objective,tiles:Object.keys(state.tiles).length,enemies:enemies.length,accessible});
 }
 assert.equal(rows.length,24);
 console.log('A3_ELIMINATION_SCREEN '+JSON.stringify(rows));
});
