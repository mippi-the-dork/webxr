export const XP_CAP=400;
export function xpTier(value){return value>=20?2:value>=5?1:0}
export const xpColors=[0x68baff,0x76d58b,0xff665c];
export function dropXP(s,x,z,value){if(!(value>0))return;if(s.metrics)s.metrics.rawDropped+=value;const ds=s.drops;if(ds.length<XP_CAP){ds.push({x,z,value});return}let far=ds[0],dist=-1;for(const d of ds){const n=(d.x-s.p.x)**2+(d.z-s.p.z)**2;if(n>dist){dist=n;far=d}}far.value+=value}
export function xpRequired(level){const base=level<=20?5+10*(level-1):level<=40?195+13*(level-20):455+16*(level-40);return base+(level===19?150:level===39?300:0)}
export function milestoneGrowth(level){return level===20?.5:level===40?.5:0}
export function creditXP(s,raw){const gain=raw*(s.stats.growth+milestoneGrowth(s.level));s.xp+=gain;if(s.metrics){s.metrics.rawCollected+=raw;s.metrics.creditedXP+=gain}return gain}
export function fourthChance(luck){return Math.min(1,Math.max(0,(luck-1)*.5))}

