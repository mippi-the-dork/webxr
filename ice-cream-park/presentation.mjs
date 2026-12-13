// View-only beat and audio cues: no changes to game simulation.
import {METRONOME_SOLO_GAIN} from './onboarding.mjs';
import { segmentTiming,beatNumber,TYPES,flavorOf,isDirty } from './sim.mjs?v=20261208-25';
export function segmentDisplay(pulse,fraction){
 const timing=segmentTiming(pulse,fraction),complete=timing.flashes[3]>0;
 return {...timing,beat:pulse>0?beatNumber(pulse):0,complete,fill:complete?1:timing.progress};
}
export function sfxVolume(type,base,musicMuted){
 return base*(musicMuted&&(type==='tick'||type==='tickEnd')?METRONOME_SOLO_GAIN:1);
}

// Visual-only hop: a brief planted moment around the trigger beat, followed
// by a ballistic-style arc. Speed changes travel distance, not hop frequency.
export function beatBob(fraction,amplitude=.20){
 const f=Math.max(0,Math.min(1,fraction)),t=(f-.06)/.88;
 if(t<=0||t>=1)return 0;
 return amplitude*4*t*(1-t);
}

// Streaks are emitted behind the moving cone and taper as they recede.
export function speedStreakSample(clock,i){
 const age=((clock*2.8+i/3)%1+1)%1,fade=Math.sin(Math.PI*age);
 return {lag:.26+age*.86,length:.16+.30*fade,fade,side:[-.19,.19,0][i],height:[.33,.48,.20][i]};
}
export function rejectionReason(result){
 if(result.ok)return '';
 const {stack,expected=[]}=result,name=k=>TYPES[flavorOf(k)]?.name||flavorOf(k);
 const dirty=stack.find(isDirty);
 if(dirty)return 'Bird droppings spoiled the '+name(dirty)+'. Remove it before the exit.';
 let i=0;while(i<stack.length&&i<expected.length&&stack[i]===expected[i])i++;
 if(i===stack.length)return 'Missing: '+expected.slice(i).map(name).join(', ')+'.';
 if(i===expected.length)return 'Extra: '+stack.slice(i).map(name).join(', ')+'.';
 return 'Scoop '+(i+1)+' should be '+name(expected[i])+', not '+name(stack[i])+'.';
}

// The ticket records actual exits, not spawn slots. Preserve cone IDs for history.
export function arrivalMarkers(results,count){
 return Array.from({length:count},(_,i)=>{
  const result=results[i];
  return {state:result?(result.ok?'pass':'fail'):'pending',id:result?.id??null};
 });
}

// Visual motion only. Timing and hit tests always use the original path distance.
// Equal-speed cones never need to pass; faster cones take the right-hand lane.
export function passingOffset(c,carriers){
 let offset=0;
 for(const other of carriers){
  if(other.id===c.id||other.route!==c.route)continue;
  const gap=Math.abs(c.s-other.s);
  if(gap>=1.35)continue;
  const speed=c.speed??c.pace??1,otherSpeed=other.speed??other.pace??1;
  const side=speed===otherSpeed?(c.id>other.id?1:-1):speed>otherSpeed?1:-1;
  const t=Math.max(0,Math.min(1,(1.35-gap)/.85)),e=t*t*(3-2*t);
  if(Math.abs(offset)<.35*e)offset=side*.35*e;
 }
 return offset;
}
export function displayConePosition(c,carriers,pathAt){
 const p=pathAt(c.s,c.route),a=pathAt(c.s-.30,c.route),b=pathAt(c.s+.30,c.route),dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1,side=passingOffset(c,carriers);
 return {...p,x:p.x-dz/n*side,z:p.z+dx/n*side,side};
}

