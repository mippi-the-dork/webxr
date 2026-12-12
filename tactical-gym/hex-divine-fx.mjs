// Divine presentation only; bounded per-cast geometry, no new animation loop.
const profiles={
 worldhammer:{color:0xffb76a,mode:'shock',count:12,light:.32,sounds:['divineHammer','divineRumble']},
 secondwind:{color:0xffe49b,mode:'pulse',count:8,light:.22,sounds:['divineTempo','divineBell']},
 starfall:{color:0xd6b4ff,mode:'rain',count:12,light:.30,sounds:['divineStar','divineShimmer']},
 gravitywell:{color:0xa17aff,mode:'spiral',count:12,light:.24,sounds:['divineGravity','divineVoid']},
 genesis:{color:0xffefac,mode:'columns',count:8,light:.32,sounds:['divineGenesis','divineBell']},
 rebirth:{color:0xffdca2,mode:'ascend',count:10,light:.28,sounds:['divineRebirth','divineShimmer']}
};
export const divineFX=action=>profiles[action]??null;
export function divineParticle(action,i,count,t){
 const p=divineFX(action);if(!p)return null;
 t=Math.max(0,Math.min(1,t));const a=i/count*Math.PI*2,k=i%3,global=t;
 // Small staggered waves within the existing post-impact window.
 const delay={shock:.045,pulse:.075,rain:.10,spiral:.035,columns:.065,ascend:.085}[p.mode]*k;
 t=Math.max(0,Math.min(1,(t-delay)/(1-delay)));const fade=Math.sin(Math.PI*t);
 let r=.2+.65*t,y=.08,angle=a,scale=fade;
 switch(p.mode){
 case 'shock':r=.15+1.30*(1-(1-t)**2);y=Math.sin(Math.PI*t)*(.25+k*.15);scale=fade*(1-.25*t);break;
 case 'pulse':r=.15+1.05*t;y=.12+.18*Math.sin(Math.PI*t);scale=fade*(.75+.25*Math.cos(a*2));break;
 case 'rain':r=.22+k*.30;y=1.9*(1-t*t)+.05;scale=fade*.85;break;
 case 'spiral':r=1.05*(1-t)+.08;angle=a+6*t;y=.12+.45*(1-t);break;
 case 'columns':r=.18+k*.23;y=.08+1.35*(1-(1-t)**2);break;
 case 'ascend':r=.42*(1-t)+.1;angle=a+3*t;y=.05+1.35*t*t;break;
 }
 return {x:Math.cos(angle)*r,z:Math.sin(angle)*r,y,scale,rotation:angle,visible:global>0&&global<1};
}
export function divineLight(action,t){const p=divineFX(action);if(!p)return 0;const q=Math.max(0,Math.min(1,t)),peak={shock:.16,pulse:.40,rain:.65,spiral:.73,columns:.35,ascend:.60}[p.mode];const phase=q<peak?q/peak:(1-q)/(1-peak);return p.light*Math.sin(Math.PI/2*phase)**2;}
export function divineSoundPlan(action,impact){const p=divineFX(action);if(!p)return [];const [lead,tail]={shock:[.09,.055],pulse:[.16,.12],rain:[.18,.13],spiral:[.22,.09],columns:[.16,.14],ascend:[.20,.18]}[p.mode];return [{id:p.sounds[0],at:Math.max(0,impact-lead)},{id:p.sounds[1],at:impact+tail}];}
