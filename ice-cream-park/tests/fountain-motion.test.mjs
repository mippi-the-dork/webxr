import test from 'node:test';
import assert from 'node:assert/strict';
import {FOUNTAIN_DROPLETS,FOUNTAIN_RIPPLES,fountainDrop,fountainRipple} from '../fountain-motion.mjs';
test('water paths stay within basin and follow a curved fall',()=>{
 assert.equal(FOUNTAIN_DROPLETS,12);
 for(let i=0;i<12;i++)for(let j=0;j<300;j++){const q=fountainDrop(j/30,i,4);assert.ok(Math.hypot(q.x,q.z)<=.301);assert.ok(q.y>=.285&&q.y<=.82);assert.ok(q.width>0&&q.height>0);}
 const a=fountainDrop(0,0),b=fountainDrop(.2,0),c=fountainDrop(1.3,0);assert.ok(b.y>a.y&&c.y<a.y);
 assert.notDeepEqual(fountainDrop(0,0,1),fountainDrop(0,0,2));
});
test('ripples remain bounded and fade at both endpoints',()=>{
 for(let i=0;i<FOUNTAIN_RIPPLES;i++)for(let j=0;j<300;j++){const q=fountainRipple(j/30,i,5);assert.ok(q.radius>=.12&&q.radius<=.315);assert.ok(q.alpha>=0&&q.alpha<=.27);}
 assert.equal(fountainRipple(0,0).alpha,0);
});