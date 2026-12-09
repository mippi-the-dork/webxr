// Presentation-only lessons. These examples never mutate the live park.
import {PATH_IDENTITIES} from './path-visuals.mjs?v=20261208-visual1';
import {need,coneSpec} from './sim.mjs?v=20261208-25';
import {orderEntryBeatMarkup,orderConeMarkup,orderSpeedMarkup,orderTeachingFacts} from './modifier-guide.mjs?v=20261209-practice2';

export function placementCancellation(occupied,selected,inspect,id){
 return !!occupied&&(!!selected||inspect===id);
}
export function audioChannel(type){return type==='tick'||type==='tickEnd'?'metronome':'sfx';}
export const METRONOME_SOLO_GAIN=2.5;
export function beatExample(beat){
 const tile=beat-1;
 return {beat,tile,covered:tile===0||tile===1||tile===2,trigger:beat===1,adds:beat===1,stack:['mango']};
}
const card=(title,body)=>'<section class="lesson-card"><h3>'+title+'</h3>'+body+'</section>';
const note=text=>'<p>'+text+'</p>';
export function orderLesson(w,stackText,routeChoice=0){
 const specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i,routeChoice)),unique=[],choices=[];
 const sequence=specs.map((s,index)=>{const key=JSON.stringify(s);let i=unique.findIndex(x=>JSON.stringify(x)===key);if(i<0){unique.push(s);i=unique.length-1;}if(w.inputs?.[index%w.inputs.length]?.route==='choice')choices[i]=true;return i+1;});
 const showRoute=choices.some(Boolean)||specs.some(s=>s.route===1);
 const rows=unique.map((s,i)=>'<div class="lesson-cone-type">'+('<div class="lesson-spec">'+[showRoute?(choices[i]?'Path choice: ':'Path ')+(s.route?'B':'A'):null,orderSpeedMarkup(s.pace),orderEntryBeatMarkup(s.phase,s.route,'Entry beat')].filter(Boolean).join(' · ')+'</div>')+'<div class="lesson-flow">'+(unique.length>1?'<b class="lesson-type">'+(i+1)+'</b>':'')+'<div><small>IN · Arrives with</small><div class="lesson-input">'+orderConeMarkup(s.stack)+stackText(s.stack)+'</div></div><span aria-hidden="true">→</span><div><small>OUT · Must match</small><div>'+stackText(s.recipe)+'</div></div></div></div>').join('');
 return card('Read your order ticket', rows+
  (unique.length>1?'<div class="lesson-sequence"><small>CONE ORDER</small>'+sequence.map(i=>'<b>'+i+'</b>').join('')+'</div>':'')+
  '<div class="lesson-quota"><strong>NEED '+need(w)+' / '+w.count+'</strong> <small>Example pass:</small> <span aria-label="Example passing result">'+Array.from({length:w.count},(_,i)=>{const ok=i>=w.count-need(w);return '<i class="'+(ok?'required':'rejected')+'" aria-label="'+(ok?'Accepted':'Rejected')+'">'+(ok?'✓':'×')+'</i>';}).join('')+'</span></div>'+
  note('IN is what arrives. A bare cone starts empty. OUT is the recipe you must match, read left to right (bottom scoop to top). The stopwatch is cone movement per beat; the colored arrow shows its entry beat and entrance.')+
  note((unique.length>1?'CONE ORDER uses the numbered types in entrance order. Faster cones may exit first. ':'')+'NEED '+need(w)+' / '+w.count+': '+(need(w)<w.count?'any '+need(w)+' accepted cones pass the order, even if another is rejected.':'every cone must be accepted.')+' Boxes fill as cones exit. Mastery is optional.'));

}
export function timingLesson(beat=1){
 const e=beatExample(beat);
 return card('Try the four-beat rhythm','<div class="lesson-beats" role="group" aria-label="Step through the four beats">'+[1,2,3,4].map(b=>'<button type="button" data-lesson-beat="'+b+'" aria-pressed="'+(beat===b)+'">'+b+'</button>').join('')+'</div>'+
 '<div class="lesson-track" aria-label="Cone on tile '+(e.tile+1)+'">'+[0,1,2,3].map(i=>'<span class="'+(i<3?'covered ':'')+(i===e.tile?'here':'')+'">'+(i===e.tile?'<span class="lesson-cone" role="img" aria-label="Cone with Mango scoop"><i></i><b></b></span>':'')+'<small>'+(i+1)+'</small></span>').join('')+'</div>'+
 '<div class="lesson-stand"><span>▣ Mango stand</span><strong>'+ (e.trigger?'TRIGGER!':'Waiting…')+'</strong></div>'+
 note(e.adds?'Beat 1: the cone is in reach. Mango adds a scoop!':e.covered?'Beat '+beat+': the cone is in reach, but Mango only triggers on beat 1. The Mango scoop stays on the cone.':'Beat 4: the cone leaves the highlighted pattern, still carrying Mango.')+
 note('Tap 1–4 to follow one cone. The four beats repeat. Each Ice Cream Stand triggers only on its assigned beat. All cones land from their hop on a beat, including the transparent cones waiting at IN. Waiting cones cannot receive scoops yet.'));
}
export function patternLesson(patternDiagram,upgrades=false){
 return card('What is a pattern?', '<div class="lesson-patterns"><div>'+patternDiagram('area','mango')+'<small>Surround</small></div>'+(upgrades?'<div>'+patternDiagram('north','mango')+'<small>North reach</small></div>':'')+'</div>'+note('The dot is the Ice Cream Stand. Colored tiles show its coverage. Only cones on colored path tiles when the stand triggers can be affected. The pattern shows reach, not future cone positions.'+(upgrades?' Hold a player-placed stand or flavor button to choose another pattern for $2 extra. N, E, S and W on the map match the pattern directions, even when the camera rotates.':'')));
}
export function speedLesson(paces=[.5,1,2]){
 return card('Cone speed ≠ game speed','<div class="lesson-speeds">'+[[.5,'½×'],[1,'1×'],[2,'2×']].filter(([pace])=>paces.includes(pace)).map(([pace,label])=>'<div><strong>'+label+'</strong><div class="lesson-speed-track">'+[0,1,2].map(i=>'<i class="'+(i===pace?'destination':'')+'"></i>').join('')+'<span style="left:'+(pace/2*100)+'%">●</span></div><small>'+ (pace===.5?'½ tile':pace+' tile'+(pace===2?'s':''))+'</small></div>').join('')+'</div>'+note('Each tick mark is one tile center. All '+(paces.length===3?'three':'illustrated')+' cones start at the left mark; dots show where they are after one beat. '+(paces.includes(.5)?'Slow cones may stay in reach for two triggers. ':'')+(paces.includes(2)?'Fast cones skip tile centers at trigger time. ':'')+'All cones hop once per beat; speed changes the distance they travel between landings. The playback stopwatch by the camera changes the game clock, not where scoops are added.'));
}
export function modifierVisual(key,stackText,w=null){
 if(key==='slow'||key==='fast')return speedLesson(key==='slow'?[.5,1]:[1,2]);
 if(key==='loaded')return card('Only change what you need','<div class="lesson-flow"><div><small>IN</small><div class="lesson-input">'+orderConeMarkup(['mango'])+stackText(['mango'])+'</div>'+'</div><span>→</span><div><small>OUT</small>'+stackText(['mango','apple'])+'</div></div>'+note('Example: Mango is already there. Add Apple, not another Mango.'));
 if(key==='mixed')return card('Read the cone sequence','<div class="lesson-sequence"><b>1</b><b>2</b><b>1</b><b>2</b></div>'+note('Example: cone type 1 enters, then type 2, then 1 again. Each number matches a recipe on the ticket. Faster cones may exit first.'));
 if(key==='shifted'){
  const phases=w?[...new Set(Array.from({length:w.count},(_,i)=>coneSpec(w,i).phase))]:[3];
  return card('Entry beat changes timing','<div class="lesson-sequence">'+[1,2,3,4].map(p=>'<b'+(phases.includes(p)?' class="entry"':'')+'>'+p+(phases.includes(p)?' · IN':'')+'</b>').join('')+'</div>'+note('Cones in this example enter on '+(phases.length===1?'beat '+phases[0]:'beats '+phases.join(', '))+'. Compare the Beat label and entrance arrow on the ticket. Path colors are a reference for 1× cones entering on Beat 1.'));
 }
 if(key==='lane')return card('Follow the correct path','<div class="lesson-lanes">'+PATH_IDENTITIES.map((p,i)=>'<div><b>'+p.letter+'</b><span aria-label="'+(i?'Blue entrance to orange exit':'Green entrance to pink exit')+'"><i class="lesson-gate-dot" style="--gate-dot:'+p.entrance+'"></i> IN → OUT <i class="lesson-gate-dot" style="--gate-dot:'+p.exit+'"></i></span></div>').join('')+'</div>'+note('The entry arrow matches the IN color. Check each recipe’s path; choose A or B before starting only when the buttons are available.'));
 return '';
}
export function mechanicLesson(index,stackText,patternDiagram){
 switch(index){
 case 1:return card('Cherry protection','<div class="lesson-flow"><div>'+stackText(['mango','cherry'])+'</div><span>+ '+stackText(['apple'])+' →</span><div>'+stackText(['mango','cherry'])+'</div></div><div class="lesson-flow"><div>'+stackText([])+'</div><span>+ '+stackText(['cherry'])+' →</span><div>'+stackText([])+'</div></div>'+note('Nothing can be placed on top of a Cherry. It cannot be added to an empty cone. Hazards and the Unscooper can still affect it.'));
 case 2:case 3:return card('Same beat, same cone? Clash!','<div class="lesson-flow"><div>'+stackText(index===2?['mango']:['apple'])+'</div><span>+ </span><div>'+stackText(index===2?['blackberry']:['strawberry'])+'</div><span>→ ✕</span></div>'+note('If two or more stands target the same cone on the same beat, none acts, even if one would do nothing.'));
 case 4:return card('Unscoop the top','<div class="lesson-flow"><div>'+stackText(['mango','apple'])+'</div><span>→</span><div>'+stackText(['mango'])+'</div></div>'+note('The Unscooper removes one top layer on beat 4, including a Cherry.'));
 case 5:return card('Fixed stands','<div class="lesson-sequence"><b>▣ Fixed</b><b>🔒</b></div>'+note('A fixed stand triggers normally, but stays on its stone base. Work around it.'));
 case 6:return patternLesson(patternDiagram,true);
 case 7:return card('Hazards first, stands second','<div class="lesson-flow"><div>'+stackText(['apple'])+'</div><span>🪵 →</span><div>'+stackText([])+'</div><span>+ '+stackText(['mango'])+' →</span><div>'+stackText(['mango'])+'</div></div>'+note('On the same beat, the log removes Apple before Mango is added. A log removes the top scoop once per cone, even a Cherry. Empty cones are unaffected.'));
 case 8:return card('Watch for bird splatters','<div class="lesson-flow"><div>'+stackText(['mango'])+'</div><span>🐦 →</span><div>'+stackText(['dirty:mango'])+'</div></div><div class="lesson-flow"><div>'+stackText([])+'</div><span>🐦 →</span><div>'+stackText([])+'</div></div>'+note('The bird flies from OUT toward IN. It spoils the top scoop on a splatter-marked tile when it reaches it on a beat. Remove the spoiled layer. Empty cones cannot be spoiled. If a bird and stand act on the same beat, the bird acts first.'));
 case 9:return modifierVisual('lane',stackText);
 default:return '';
 }
}

// Special parks do not inherit unrelated campaign level lessons. Include only
// rules relevant to the actual ticket, available stands and authored board.
export function parkMechanicLessons(w,board,{cherry=false,unscoop=false,upgrades=false,reference=false}={}){
 const facts=orderTeachingFacts(w),fixtures=(board.fixtures||[]).map(f=>f.type);
 return [facts.cherry||reference&&cherry||fixtures.includes('cherry')?1:null,unscoop&&(reference||facts.removal||board.birds?.length||board.logs?.length||board.fixtures?.length)||fixtures.includes('reclaim')?4:null,
  board.fixtures?.length?5:null,upgrades?6:null,board.logs?.length?7:null,board.birds?.length?8:null].filter(i=>i!==null);
}
