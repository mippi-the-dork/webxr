const damageEvents=new WeakMap();
export function noteDamage(entity,before){if(entity.hp<before)damageEvents.set(entity,(damageEvents.get(entity)||0)+1)}
// Presentation-only net health sampling; no combat state or random stream changes.
export function damageFeedback(){let records=new WeakMap(),run=null;return {sample(s,now){if(run!==s){run=s;records=new WeakMap()}for(const e of [s.p,...s.enemies]){const player=e===s.p,duration=player?260:140,interval=player?400:240;let r=records.get(e);if(!r){r={hp:e.hp,start:-Infinity,events:0};records.set(e,r)}const events=damageEvents.get(e)||0;if((events!==r.events||e.hp<r.hp-1e-6)&&now-r.start>=interval)r.start=now;r.events=events;r.hp=e.hp;r.amount=Math.max(0,1-(now-r.start)/duration)}},amount(e){return records.get(e)?.amount||0}}}
export const hitFeedback=damageFeedback();
