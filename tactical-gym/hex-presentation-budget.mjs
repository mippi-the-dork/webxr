// Cosmetic budgets only. Preserve all gameplay cues, prioritize specialized effects over generic duplicates.
export function particleBudget(coarse=false){return {generic:coarse?16:28,environment:coarse?24:42,sites:7,perEnvironment:coarse?4:6};}
export function genericParticleCount(requested,remaining,specialized=false){return Math.max(0,Math.min(remaining,specialized?2:requested));}
export function previewFrameDue(now,last,visible,coarse=false){return visible&&now-last>=1000/(coarse?30:45);}
