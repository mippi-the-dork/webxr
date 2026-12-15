import test from 'node:test';import assert from 'node:assert/strict';import {hexDisk} from '../hex.mjs';import {createState,unit,beginEnemy,enemyAction,copy,act,targets,endRound} from '../hex-combat.mjs';
import {encounterState,objectiveInfo} from '../hex-encounters.mjs';
function setup(kind){const cells=hexDisk(3).map(coord=>({coord,h:0})),at=p=>cells.findIndex(c=>String(c.coord)===p);const s=createState(cells,[{id:'v',kind:'vanguard',team:'player',pos:at('0,1'),hp:12,ap:2,face:0},{id:'g',kind:'geomancer',team:'player',pos:at('-2,0'),hp:9,ap:2,face:0},{id:'b',kind:'bulwark',role:'breaker',team:'enemy',pos:at('0,0'),hp:9,ap:2,face:0}],{objective:{kind,zone:[at('1,0')],limit:3,held:0,escort:'g'}});return s;}
test('gate pressure can bypass an adjacent hero to breach the gate using legal movement',()=>{const s=setup('defend');beginEnemy(s);const clone=copy(s);assert.equal(enemyAction(s).action,'move');enemyAction(clone);assert.deepEqual(s,clone);assert.equal(s.outcome,'defeat');assert.equal(unit(s,'b').pos,s.objective.zone[0]);});
test('capture frontline occupies an open site and holds when no attack is available',()=>{const s=setup('capture');unit(s,'v').pos=s.coordinates.findIndex(c=>String(c)==='-3,1');beginEnemy(s);assert.equal(enemyAction(s).action,'move');assert.equal(unit(s,'b').pos,s.objective.zone[0]);assert.equal(enemyAction(s).action,'wait');});
test('escort breaker prioritizes legal courier attack over lower health decoy',()=>{const s=setup('escort');unit(s,'g').pos=s.coordinates.findIndex(c=>String(c)==='-1,0');unit(s,'v').hp=1;beginEnemy(s);assert.equal(enemyAction(s).action,'strike');assert.equal(unit(s,'g').hp,6);assert.equal(unit(s,'v').hp,1);});


// S05-D2: isolate objective rules on the current authored campaign boards.
// Removing enemies here represents the post-elimination state, not a claim
// that eliminating all enemies is easy or the preferred tactical solution.
function cleared(id){
 const s=encounterState(id,null,[],10);
 for(const u of s.units)if(u.team==='enemy'){u.hp=0;u.ap=0;}
 return s;
}
test('Gate Watch and Last Light require their authored phase count after elimination',()=>{
 for(const id of ['defend','survive']){
  const s=cleared(id);
  assert.equal(s.outcome,null);assert.equal(s.objective.limit,3);
  assert.equal(objectiveInfo(s).progress,'Enemy phases 0/3');
  for(let phase=1;phase<=3;phase++){
   assert.ok(endRound(s));
   if(phase<3){assert.equal(s.outcome,null);assert.equal(objectiveInfo(s).progress,'Enemy phases '+phase+'/3');}
  }
  assert.equal(s.outcome,'victory');
 }
});
test('Twin Stones requires uninterrupted end-phase control of at least one site',()=>{
 const s=cleared('capture'),v=unit(s,'v'),site=s.objective.zone[0];
 assert.ok(endRound(s));assert.equal(s.objective.held,0);assert.equal(s.outcome,null);
 // Establish control on the authored board, then withdraw and return.
 const origin=v.pos;
 assert.ok(targets(s,'v','move').includes(site));assert.ok(act(s,'v','move',site).ok);
 assert.ok(endRound(s));assert.equal(s.objective.held,1);assert.equal(s.outcome,null);
 assert.ok(act(s,'v','move',origin).ok);assert.ok(endRound(s));assert.equal(s.objective.held,0);
 assert.ok(act(s,'v','move',site).ok);assert.ok(endRound(s));assert.equal(s.objective.held,1);
 assert.ok(endRound(s));assert.equal(s.outcome,'victory');assert.equal(s.objective.held,2);
});
test('Courier Crossing does not reward elimination or another hero reaching the exit',()=>{
 const s=cleared('escort'),exit=s.objective.zone[0],at=(q,r)=>s.coordinates.findIndex(c=>c[0]===q&&c[1]===r);
 unit(s,'r').pos=at(3,-2);assert.ok(act(s,'r','reposition',exit).ok);assert.equal(s.outcome,null);
 // Arrival of the living courier, not the squad kill count, completes the encounter.
 assert.ok(act(s,'r','reposition',at(4,-3)).ok);
 unit(s,'g').pos=at(3,-2);assert.ok(act(s,'g','move',exit).ok);assert.equal(s.outcome,'victory');
});
