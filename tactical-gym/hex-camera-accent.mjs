// Presentation-only, temporary camera accent. Never mutates orbit, pan, zoom or combat state.
export function cameraAccent(cues){
 const tier=cues?.emphasis?.tier??1;
 if(tier<2)return null;
 const sites=[...new Set([...(cues.hits??[]).map(h=>h.pos),...(cues.terrain??[]).map(t=>t.pos)].filter(Number.isInteger))];
 return sites.length?{sites,tier}:null;
}
export function cameraAccentPose(accent,elapsed,impact,duration){
 if(!accent||elapsed<=impact||elapsed>=duration)return {weight:0,zoom:1};
 const t=(elapsed-impact)/Math.max(1,duration-impact),pulse=Math.sin(Math.PI*t)**2;
 return {weight:pulse*(accent.tier===3?.085:.045),zoom:1-pulse*(accent.tier===3?.035:.018)};
}
