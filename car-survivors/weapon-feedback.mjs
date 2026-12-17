// Presentation-only activation records, keyed by equipped weapon instance.
const records=new WeakMap();
export function noteActivation(equipped,part,time,interval){let parts=records.get(equipped);if(!parts){parts=new Map();records.set(equipped,parts)}parts.set(part,{time,interval})}
export function weaponFeedback(equipped,time){let recovery=0,flash=0;for(const [part,event] of records.get(equipped)||[]){const elapsed=Math.max(0,time-event.time);flash=Math.max(flash,Math.max(0,1-elapsed/.15));if(event.interval>0)recovery=Math.max(recovery,Math.min(1,Math.max(0,part.cooldown/event.interval)))}for(const value of conditions.get(equipped)?.values()||[])recovery=Math.max(recovery,value);return {recovery,flash}}

const conditions=new WeakMap();
export function conditionalRecovery(kind,part,interval,s){const clamp=n=>Math.max(0,Math.min(1,n));if(kind==='wrath')return interval>0?clamp(1-(part.wrathCharge||0)/interval):0;if(kind==='distance'||kind==='charge')return interval>0?clamp(1-(part.charge||0)/interval):0;if(kind==='revenge'){const damage=Math.max(0,(s.metrics?.damageTaken||0)-(part.lastDamage??s.metrics?.damageTaken??0));return Math.max(clamp(1-damage*(s.stats.revengeGain||1)/4),interval>0?clamp((part.cooldown||0)/interval):0)}return 0}
export function noteCondition(equipped,part,kind,interval,s){let parts=conditions.get(equipped);if(!parts){parts=new Map();conditions.set(equipped,parts)}parts.set(part,conditionalRecovery(kind,part,interval,s))}

export function shieldSlotFeedback(s,max,interval){const online=s.engine==='running',count=online&&s.shieldInitialized?Math.max(0,Math.min(max,s.shield||0)):0;const recovery=count>=max?0:!online||!s.shieldInitialized?1:interval>0?Math.max(0,Math.min(1,s.shieldTimer/interval)):1;const event=s.shieldFeedback,elapsed=event?s.time-event.time:Infinity;const flash=online&&elapsed>=0?Math.max(0,1-elapsed/.15):0;return {recovery,flash,count,max,kind:flash>0?event.kind:''}}
