import test from 'node:test';
import assert from 'node:assert/strict';
import {HEX_DIRS,hexKey,hexDistance,hexNeighbor,hexNeighbors,opposite,hexDisk,hexRing,hexToWorld,worldToHex,hexLine,hexFacing,validHeight,fallDamage,elevationStep,makeHexBoard} from '../hex.mjs';
test('disk counts, ring counts and unique coordinates',()=>{
 for(let r=0;r<=6;r++){const d=hexDisk(r);assert.equal(d.length,1+3*r*(r+1));assert.equal(new Set(d.map(hexKey)).size,d.length);assert.equal(hexRing(r).length,r?6*r:1);assert.ok(d.every(p=>hexDistance(p,[0,0])<=r));}
 assert.throws(()=>hexDisk(-1));
});
test('six reversible adjacent directions and facing',()=>{
 for(const p of hexDisk(3))for(let d=0;d<6;d++){const n=hexNeighbor(p,d);assert.equal(hexDistance(p,n),1);assert.deepEqual(hexNeighbor(n,opposite(d)),p);assert.equal(hexFacing(p,n),d);}
 assert.equal(hexFacing([0,0],[0,0]),null);assert.equal(hexNeighbors([0,0]).length,6);
});
test('pointy top world coordinate roundtrip',()=>{for(const p of hexDisk(5))for(const size of [.25,1,3])assert.deepEqual(worldToHex(...hexToWorld(p,size),size),p);});
test('centerlines are contiguous, symmetric and include endpoints',()=>{
 for(const a of hexDisk(3))for(const b of hexDisk(3)){const l=hexLine(a,b);assert.equal(l.length,hexDistance(a,b)+1);assert.deepEqual(l[0],a);assert.deepEqual(l.at(-1),b);assert.deepEqual(l,hexLine(b,a).reverse());for(let i=1;i<l.length;i++)assert.equal(hexDistance(l[i-1],l[i]),1);}
});
test('irregular board does not wrap or include holes',()=>{
 const cells=hexDisk(2).filter(p=>hexKey(p)!=='0,0'),b=makeHexBoard(cells);
 assert.equal(b.index([0,0]),-1);assert.equal(b.neighbors(b.index([1,0])).length,5);
 assert.throws(()=>makeHexBoard([[0,0],[0,0]]));assert.throws(()=>makeHexBoard([[.5,0]]));
 for(let i=0;i<cells.length;i++)for(const j of b.neighbors(i))assert.ok(b.neighbors(j).includes(i));
});
test('all 25 elevation transitions and special climb allowance',()=>{
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){assert.equal(fallDamage(a,b),Math.max(0,a-b-1));const step=elevationStep(a,b);assert.equal(step.allowed,b-a<=1);assert.equal(step.terminal,a-b>=2);assert.equal(step.damage,Math.max(0,a-b-1));}
 assert.equal(elevationStep(-2,0,{maxClimb:2}).allowed,true);assert.equal(elevationStep(-2,1,{maxClimb:2}).allowed,false);assert.equal(validHeight(-3),false);assert.equal(validHeight(3),false);assert.equal(elevationStep(0,3).allowed,false);
});
