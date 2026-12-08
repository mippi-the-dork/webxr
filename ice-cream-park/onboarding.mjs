// Presentation-only lessons. These examples never mutate the live park.
import {PATH_IDENTITIES} from './path-visuals.mjs?v=20261208-visual1';
import {need,coneSpec} from './sim.mjs?v=20261208-25';
import {orderEntryBeatMarkup} from './modifier-guide.mjs?v=20261208-entry4';

export function placementCancellation(occupied,selected,inspect,id){
 return !!occupied&&(!!selected||(inspect>=0));
}
export function audioChannel(type){return type==='tick'||type==='tickEnd'?'metronome':'sfx';}
export const METRONOME_SOLO_GAIN=2.5;
export function beatExample(beat){
 const tile=beat-1;
 return {beat,tile,covered:tile===0||tile===1||tile===2,trigger:beat===1,adds:beat===1};
}
const card=(title,body)=>'<section class="lesson-card"><h3>'+title+'</h3>'+body+'</section>';
const note=text=>'<p>'+text+'</p>';
export function orderLesson(w,stackText,routeChoice=0){
 const specs=Array.from({length:w.count},(_,i)=>({...coneSpec(w,i,routeChoice),selectable:w.inputs?.[i%w.inputs.length]?.route==='choice'})),unique=[],sequence=specs.map(s=>{const key=JSON.stringify(s);let i=unique.findIndex(x=>JSON.stringify(x)===key);if(i<0){unique.push(s);i=unique.length-1;}return i+1;});
 const selectable=specs.some(s=>s.selectable),showRoute=selectable||specs.some(s=>s.route===1),showPace=specs.some(s=>s.pace!==1);
 const rows=unique.map((s,i)=>'<div class="lesson-cone-type">'+('<div class="lesson-spec">'+[showRoute?(s.selectable?'Path choice: ':'Path ')+(s.route?'B':'A'):null,showPace?(s.pace===.5?'½×':s.pace+'×')+' speed':null,orderEntryBeatMarkup(s.phase,s.route,'Entry beat')].filter(Boolean).join(' · ')+'</div>')+'<div class="lesson-flow">'+(unique.length>1?'<b class="lesson-type">'+(i+1)+'</b>':'')+'<div><small>IN · Arrives with</small><div>'+stackText(s.stack)+'</div></div><span aria-hidden="true">→</span><div><small>OUT · Must match</small><div>'+stackText(s.recipe)+'</div></div></div></div>').join('');
 return card('Read your order ticket', rows+
  (unique.length>1?'<div class="lesson-sequence"><small>Entrance sequence</small>'+sequence.map(i=>'<b>'+i+'</b>').join('')+'</div>':'')+
  '<div class="lesson-quota"><strong>NEED '+need(w)+' / '+w.count+'</strong> <span aria-label="Example passing result">'+Array.from({length:w.count},(_,i)=>{const ok=i>=w.count-need(w);return '<i class="'+(ok?'required':'rejected')+'" aria-label="'+(ok?'Accepted':'Rejected')+'">'+(ok?'✓':'×')+'</i>';}).join('')+'</span></div>'+
  note('Example: '+(need(w)<w.count?'even if an early cone is rejected, any '+need(w)+' accepted cones pass the order.':'Every cone must be accepted.')+' Build the requested stack from bottom to top (left to right on the ticket). Boxes fill as cones leave. Mastery medals are optional.'));

}
export function timingLesson(beat=1){
 const e=beatExample(beat);
 return card('Try the four-beat rhythm','<div class="lesson-beats" role="group" aria-label="Step through the four beats">'+[1,2,3,4].map(b=>'<button type="button" data-lesson-beat="'+b+'" aria-pressed="'+(beat===b)+'">'+b+'</button>').join('')+'</div>'+
 '<div class="lesson-track" aria-label="Cone on tile '+(e.tile+1)+'">'+[0,1,2,3].map(i=>'<span class="'+(i<3?'covered ':'')+(i===e.tile?'here':'')+'">'+(i===e.tile?'<span class="lesson-cone" aria-hidden="true"><i></i><b></b></span>':'')+'<small>'+(i+1)+'</small></span>').join('')+'</div>'+
 '<div class="lesson-stand"><span>▣ Mango stand</span><strong>'+ (e.trigger?'TRIGGER!':'Waiting…')+'</strong></div>'+
 note(e.adds?'Beat 1: the cone is in reach. Mango adds a scoop!':e.covered?'Beat '+beat+': the cone is in reach, but Mango only triggers on beat 1.':'Beat 4: the cone is outside the highlighted pattern.')+
 note('Tap 1–4 above to step through an example. Every four beats repeat. Each stand triggers only on its assigned beat.'));
}
export function patternLesson(patternDiagram,upgrades=false){
 return card('What is a pattern?', '<div class="lesson-patterns"><div>'+patternDiagram('area','mango')+'<small>Surround</small></div>'+(upgrades?'<div>'+patternDiagram('north','mango')+'<small>North reach</small></div>':'')+'</div>'+note('The dot is the Ice Cream Stand. Colored tiles show its coverage. Only cones on covered path tiles when the stand triggers are affected.'+(upgrades?' Hold a player-placed stand or flavor button to choose another pattern for $2 extra.':'')));
}
export function speedLesson(paces=[.5,1,2]){
 return card('Cone speed ≠ game speed','<div class="lesson-speeds">'+[[.5,'½×'],[1,'1×'],[2,'2×']].filter(([pace])=>paces.includes(pace)).map(([pace,label])=>'<div><strong>'+label+'</strong><div class="lesson-speed-track">'+[0,1,2].map(i=>'<i class="'+(i===pace?'destination':'')+'"></i>').join('')+'<span style="left:'+(pace/2*100)+'%">●</span></div><small>'+ (pace===.5?'½ tile':pace+' tile'+(pace===2?'s':''))+'</small></div>').join('')+'</div>'+note('Each tick mark is one tile center. All '+(paces.length===3?'three':'illustrated')+' cones start at the left mark; dots show where they are after one beat. '+(paces.includes(.5)?'Slow cones may stay in reach for two triggers. ':'')+(paces.includes(2)?'Fast cones skip tile centers. ':'')+'The stopwatch by Start Order speeds up the whole game without changing this timing.'));
}
export function modifierVisual(key,stackText,w=null){
 if(key==='slow'||key==='fast')return speedLesson(key==='slow'?[.5,1]:[1,2]);
 if(key==='loaded')return card('Only change what you need','<div class="lesson-flow"><div><small>IN</small>'+stackText(['mango'])+'</div><span>→</span><div><small>OUT</small>'+stackText(['mango','apple'])+'</div></div>'+note('Example: Mango is already there. Add Apple, not another Mango.'));
 if(key==='mixed')return card('Read the cone sequence','<div class="lesson-sequence"><b>1</b><b>2</b><b>1</b><b>2</b></div>'+note('Example: cone type 1 enters, then type 2, then 1 again. Each type has its own ticket. Faster cones may finish first.'));
 if(key==='shifted'){
  const phases=w?[...new Set(Array.from({length:w.count},(_,i)=>coneSpec(w,i).phase))].filter(p=>p!==1):[3];
  return card('Entry beat changes timing','<div class="lesson-sequence">'+[1,2,3,4].map(p=>'<b'+(phases.includes(p)?' class="entry"':'')+'>'+p+(phases.includes(p)?' · IN':'')+'</b>').join('')+'</div>'+note('Some cones enter on '+(phases.length===1?'beat '+phases[0]:'beats '+phases.join(' and '))+', not beat 1. The path colors are a reference for normal-speed cones entering on beat 1.'));
 }
 if(key==='lane')return card('Follow the correct path','<div class="lesson-lanes">'+PATH_IDENTITIES.map((p,i)=>'<div><b>'+p.letter+'</b><span aria-label="'+(i?'Blue entrance to orange exit':'Green entrance to pink exit')+'"><i class="lesson-gate-dot" style="--gate-dot:'+p.entrance+'"></i> IN → OUT <i class="lesson-gate-dot" style="--gate-dot:'+p.exit+'"></i></span></div>').join('')+'</div>'+note('Check the path on each recipe. If the order lets you choose, select A or B before starting.'));
 return '';
}
export function mechanicLesson(index,stackText,patternDiagram){
 switch(index){
 case 1:return card('Cherry protection','<div class="lesson-flow"><div>'+stackText(['mango','cherry'])+'</div><span>+ '+stackText(['apple'])+' →</span><div>'+stackText(['mango','cherry'])+'</div></div>'+note('A Cherry blocks new scoops. It needs at least one scoop underneath it.'));
 case 2:case 3:return card('Same beat, same cone? Clash!','<div class="lesson-flow"><div>'+stackText(index===2?['mango']:['apple'])+'</div><span>+ </span><div>'+stackText(index===2?['blackberry']:['strawberry'])+'</div><span>→ ✕</span></div>'+note('If two stands target the same cone on the same beat, neither acts.'));
 case 4:return card('Unscoop the top','<div class="lesson-flow"><div>'+stackText(['mango','apple'])+'</div><span>→</span><div>'+stackText(['mango'])+'</div></div>'+note('The Unscooper removes one top layer on beat 4, including a Cherry.'));
 case 5:return card('Fixed stands','<div class="lesson-sequence"><b>▣ Fixed</b><b>🔒</b></div>'+note('A fixed stand triggers normally, but stays on its stone base. Work around it.'));
 case 6:return patternLesson(patternDiagram,true);
 case 7:return card('Log first, stand second','<div class="lesson-flow"><div>'+stackText(['mango','blueberry'])+'</div><span>🪵 →</span><div>'+stackText(['mango'])+'</div></div>'+note('Crossing a log removes the top scoop. Replace it after the log; hazards trigger before stands.'));
 case 8:return card('Watch for bird splatters','<div class="lesson-flow"><div>'+stackText(['mango'])+'</div><span>🐦 →</span><div>'+stackText(['dirty:mango'])+'</div></div>'+note('A bird spoils the top scoop if it hits a cone on a marked tile. Remove the spoiled layer; empty cones are safe.'));
 case 9:return modifierVisual('lane',stackText);
 default:return '';
 }
}
