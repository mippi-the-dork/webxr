// Bounded presentation-only environmental effects, evaluated from actual tile transitions.
export function environmentEffect(cues){
 const out=[];
 for(const t of cues.terrain??[]){out.push({pos:t.pos,kind:t.to>t.from?'rise':t.to<t.from?'sink':'surface',color:t.to>t.from?0xe6c291:t.to<t.from?0xb98962:0x9b795c});}
 for(const h of cues.hits??[]){if(['fall','collision','edge'].includes(cues.impact?.kind)&&!out.some(t=>t.pos===h.pos))out.push({pos:h.pos,kind:'impact',color:0xffac74});}
 for(const h of cues.heals??[]){if(!out.some(t=>t.pos===h.pos))out.push({pos:h.pos,kind:'heal',color:0x8fe0b7});}
 if(['shield','rune','flare','warp'].includes(cues.fx?.family)&&Number.isInteger(cues.target)&&!out.some(t=>t.pos===cues.target))out.push({pos:cues.target,kind:cues.fx.family,color:cues.fx.color});
 return out.slice(0,7);
}
export function environmentPose(kind,t,i=0){t=Math.max(0,Math.min(1,t));const magic=['heal','shield','rune','flare','warp'].includes(kind),angle=i*Math.PI*2/6+t*(magic?1.8:.5),radius=magic?.32:.15+t*.38;return {x:Math.cos(angle)*radius,z:Math.sin(angle)*radius,y:magic?.1+t*.68:Math.sin(Math.PI*t)*(.23+(i%3)*.1),scale:Math.max(0,(1-t)*(magic?.9:1.25)),ring:.8+t*.85};}
