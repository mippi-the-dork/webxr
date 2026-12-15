// Guidance is derived from real legal actions and simulated outcomes. Never changes combat rules.
import {unit,targets,previewAction,copy,act} from './hex-combat.mjs';
export const TRAINING_KEY='tectonic-tactics.hex.training.v1';
export const LESSON_TOPICS={
 'lesson-strike':{name:'Move and strike',skill:'Positioning & action points',icon:'battle'},
 'lesson-shove':{name:'Use the drop',skill:'Displacement & fall damage',icon:'terrain'},
 'lesson-height':{name:'Open a firing lane',skill:'Elevation & squad cooperation',icon:'target'},
 'lesson-reserve':{skill:'Reserve action points',icon:'continue'},'lesson-facing':{skill:'Directional armor',icon:'shield'},'lesson-guard':{skill:'Protecting allies',icon:'heal'},'lesson-earthworks':{skill:'Terrain objectives',icon:'terrain'},'lesson-extract':{skill:'Alternative victory conditions',icon:'escort'},'lesson-lunge':{skill:'Job Stone abilities',icon:'stone'},'lesson-combined':{skill:'Cross-character combos',icon:'training'},'lesson-melee-access':{skill:'Terrain-assisted melee',icon:'terrain'},'lesson-shove-shot':{skill:'Displacement follow-up',icon:'target'}
};
function lethalTargets(s,id,action){return targets(s,id,action).filter(i=>{const p=previewAction(s,id,action,i);return p.ok&&p.damageDetails.some(d=>{const enemy=unit(s,d.id);return enemy?.team==='enemy'&&d.amount>=enemy.hp;});});}
export function trainingHint(s,id,selected,mode){
 if(s.outcome)return {text:s.outcome==='victory'?'Lesson complete. Continue to the next exercise.':'Try again. You can restart the lesson at any time.',focus:null,tiles:[]};
 if(s.phase!=='player')return {text:'Watch the enemy take its turn.',focus:null,tiles:[]};
 let hero='v',action='move',text='Move beside the enemy. Keep 1 AP for Strike.',preferred=[];
 if(id==='lesson-strike'){
  const strike=lethalTargets(s,'v','strike');if(strike.length){action='strike';text='Strike the exposed enemy. A side or rear attack bypasses frontal armor.';preferred=strike;}
  else if(unit(s,'v')?.ap>=2){preferred=targets(s,'v','move').filter(i=>{const next=copy(s);return act(next,'v','move',i).ok&&lethalTargets(next,'v','strike').length;});}
 }else if(id==='lesson-shove'){action='shove';text='Shove the shielded enemy into the lower tile. The fall deals damage.';preferred=lethalTargets(s,'v','shove');}
 else if(id==='lesson-height'){const ranger=unit(s,'r'),shots=ranger?.hp?targets(s,'r','shoot'):[];if(shots.length&&ranger.ap>0){hero='r';action='shoot';text='Shoot from the raised position. Spend the remaining AP on another shot if needed.';preferred=shots;}else{hero='g';action='raise';text='Raise the Ranger’s tile to open a clear firing lane.';if(ranger?.hp&&targets(s,'g','raise').includes(ranger.pos))preferred=[ranger.pos];}}
 if(id==='lesson-reserve'){hero='r';if(s.round===1)return {text:'End your turn with unused AP. One unused point carries into your next turn, giving you 3 AP.',focus:'end',tiles:[]};action='shoot';text='Spend your saved AP where it helps. Reposition if the shot is blocked.';if(!targets(s,hero,action).length){action='reposition';text='Reposition to open a firing lane.';}}
 else if(id==='lesson-facing'){action='strike';text='Attack from the rear to bypass the frontal shield.';preferred=lethalTargets(s,hero,action);if(!preferred.length){action='move';text='Move around the shield to expose the enemy’s rear.';}}
 else if(id==='lesson-guard'){if(s.round===1&&!s.guard&&unit(s,'v')?.ap>0){action='guard';text='Guard the wounded Ranger to reduce the next direct hit.';preferred=[unit(s,'r').pos].filter(p=>targets(s,hero,action).includes(p));}else if(s.round===1)return {text:'End your turn to observe the protection.',focus:'end',tiles:[]};else{hero='r';action='shoot';text='Finish the attacker with the Ranger.';}}
 else if(id==='lesson-earthworks'){hero='g';action='raise';text='Raise the marked earthworks to +1. You do not need to defeat the enemy.';preferred=s.objective.zone.filter(p=>s.tiles[p].h<1&&targets(s,hero,action).includes(p));}
 else if(id==='lesson-extract'){hero='g';action='move';text='Move onto the marked exit to win without defeating the enemy.';preferred=s.objective.zone.filter(p=>targets(s,hero,action).includes(p));}
 else if(id==='lesson-lunge'){action='lunge';text='Use Lunge to attack from two hexes away.';preferred=lethalTargets(s,hero,action);}
 else if(id==='lesson-combined'){if(lethalTargets(s,'v','strike').length){action='strike';text='Strike the exposed rear.';}else{hero='r';action='flare';text='Use Flare to turn the enemy toward the Ranger and expose its rear to the Vanguard.';}}
 else if(id==='lesson-melee-access'){const v=unit(s,'v');const hits=lethalTargets(s,'v','strike');if(hits.length){action='strike';text='Strike the enemy from the raised position.';preferred=hits;}else{hero='g';action='raise';text='Raise the Vanguard’s tile by one level to bring the enemy within melee reach.';preferred=[v.pos].filter(p=>targets(s,hero,action).includes(p));}}
 else if(id==='lesson-shove-shot'){const shots=lethalTargets(s,'r','shoot');if(shots.length){hero='r';action='shoot';text='Shoot the displaced enemy. The exposed target takes an extra point of damage.';preferred=shots;}else{action='shove';text='Shove the enemy to expose it to the Ranger’s follow-up shot.';preferred=targets(s,'v','shove').filter(p=>{const next=copy(s);return act(next,'v','shove',p).ok&&lethalTargets(next,'r','shoot').length;});}}
 if(!unit(s,hero)?.hp||!targets(s,hero,action).length){return {text:'Choose another legal action, or end your turn to recover AP.',focus:mode?null:'end',tiles:[]};}
 if(selected!==hero)return {text:'Select the '+({v:'Vanguard',r:'Ranger',g:'Geomancer'})[hero]+'. '+text,focus:'hero',hero,action,tiles:[]};
 if(mode!==action)return {text,focus:'ability',hero,action,tiles:[]};
 return {text:'Choose a highlighted hex. '+text,focus:'tile',hero,action,tiles:preferred.length?preferred:targets(s,hero,action)};
}
