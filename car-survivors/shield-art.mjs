// Read-only shield presentation shared by HUD and both renderers.
import {weaponStats} from './weapon-data.mjs';
import {UPGRADE_TUNING} from './tuning.mjs';
export function levelUpShieldState(s){
 const remaining=Math.max(0,s.levelInvuln||0);
 if(!(remaining>0)||s.p.hp<=0)return null;
 const total=Math.max(.001,UPGRADE_TUNING.levelUpInvulnerability),progress=Math.max(0,Math.min(1,remaining/total));
 return {radius:Math.max(1.9,(s.p.size||1)*2.7),remaining,progress,alpha:.16+.24*progress,pulse:Math.sin((s.time||0)*11)};
}
export function shieldState(s){
 const w=s.weapons.find(w=>w.id==='aegis')||s.weapons.find(w=>w.id==='shield');if(!w)return null;
 const v=weaponStats(w.id,w.rank,s.stats),enabled=s.engine!=='off'&&s.engine!=='cranking',charges=enabled?Math.min(v.count,Math.max(0,s.shield||0)):0;
 const remaining=Math.max(0,s.shieldTimer||0),progress=enabled&&s.shieldInitialized?(charges>=v.count?1:Math.max(0,Math.min(1,1-remaining/v.interval))):0;
 const age=s.time-(s.shieldFeedback?.time??-Infinity),flash=age>=0&&age<.32?1-age/.32:0;
 return {charges,max:v.count,enabled,remaining,progress,flash,event:flash?s.shieldFeedback.kind:null,radius:Math.max(1.45,(s.p.size||1)*2.15)};
}
export function shieldLabel(s){const q=shieldState(s);if(!q)return '';if(!q.enabled)return 'Shield offline';return 'Shield '+q.charges+'/'+q.max+(q.charges<q.max?' · '+Math.ceil(q.remaining)+'s recharge':'')}
export function shieldSegments(s){const q=shieldState(s);if(!q)return [];const out=[],n=q.max,r=q.radius,center=s.p;for(let i=0;i<n;i++){const full=i<q.charges,charging=i===q.charges&&q.enabled&&q.progress>0,span=Math.PI*2/n,gap=Math.min(.18,span*.12),start=-Math.PI/2+i*span+gap,end=start+(span-2*gap),pieces=Math.max(2,Math.ceil(32/n));for(let j=0;j<pieces;j++){const a=start+(end-start)*j/pieces,b=start+(end-start)*(j+1)/pieces,lit=full||(charging&&(j+1)/pieces<=q.progress);out.push({x1:center.x+Math.cos(a)*r,z1:center.z+Math.sin(a)*r,x2:center.x+Math.cos(b)*r,z2:center.z+Math.sin(b)*r,color:lit?(q.event==='absorb'||q.event==='depleted'?0xffffff:full?0x81e8ff:0xf3cf82):0x56616b,alpha:lit?.9:.35,width:lit?.10:.045})}}return out}
