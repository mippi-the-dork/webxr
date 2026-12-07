// Pure view sampling. Never mutates the simulation or its event stream.
const clamp=x=>Math.max(0,Math.min(1,x));
export function cartMotion({building=false,progress=1,charge=0,flash=0,hit=0,ghost=false}={}){
 const p=clamp(progress),q=clamp(charge),f=clamp(Math.max(flash,hit));
 return {sx:building?.7+.3*p:1+q*.10-f*.055,sy:building?.7+.3*p:1-q*.19+f*.20,alpha:ghost?.40+f*.26:building?.28+.65*p:1,white:f,ring:building?p:ghost?q:1};
}
export function scoopMotion(stack,beat,fraction,types,flavor){
 const from=stack.findIndex(k=>types[flavor(k)]?.beat===beat);
 const bounce=from>=0&&fraction>=0&&fraction<.48?Math.sin(Math.PI*fraction/.48)*.20:0;
 return {from,bounce};
}
export const feedbackLife={enter:.38,add:.42,remove:.48,drop:.46,log:.65,ruined:.50,exit:.82,clash:.46};
export function feedbackKind(e){if(e.kind==='enter')return 'enter';if(e.kind==='exit')return 'exit';if(e.kind==='drop')return 'drop';if(e.kind==='conflict')return 'clash';if(e.kind==='hazard'&&e.changed)return e.hazard==='log'?'log':'ruined';if(e.kind==='process'&&e.changed)return e.type==='reclaim'?'remove':'add';return null;}
export function feedbackSample(kind,age){
 const u=clamp(age/(feedbackLife[kind]||.5)),fade=1-u;
 return {u,fade,opacity:Math.min(1,fade*2.8),rise:Math.sin(u*Math.PI)*.28,radius:.18+u*.48};
}
export class Feedback2D {
 constructor(){this.effects=[];this.hits=new Map();this.pops=new Map();}
 clear(){this.effects.length=0;this.hits.clear();this.pops.clear();}
 event(e,position){if(e.kind==='process')this.hits.set(e.uid,.25);const kind=feedbackKind(e);if(!kind||!position)return;
  if(kind==='add')this.pops.set(e.carrier,.32);if(this.effects.length>=48)this.effects.shift();
  this.effects.push({kind,age:0,...position,type:e.type,removed:e.removed,ok:e.ok,carrier:e.carrier??e.id});}
 tick(dt){for(const map of [this.hits,this.pops])for(const [k,v] of map){if(v<=dt)map.delete(k);else map.set(k,v-dt);}for(let i=this.effects.length-1;i>=0;i--){const e=this.effects[i];e.age+=dt;if(e.age>=feedbackLife[e.kind])this.effects.splice(i,1);}}
 hit(uid){return (this.hits.get(uid)||0)/.25;}
 pop(id){const p=this.pops.get(id)||0;return p?Math.sin(Math.PI*(1-p/.32))*.18:0;}
}
