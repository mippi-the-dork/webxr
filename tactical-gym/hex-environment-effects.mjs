// Bounded presentation-only environmental effects, evaluated from actual tile transitions.
export function environmentEffect(cues){
 const out=[];
 for(const t of cues.terrain??[]){const kind=t.fromWall&&!t.toWall?'collapse':!t.fromWall&&t.toWall?'build':t.fromSurface==='water'||t.toSurface==='water'?'splash':t.to>t.from?'rise':t.to<t.from?'sink':t.toSurface==='mud'?'mud':t.toSurface==='grass'&&t.fromSurface!==t.toSurface?'grass':'surface';const color=({collapse:0x84948c,build:0xa3b2a5,splash:0x9adce1,rise:0xe6c291,sink:0xb98962,mud:0x916446,grass:0xa4c38c,surface:0x9b795c})[kind];out.push({pos:t.pos,kind,color});}
 for(const pos of cues.waterSites??[]){if(!out.some(t=>t.pos===pos))out.push({pos,kind:'splash',color:0x9adce1});}
 for(const h of cues.hits??[]){if(['fall','collision','edge'].includes(cues.impact?.kind)&&!out.some(t=>t.pos===h.pos))out.push({pos:h.pos,kind:'impact',color:0xffac74});}
 for(const h of cues.heals??[]){if(!out.some(t=>t.pos===h.pos))out.push({pos:h.pos,kind:'heal',color:0x8fe0b7});}
 if(['shield','rune','flare','warp'].includes(cues.fx?.family)&&Number.isInteger(cues.target)&&!out.some(t=>t.pos===cues.target))out.push({pos:cues.target,kind:cues.fx.family,color:cues.fx.color});
 return out.slice(0,7);
}
export function environmentPose(kind,t,i=0){t=Math.max(0,Math.min(1,t));const magic=['heal','shield','rune','flare','warp'].includes(kind),angle=i*Math.PI*2/6+t*(magic?1.8:.5),radius=magic?.32:.15+t*(kind==='splash'?.62:kind==='collapse'?.52:.38);const arc=4*t*(1-t),height=kind==='collapse'?.46+(i%3)*.14:kind==='splash'?.35+(i%3)*.12:.23+(i%3)*.1;return {x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,y:magic?.1+t*.68:arc*height+(kind==='collapse'?.55*(1-t):0),scale:Math.max(0,(1-t)*(magic?.9:1.25)),ring:.8+t*(kind==='splash'?1.3:.85)};}

export function terrainMotionProgress(t,impactFraction=.3,descending=false){const p=Math.max(0,Math.min(1,(t-impactFraction)/Math.max(.01,1-impactFraction)));return descending?p*p*(3-2*p):1-Math.pow(1-p,3);}
export function terrainSoundKinds(cues){return [...new Set(environmentEffect(cues).map(e=>({collapse:'masonryBreak',build:'stoneSettle',splash:'waterSplash',rise:'stoneSettle',sink:'earthCollapse',mud:'mudSquelch',grass:'soilBrush'})[e.kind]).filter(Boolean))].slice(0,3);}
