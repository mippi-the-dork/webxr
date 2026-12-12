import {lateXP} from './balance.mjs';
export const XP_CAP=400;
export function xpTier(value){return value>=20?2:value>=5?1:0}
export const xpColors=[0x68baff,0x76d58b,0xff665c];
export function dropXP(s,x,z,value){if(!(value>0))return;if(s.metrics)s.metrics.rawDropped+=value;const ds=s.drops;if(ds.length>=120){const nearby=ds.find(d=>!d.attracted&&(d.x-x)**2+(d.z-z)**2<=2.25);if(nearby){nearby.value+=value;return}}if(ds.length<XP_CAP){ds.push({x,z,value});return}let far=ds[0],dist=-1;for(const d of ds){const n=(d.x-s.p.x)**2+(d.z-s.p.z)**2;if(n>dist){dist=n;far=d}}far.value+=value}
export function xpRequired(level){const base=level<=20?5+7*(level-1):level<=40?138+13*(level-20):lateXP(level);return base+(level===19?100:level===39?250:0)}
export function milestoneGrowth(level){return level===20?.5:level===40?.5:0}
export function creditXP(s,raw){const gain=raw*(s.stats.growth+milestoneGrowth(s.level));s.xp+=gain;if(s.metrics){s.metrics.rawCollected+=raw;s.metrics.creditedXP+=gain}return gain}
export function fourthChance(luck){return Math.min(1,Math.max(0,(luck-1)*.5))}


// Once attracted, a pickup follows the player until collected; raw XP remains in the drop ledger.
export function collectXP(s,dt){const p=s.p,r=s.build.magnet;let collected=0;s.drops=s.drops.filter(d=>{let dx=p.x-d.x,dz=p.z-d.z,dist=Math.hypot(dx,dz);if(dist<=r)d.attracted=true;if(d.attracted&&dist>1.1){const move=Math.min(dist,Math.max(18,(p.velocity||0)+8)*dt);d.x+=dx/dist*move;d.z+=dz/dist*move;dist-=move}if(dist<=1.1){creditXP(s,d.value);collected+=d.value;return false}return true});return collected}
