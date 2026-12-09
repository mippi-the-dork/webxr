// Fixed successful traces captured from encounter comparison run 48387500075.
// No planner invoked: changes to rules must preserve these catalog-12 trajectories.
import test from 'node:test';
import assert from 'node:assert/strict';
import {variantBoard,replayTrace} from './encounter-variants.mjs';
import {copy} from '../sim.mjs';
const cases=[
 ['warden','control',23,3,[["v","move",31],["v","strike",24],["r","shoot",24],["r","shoot",23],["end"],["v","move",25],["v","shove",18],["r","shoot",23],["r","shoot",23],["end"],["v","move",24],["v","strike",23],["r","move",16],["r","shoot",23]]],
 ['warden','approach',26,3,[["v","move",31],["v","strike",24],["r","shoot",24],["r","shoot",23],["g","raise",30],["g","raise",24],["end"],["v","move",25],["v","shove",24],["r","shoot",24],["r","shoot",23],["end"],["r","move",22],["r","shoot",23],["v","move",24],["v","strike",23]]],
 ['defend','control',17,3,[["g","move",45],["r","reposition",23],["r","shoot",19],["v","move",24],["v","shove",17],["end"],["r","shoot",32],["v","shove",17],["r","shoot",32],["v","shove",25],["end"],["g","raise",38],["r","shoot",38],["end"]]],
 ['defend','choke',26,3,[["g","move",45],["r","move",18],["r","shoot",19],["g","lower",30],["v","move",46],["v","move",31],["end"],["r","shoot",32],["v","strike",32],["r","shoot",39],["g","lower",31],["g","lower",37],["v","strike",32],["end"],["v","strike",38],["g","raise",38],["r","shoot",38],["v","strike",38],["end"]]]
];
for(const [node,variant,hp,round,trace] of cases)test('Recorded encounter replay: '+node+'/'+variant,()=>{const board=variantBoard(node,variant),before=copy(board),r=replayTrace(board,trace);assert.equal(r.outcome,'victory');assert.equal(r.hp,hp);assert.equal(r.round,round);assert.deepEqual(board,before);});
