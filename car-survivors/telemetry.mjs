export function weaponMetric(s,id){if(!s.metrics||!id)return null;const table=s.metrics.weapons??={};return table[id]??={damage:0,kills:0,hits:0,activeSeconds:0,absorbed:0,healed:0,freezeSeconds:0}}
export function recordDamage(s,id,before,after){const m=weaponMetric(s,id);if(!m||before<=0||after>=before)return; m.damage+=Math.min(before,before-after);m.hits++;if(after<=0)m.kills++}
export function tickWeaponMetrics(s,dt){for(const w of s.weapons){const m=weaponMetric(s,w.id);if(m)m.activeSeconds+=dt}}
export function weaponReport(s){return Object.entries(s.metrics?.weapons||{}).map(([id,m])=>({id,damage:Math.round(m.damage*100)/100,kills:m.kills,hits:m.hits,activeSeconds:Math.round(m.activeSeconds*100)/100,dps:m.activeSeconds>0?Math.round(m.damage/m.activeSeconds*100)/100:0,absorbed:m.absorbed,healed:Math.round(m.healed*100)/100,freezeSeconds:Math.round(m.freezeSeconds*100)/100})).sort((a,b)=>b.damage-a.damage||a.id.localeCompare(b.id))}

export function healFromWeapon(s,id,amount){const before=s.p.hp;s.p.hp=Math.min(s.stats.hp,before+amount);const m=weaponMetric(s,id);if(m)m.healed+=Math.max(0,s.p.hp-before)}
export function freezeFromWeapon(s,id,e,duration){if(e.hp<=0)return;const before=e.frozen||0;e.frozen=Math.max(before,duration);const m=weaponMetric(s,id);if(m)m.freezeSeconds+=Math.max(0,e.frozen-before)}
