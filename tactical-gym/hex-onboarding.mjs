// Guidance is derived from real legal actions and simulated outcomes. Never changes combat rules.
import {unit,targets,previewAction,copy,act} from './hex-combat.mjs';
export const TRAINING_KEY='tectonic-tactics.hex.training.v1';
export const LESSON_TOPICS={
 'lesson-strike':{name:'Move and strike',skill:'Positioning & action points',icon:'battle'},
 'lesson-shove':{name:'Use the drop',skill:'Displacement & fall damage',icon:'terrain'},
 'lesson-height':{name:'Open a firing lane',skill:'Elevation & squad cooperation',icon:'target'}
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
 if(!unit(s,hero)?.hp||!targets(s,hero,action).length){return {text:'Choose another legal action, or end your turn to recover AP.',focus:mode?null:'end',tiles:[]};}
 if(selected!==hero)return {text:'Select the '+({v:'Vanguard',r:'Ranger',g:'Geomancer'})[hero]+'. '+text,focus:'hero',hero,action,tiles:[]};
 if(mode!==action)return {text,focus:'ability',hero,action,tiles:[]};
 return {text:'Choose a highlighted hex. '+text,focus:'tile',hero,action,tiles:preferred.length?preferred:targets(s,hero,action)};
}
