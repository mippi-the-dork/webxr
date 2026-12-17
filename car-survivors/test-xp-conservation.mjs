import assert from 'node:assert/strict';
import {dropXP,collectXP,XP_CAP} from './xp.mjs';
import {applyPickup} from './pickups.mjs';
const fixture=()=>({p:{x:0,z:0,velocity:0},drops:[],metrics:{rawDropped:0,rawCollected:0,creditedXP:0},stats:{growth:1},build:{magnet:3},xp:0,level:1,pickupsCollected:0});
const ledger=s=>assert.equal(s.metrics.rawDropped,s.metrics.rawCollected+s.drops.reduce((n,d)=>n+d.value,0));
{
 const s=fixture();
 for(let i=0;i<XP_CAP;i++)dropXP(s,100+i*3,0,1);
 assert.equal(s.drops.length,XP_CAP);
 const protectedOrb=s.drops[0];protectedOrb.attracted=true;
 for(let i=0;i<2000;i++){
  const x=-80+(i%40)*4,z=4+Math.floor(i/40)*4;
  dropXP(s,x,z,2);ledger(s);assert.equal(s.drops.length,XP_CAP);
  assert.ok(s.drops.some(d=>d.x===x&&d.z===z),'fresh distinct drop must remain at death location');
 }
 assert.equal(protectedOrb.x,100);assert.equal(protectedOrb.value,1);
 s.p.x=76;s.p.z=200;assert.ok(collectXP(s,1)>0);ledger(s);
 applyPickup(s,'vacuum');ledger(s);assert.equal(s.drops.length,0);
}
{
 const s=fixture();
 for(let i=0;i<XP_CAP;i++)dropXP(s,100+i*3,0,1);
 for(const d of s.drops)d.attracted=true;
 const positions=s.drops.map(d=>d.x);
 dropXP(s,0,0,7);ledger(s);
 assert.deepEqual(s.drops.map(d=>d.x),positions);
 assert.ok(s.drops.every(d=>d.attracted));
}
{
 const s=fixture();
 for(let i=0;i<XP_CAP;i++)dropXP(s,100+i*3,0,1);
 for(const d of s.drops.slice(1))d.attracted=true;
 const positions=s.drops.map(d=>d.x);
 dropXP(s,0,0,7);ledger(s);
 assert.deepEqual(s.drops.map(d=>d.x),positions);
 assert.equal(s.drops.length,XP_CAP);
 assert.equal(s.drops[0].value,8);
}
console.log('XP cap, fresh locality, attraction protection and raw conservation passed');
