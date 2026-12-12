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
 t=Math.max(0,Math.min(1,t));const a=i/count*Math.PI*2,fade=Math.sin(Math.PI*t),k=i%3;
 let r=.2+.65*t,y=.08,angle=a,scale=fade;
 switch(p.mode){
 case 'shock':r=.15+1.15*t;y=Math.sin(Math.PI*t)*(.35+k*.12);break;
 case 'pulse':r=.15+.85*t;y=.14+.15*Math.sin(Math.PI*t);break;
 case 'rain':r=.15+k*.22;y=1.7*(1-t)+.05;scale=fade*.8;break;
 case 'spiral':r=1.05*(1-t)+.08;angle=a+4*t;y=.12+.35*(1-t);break;
 case 'columns':r=.18+k*.12;y=.08+1.15*t;break;
 case 'ascend':r=.4*(1-t)+.1;angle=a+2*t;y=.05+1.1*t;break;
 }
 return {x:Math.cos(angle)*r,z:Math.sin(angle)*r,y,scale,rotation:angle,visible:t>0&&t<1};
}
export function divineLight(action,t){const p=divineFX(action);return p?p.light*Math.sin(Math.PI*Math.max(0,Math.min(1,t)))**2:0;}
export function divineSoundPlan(action,impact){const p=divineFX(action);return p?[{id:p.sounds[0],at:Math.max(0,impact-.14)},{id:p.sounds[1],at:impact+.08}]:[];}
