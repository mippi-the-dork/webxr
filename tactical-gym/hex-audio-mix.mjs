// Deterministic per-play variation; never consumes combat RNG.
export function soundVariation(id,serial){let hash=serial>>>0;for(const c of id)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;const n=(Math.imul(hash,1664525)+1013904223)>>>0;return {pitch:.94+(n%1000)/1000*.12,gain:.90+((n>>>10)%1000)/1000*.18};}
export function mixGain(count,tier=1){return Math.min(1,(tier===3?1.12:1)/Math.sqrt(Math.max(1,count)/2));}
export function soundBus(id){return ['impact','fall','collision','multiImpact','debris','fallen','armor'].includes(id)?'impact':['phase','victory','defeat','reward','select','arrival'].includes(id)?'ui':'action';}
