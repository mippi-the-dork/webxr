import test from 'node:test';import assert from 'node:assert/strict';
import {authoredFootprint} from '../hex-layout-authoring.mjs';
import {encounterState} from '../hex-encounters.mjs';
import {validState,unit,targets} from '../hex-combat.mjs';
const layout={radius:2,omit:[[0,0],[2,-2]],players:[['v',-2,0,1],['r',-1,-1,2],['g',-1,1,5]],enemies:[['b',1,0,5,'breaker',4],['m',0,2,4,'hunter',2]],h:[],walls:[],mud:[],objective:['patrol',[[1,-1],[0,1]],5]};
test('M02 sparse authoring preserves missing coordinates and independent deployment',()=>{
 const s=encounterState('ridge',null,[],10,layout);assert.ok(validState(s));assert.equal(s.coordinates.length,17);
 assert.ok(!s.coordinates.some(p=>String(p)==='0,0'||String(p)==='2,-2'));
 for(const [id,q,r,face] of layout.players){assert.deepEqual(s.coordinates[unit(s,id).pos],[q,r]);assert.equal(unit(s,id).face,face);}
 assert.equal(unit(s,'b').face,4);assert.equal(unit(s,'m').face,2);
 assert.deepEqual(s.objective.zone.map(i=>s.coordinates[i]),layout.objective[1]);
 assert.ok(targets(s,'v','move').every(i=>s.coordinates[i]));
});
test('M02 rejects invalid authored features, spawns and disconnected terrain',()=>{
 for(const override of [{omit:[[0,0],[0,0]]},{omit:[[3,0]]},{omit:[[-2,0]]},{h:[[0,0,1]]},{walls:[[-2,0]]},{objective:['patrol',[[0,0]],5]},{players:[['v',-2,0,6],...layout.players.slice(1)]},{omit:[[0,-2],[0,-1],[0,0],[0,1],[0,2]],enemies:[['b',1,0,5]],objective:null}]){
  assert.throws(()=>authoredFootprint({...layout,...override}));
 }
});
test('M02 legacy encounter remains canonical and retains deployment',()=>{const s=encounterState('escort');assert.equal(s.coordinates.length,61);assert.deepEqual(s.coordinates[unit(s,'v').pos],[-2,0]);assert.equal(unit(s,'v').face,0);});