// Visual-only cues. Symbols have meaning independently of color and are shared
// by the 3D/AR and canvas renderers; each successful addition has its own flavor cue.
export const interactionCue=e=>{
 if(e.kind==='conflict')return 'clash';
 if(e.kind==='hazard'&&e.changed)return e.hazard==='log'?'log':'ruined';
 if(e.kind==='process'&&!e.conflict){
  if(e.changed&&e.type==='reclaim')return 'removed';
  if(e.changed&&Object.hasOwn(TYPES,e.type))return 'add:'+e.type;
  if(!e.changed)return e.reason==='capped'?'capped':'empty';
 }
 return null;
};
export const cueStyles=Object.freeze({
 clash:{color:'#965b42',life:.66},capped:{color:'#b34860',life:.64},
 empty:{color:'#667e8b',life:.58},removed:{color:'#467e78',life:.62},
 log:{color:'#946036',life:.74},ruined:{color:'#72656e',life:.78},
 ...Object.fromEntries(Object.entries(TYPES).filter(([type])=>type!=='reclaim').map(([type,{color}])=>['add:'+type,{color:'#765137',flavorColor:'#'+color.toString(16).padStart(6,'0'),life:.62}]))
});
export function cueSample(kind,age,reduced=false){
 const life=cueStyles[kind].life,u=Math.max(0,Math.min(1,age/life));
 const alpha=Math.min(1,(1-u)*3.5);
 if(reduced)return {alpha,size:.44,rise:0};
 const pop=Math.sin(Math.PI*Math.pow(u,.65)),ease=1-(1-u)*(1-u);
 // Keep every glyph above its recipe. Motion is a secondary, redundant cue.
 if(kind.startsWith('add:'))return {alpha,size:.40+.10*pop,rise:.24*ease};
 if(kind==='removed')return {alpha,size:.44+.04*pop,rise:.10*Math.sin(Math.PI*u)};
 if(kind==='log')return {alpha,size:.43+.07*pop,rise:.12*ease};
 if(kind==='clash')return {alpha,size:.44+.06*pop,rise:.06*ease};
 if(kind==='capped')return {alpha,size:.44+.045*pop,rise:.08*ease};
 if(kind==='ruined')return {alpha,size:.43+.05*pop,rise:.14*ease};
 return {alpha,size:.40+.05*pop,rise:.12*ease};
}
export function scoopBurstSample(age,reduced=false){
 const u=Math.max(0,Math.min(1,age/.32)),ease=1-(1-u)*(1-u);
 return {opacity:.8*(1-u)*(1-u),scale:reduced?1.35:1+1.45*ease};
}
// Draw the same compact, non-textual glyph in both renderers.
export function paintCue(ctx,kind){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 ctx.beginPath();ctx.arc(0,0,29,0,Math.PI*2);ctx.fillStyle=cueStyles[kind].color;ctx.fill();ctx.strokeStyle='#fff6df';ctx.lineWidth=4;ctx.stroke();
 ctx.strokeStyle='#fff6df';ctx.fillStyle='#fff6df';ctx.lineWidth=4;
 const line=(...p)=>{ctx.beginPath();ctx.moveTo(...p[0]);for(const q of p.slice(1))ctx.lineTo(...q);ctx.stroke();};
 if(kind.startsWith('add:')){
  // A colored scoop silhouette with a high-contrast plus. Keep the same
  // cream rim and warm circular backing as the other interaction badges.
  ctx.fillStyle=cueStyles[kind].flavorColor;ctx.strokeStyle='#fff6df';ctx.lineWidth=2.5;
  ctx.beginPath();
  if(kind==='add:cherry'){ctx.arc(-9,2,10,0,Math.PI*2);ctx.fill();ctx.stroke();line([-9,-8],[-6,-14],[0,-17]);}
  else{ctx.moveTo(-22,5);ctx.quadraticCurveTo(-25,0,-20,-3);ctx.arc(-9,-3,11,Math.PI,0);ctx.quadraticCurveTo(5,0,3,5);ctx.quadraticCurveTo(1,9,-4,8);ctx.quadraticCurveTo(-9,12,-14,8);ctx.quadraticCurveTo(-19,10,-22,5);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.lineWidth=4;line([12,-7],[12,7]);line([5,0],[19,0]);
 }
 else if(kind==='clash'){line([-21,0],[-5,0],[-11,-6]);line([-5,0],[-11,6]);line([21,0],[5,0],[11,-6]);line([5,0],[11,6]);line([0,-15],[0,-9]);line([0,9],[0,15]);}
 else if(kind==='capped'){ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(16,-11);ctx.lineTo(13,7);ctx.quadraticCurveTo(0,19,-13,7);ctx.lineTo(-16,-11);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,-1,6,0,Math.PI*2);ctx.fill();line([0,-7],[4,-11]);}
 else if(kind==='empty'){ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.stroke();line([-9,9],[9,-9]);}
 else if(kind==='removed'||kind==='log'){ctx.beginPath();ctx.arc(-7,-8,9,Math.PI,0);ctx.lineTo(2,-4);ctx.lineTo(-16,-4);ctx.closePath();ctx.fill();line([7,-8],[16,1],[16,12]);line([10,6],[16,12],[22,6]);if(kind==='log')line([-19,16],[-1,16]);}
 else if(kind==='ruined'){ctx.beginPath();ctx.moveTo(-13,7);ctx.quadraticCurveTo(-20,-4,-8,-6);ctx.quadraticCurveTo(-5,-19,4,-9);ctx.quadraticCurveTo(20,-9,17,3);ctx.quadraticCurveTo(21,14,8,12);ctx.quadraticCurveTo(-2,21,-9,12);ctx.closePath();ctx.fill();ctx.fillStyle=cueStyles[kind].color;ctx.beginPath();ctx.arc(0,3,3,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
// Map every spawned cone to its unique variant row, not its arrival index.
export function orderSequence(specs){
 const keys=[],sequence=[];
 for(const spec of specs){const key=JSON.stringify(spec);let i=keys.indexOf(key);if(i<0){i=keys.length;keys.push(key);}sequence.push(String.fromCharCode(65+i));}
 return sequence;
}
