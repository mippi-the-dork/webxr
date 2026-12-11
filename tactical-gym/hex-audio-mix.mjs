// Deterministic per-play variation; never consumes combat RNG.
export function soundVariation(id,serial){let hash=serial>>>0;for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;const n=(Math.imul(hash,1664525)+1013904223)>>>0;return {pitch:.94+(n%1000)/1000*.12,gain:.90+((n>>>10)%1000)/1000*.18};}
export function mixGain(count,tier=1){return Math.min(1,(tier===3?1.12:1)/Math.sqrt(Math.max(1,count)/2));}
export function soundBus(id){return ['impact','fall','collision','multiImpact','debris','fallen','armor'].includes(id)?'impact':['phase','victory','defeat','reward','select','arrival'].includes(id)?'ui':'action';}

// Reserve available voices for important consequences before decorative layers; keep original timing.
export function prioritizeSounds(plan,capacity=16){const priority=id=>['victory','defeat','fallen','impact','fall','collision','multiImpact','masonryBreak','heal','disruption'].includes(id)?3:['footstep','armorStep','leatherStep','staffStep','debris','soilBrush'].includes(id)?0:1;const unique=plan.filter((e,i)=>!plan.slice(0,i).some(p=>p.id===e.id&&Math.abs(p.at-e.at)<.045));return unique.map((e,i)=>({e,i})).sort((a,b)=>priority(b.e.id)-priority(a.e.id)||a.i-b.i).slice(0,Math.max(0,capacity)).sort((a,b)=>a.i-b.i).map(x=>x.e);}
