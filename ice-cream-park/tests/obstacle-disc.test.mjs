import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {withoutLegacyDisc} from '../obstacle-disc.mjs';
test('legacy obstacle disc removed without stripping adjacent vegetation',()=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([0,.07,0,.4,.07,0,0,.07,.4,0,.07,0,.1,.07,0,0,.15,.1],3));
 const c=new T.Color(0x739e45),leaf=new T.Color(0x508d43);
 g.setAttribute('color',new T.Float32BufferAttribute([...Array(3).fill([c.r,c.g,c.b]).flat(),...Array(3).fill([leaf.r,leaf.g,leaf.b]).flat()],3));
 g.setIndex([0,1,2,3,4,5]);const filtered=withoutLegacyDisc(g);
 assert.notEqual(filtered,g);assert.deepEqual(Array.from(filtered.index.array),[3,4,5]);assert.equal(g.index.count,6);
 assert.equal(withoutLegacyDisc(filtered),filtered);filtered.dispose();g.dispose();
});