import {destructionTier} from '../audio-events.mjs';
import {allWeapons} from '../weapon-data.mjs';
import {evolutionLayerByBehavior} from './event-registry.mjs';
const defs=new Map(allWeapons.map(w=>[w.id,w]));
const tuning={gun:[.82,1.06,.09],rear:[.74,.87,.11],broadside:[.88,.77,.13],ricochet:[.90,1.18,.14],scatter:[1.05,.9,.13],rocket:[1,.94,.18],seeker:[.85,1.17,.16],drone:[.42,1.25,.15],saw:[.85,.99,.14],cleaver:[.58,.70,.30],fuel:[.48,.85,1.2],harpoon:[.95,.84,.18],pulse:[.85,.94,.14],repulsor:[1,.75,.20],charge:[1,.8,.22],revenge:[.95,.85,.18],tesla:[.9,1,.14],chain:[.76,1.24,.16],mark:[.5,1.24,.2],radial:[.7,1.1,.13]};
export function weaponCue(kind,meta){
 if(kind==='wreck'||kind==='explosion'){const tier=destructionTier(kind,meta);return {key:'combat.'+kind+(tier===1?'.small':tier===3?'.large':''),gain:tier===1?.8:tier===3?1.1:1,rate:tier===1?1.12:tier===3?.88:1,interval:tier===3?.25:.15}}
 if(kind==='ram'||kind==='ram-blocked'){const severity=Math.max(0,Math.min(1,meta?.severity??.7));return {key:meta?.road?'combat.collision.road':kind,gain:.55+severity*.5,rate:1.15-severity*.25,interval:.18}}
 if(kind==='projectile-impact')return {key:'combat.projectile.'+(meta?.impact==='heavy'?'heavy':'light'),gain:1,rate:1,interval:.13,optional:true};
 const def=defs.get(meta?.weapon),t=tuning[kind]||[.85,1,.13],advanced=!!def?.advanced;
 if(!def)return {key:kind,gain:1,rate:1};
 const count=Math.max(1,Math.min(12,Number(meta.count)||1));
 return {key:kind,gain:Math.min(1.25,t[0]*(advanced?1.1:1)*Math.sqrt(1+(count-1)*.055)),rate:t[1]*(advanced?.91:1),interval:t[2],layer:advanced?'evo_layer_'+(evolutionLayerByBehavior[kind]||'kinetic'):null,signature:def.components?'evo_'+def.id.replaceAll('-','_')+'_signature':null,weapon:def.id};
}
export function equippedAudio(s){const kinds=new Set(),assets=new Set();for(const w of s.weapons||[]){const d=defs.get(w.id);if(!d)continue;for(const part of d.components||[d.id]){const p=defs.get(part);if(!p)continue;kinds.add(p.behavior);if(d.advanced)assets.add('evo_layer_'+(evolutionLayerByBehavior[p.behavior]||'kinetic'))}if(d.components)assets.add('evo_'+d.id.replaceAll('-','_')+'_signature')}return {kinds:[...kinds],assets:[...assets]}}
