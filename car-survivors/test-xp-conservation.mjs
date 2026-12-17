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
 applyPickup(s,'vacuum');ledger(s);assert.ok(s.drops.every(d=>d.globalAttracted));for(let i=0;i<600&&s.drops.length;i++){collectXP(s,1/60);ledger(s)}assert.equal(s.drops.length,0);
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

// Saturation with every stationary orb inside the protected radius must
// preserve all existing positions, even when the new drop is distinct.
{
 const s=fixture();s.xpVisibilityRadius=100;
 for(let i=0;i<XP_CAP;i++)dropXP(s,(i%20)*2-20,Math.floor(i/20)*2-20,1);
 assert.equal(s.drops.length,XP_CAP);
 const positions=s.drops.map(d=>[d.x,d.z]);
 dropXP(s,45,45,7);ledger(s);
 assert.deepEqual(s.drops.map(d=>[d.x,d.z]),positions);
}
// With remote candidates available, protect all nearby positions.
{
 const s=fixture();s.xpVisibilityRadius=60;
 for(let i=0;i<XP_CAP-2;i++)dropXP(s,(i%20)*2-20,Math.floor(i/20)*2-20,1);
 dropXP(s,100,100,3);dropXP(s,104,100,4);
 const nearby=s.drops.slice(0,XP_CAP-2).map(d=>[d.x,d.z,d.value]);
 dropXP(s,45,45,7);ledger(s);
 assert.deepEqual(s.drops.slice(0,XP_CAP-2).map(d=>[d.x,d.z,d.value]),nearby);
 assert.ok(s.drops.some(d=>d.x===45&&d.z===45&&d.value===7));
 assert.ok(s.drops.some(d=>d.value===7&&d.x>=100));
}

// Collection remains exact with a moving target and changing growth.
// New drops are not part of a previously activated global attraction.
{
 const s=fixture();s.stats.growth=1.25;s.level=20;
 for(let i=0;i<XP_CAP-1;i++)dropXP(s,200+i*3,50,2);
 applyPickup(s,'vacuum');
 dropXP(s,0,100,11);
 const late=s.drops.at(-1);assert.ok(!late.attracted&&!late.globalAttracted);
 for(let i=0;i<600&&s.drops.some(d=>d.globalAttracted);i++){
  s.p.x+=.5;s.p.velocity=30;collectXP(s,1/60);ledger(s);
 }
 assert.deepEqual(s.drops,[late]);assert.equal(s.metrics.rawCollected,798);
 assert.equal(s.metrics.creditedXP,798*1.75);
 s.level=21;s.p.x=late.x;s.p.z=late.z;collectXP(s,1/60);ledger(s);
 assert.equal(s.metrics.creditedXP,798*1.75+11*1.25);
}
// Actual camera visibility takes priority over distance from the player.
{
 const s=fixture();s.xpVisible=d=>d.z===0;
 for(let i=0;i<XP_CAP-2;i++)dropXP(s,100+i*3,0,1);
 dropXP(s,3,10,5);dropXP(s,6,10,7);
 const visible=s.drops.slice(0,XP_CAP-2).map(d=>({...d}));
 dropXP(s,0,0,9);ledger(s);
 assert.deepEqual(s.drops.slice(0,XP_CAP-2),visible);
 assert.ok(s.drops.some(d=>d.x===0&&d.z===0&&d.value===9));
 assert.ok(s.drops.some(d=>d.z===10&&d.value===12));
}
console.log('Moving global attraction, growth accounting and camera visibility passed');
