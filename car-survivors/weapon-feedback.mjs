// Presentation-only activation records, keyed by equipped weapon instance.
const records=new WeakMap();
export function noteActivation(equipped,part,time,interval){let parts=records.get(equipped);if(!parts){parts=new Map();records.set(equipped,parts)}parts.set(part,{time,interval})}
export function weaponFeedback(equipped,time){let recovery=0,flash=0;for(const [part,event] of records.get(equipped)||[]){const elapsed=Math.max(0,time-event.time);flash=Math.max(flash,Math.max(0,1-elapsed/.15));if(event.interval>0)recovery=Math.max(recovery,Math.min(1,Math.max(0,part.cooldown/event.interval)))}return {recovery,flash}}
