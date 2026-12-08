import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS,PATTERNS,pathAt} from '../sim.mjs';
import {serviceSites,servicePaverCells} from '../path-visuals.mjs';
import {deliveryPoint} from '../delivery.mjs';
import {DIRECTIONS,boardCompass,compassBounds,compassRotation,COMPASS_SIZE} from '../compass.mjs';
test('all four compass directions are exactly the simulation upgrade offsets',()=>{
 for(const d of DIRECTIONS){
  assert.ok(PATTERNS[d.key].offsets.every(([x,z])=>x*d.dx+z*d.dz>0&&x*d.dz===z*d.dx));
 }
 for(const [dx,dy] of [[0,1],[1,0],[0,-1],[-1,0],[.5,.5],[-.5,-.5]]){
  const a=compassRotation(dx,dy),length=Math.hypot(dx,dy);
  assert.ok(Math.abs(-Math.sin(a)-dx/length)<1e-9&&Math.abs(Math.cos(a)-dy/length)<1e-9);
 }
});
test('compass markers fit outside all campaign boards and avoid service slabs, including even and custom dimensions',()=>{
 const boards=[...LEVELS,{minX:-2,maxX:1,minZ:-3,maxZ:2,width:4,height:6}];
 for(const board of boards){
  const pavers=board.routes?servicePaverCells(serviceSites(board,pathAt,deliveryPoint)):[{x:-.5,z:-4},{x:2,z:-.5},{x:-3,z:-.5},{x:-.5,z:3}];
  const markers=boardCompass(board,pavers),bounds=compassBounds(markers),r=COMPASS_SIZE/2;
  assert.deepEqual(markers.map(m=>m.letter),['N','E','S','W']);
  for(const m of markers){
   assert.ok(m.dx===1?m.x-r>board.maxX+.5:m.dx===-1?m.x+r<board.minX-.5:m.dz===1?m.z-r>board.maxZ+.5:m.z+r<board.minZ-.5);
   assert.ok(pavers.every(p=>Math.abs(p.x-m.x)>=r+.5||Math.abs(p.z-m.z)>=r+.5));
   assert.ok(bounds.minX<=m.x-r&&bounds.maxX>=m.x+r&&bounds.minZ<=m.z-r&&bounds.maxZ>=m.z+r);
  }
 }
});
