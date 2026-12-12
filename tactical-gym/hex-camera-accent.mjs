// Presentation-only, temporary camera accent. Never mutates orbit, pan, zoom or combat state.
export function cameraAccent(cues){
 const divine=['worldhammer','secondwind','starfall','gravitywell','genesis','rebirth'].includes(cues?.action);
 const tier=divine?3:cues?.emphasis?.tier??1;
 if(tier<2)return null;
 const sites=[...new Set([...(cues.hits??[]).map(h=>h.pos),...(cues.terrain??[]).map(t=>t.pos),...(divine?[...(cues.heals??[]).map(h=>h.pos),...(cues.moves??[]).map(m=>m.to),...(cues.events??[]).filter(e=>e.type==='refund').map(e=>e.target),cues.target]:[])].filter(Number.isInteger))];
 return sites.length?{sites,tier,...(divine?{divine:cues.action}:{} )}:null;
}
export function cameraAccentPose(accent,elapsed,impact,duration){
 if(!accent||elapsed<=impact||elapsed>=duration)return {weight:0,zoom:1};
 const t=(elapsed-impact)/Math.max(1,duration-impact),pulse=Math.sin(Math.PI*t)**2;
 if(accent.divine){
  const profile={worldhammer:[.20,.080,.025],secondwind:[.42,.038,.012],starfall:[.60,.048,.012],gravitywell:[.65,.080,.032],genesis:[.38,.042,.012],rebirth:[.58,.085,.035]}[accent.divine];
  const [peak,pan,zoom]=profile,q=t<peak?t/peak:(1-t)/(1-peak),envelope=Math.sin(Math.PI*q/2)**2;
  // Wide effects favor a stable overview instead of a close-up.
  const coverage=1/Math.sqrt(Math.max(1,accent.sites.length));
  return {weight:envelope*pan*Math.max(.55,coverage),zoom:1-envelope*zoom*coverage};
 }
 return {weight:pulse*(accent.tier===3?.085:.045),zoom:1-pulse*(accent.tier===3?.035:.018)};
}
