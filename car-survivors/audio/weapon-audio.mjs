import {destructionTier} from '../audio-events.mjs';
import {allWeapons} from '../weapon-data.mjs';
import {evolutionLayerByBehavior} from './event-registry.mjs';
const defs=new Map(allWeapons.map(w=>[w.id,w]));
const tuning={gun:[.72,1,.12],rear:[.65,.88,.14],broadside:[.75,.83,.16],ricochet:[.62,1,.22],scatter:[.95,.90,.20],rocket:[.94,.94,.24],seeker:[.74,1,.24],drone:[.30,.9,.32],saw:[.63,.85,.28],cleaver:[.56,.70,.32],fuel:[.43,.85,1.2],harpoon:[.75,.84,.32],pulse:[.65,.94,.26],repulsor:[.84,.75,.32],charge:[.82,.8,.32],revenge:[.78,.85,.28],tesla:[.62,.9,.25],chain:[.52,.9,.30],mark:[.40,.9,.35],radial:[.60,1,.24],cryo:[.42,.86,.38],rail:[.86,.88,.3],mortar:[.85,.9,.35],oil:[.38,.8,.4],distance:[.70,.8,.30],sentry:[.48,.86,.35],'boost-arc':[.55,.85,.32]};
export function weaponCue(kind,meta){
 if(kind==='wreck'||kind==='explosion'){const tier=destructionTier(kind,meta);return {key:'combat.'+kind+(tier===1?'.small':tier===3?'.large':''),gain:tier===1?.8:tier===3?1.1:1,rate:tier===1?1.12:tier===3?.88:1,interval:tier===3?.25:.15}}
 if(kind==='ram'||kind==='ram-blocked'){const severity=Math.max(0,Math.min(1,meta?.severity??.7));return {key:meta?.road?'combat.collision.road':kind,gain:.55+severity*.5,rate:1.15-severity*.25,interval:.18}}
 if(kind==='projectile-impact')return {key:'combat.projectile.'+(meta?.impact==='heavy'?'heavy':'light'),gain:1,rate:1,interval:.13,optional:true};
 const def=defs.get(meta?.weapon),t=tuning[kind]||[.85,1,.13],advanced=!!def?.advanced;
 if(!def)return {key:kind,gain:tuning[kind]?.[0]??1,rate:tuning[kind]?.[1]??1,interval:tuning[kind]?.[2]??.18};
 const count=Math.max(1,Math.min(12,Number(meta.count)||1));
 const identity={ 'dead-rail':.72,'gun-nest':.80,'demolition':.78,'furnace':.84,'buckshot-storm':1.08,'bulletstorm':1.02,'inferno':.76,'reactor':1.12,'minefield':.82,'shock-front':.74,'chain-storm':1.06,'rear-reaper':.86,'nitro-wrath':.68,'chain-gang':.75,'black-ice':1.07,'iron-curtain':.79,hellhound:1.12,'asphalt-reaper':.75,overcharge:.79,payback:.82,'mass-extinction':.76,singularity:.7,sunburst:1.07 }[meta.mechanic||def.id]??1;
 return {key:kind,gain:Math.min(1.25,t[0]*(advanced?1.04:1)*Math.sqrt(1+(count-1)*.025)),rate:t[1]*(advanced?.91:1)*identity,interval:t[2],layer:advanced?'evo_layer_'+(evolutionLayerByBehavior[kind]||'kinetic'):null,signature:def.components?'evo_'+def.id.replaceAll('-','_')+'_signature':null,weapon:def.id};
}
export function equippedAudio(s){const kinds=new Set(),assets=new Set();for(const w of s.weapons||[]){const d=defs.get(w.id);if(!d)continue;for(const part of d.components||[d.id]){const p=defs.get(part);if(!p)continue;kinds.add(p.behavior);if(p.id==='gun')kinds.add('gun-reload');if(p.id==='bulletstorm')kinds.add('gun-split');if(d.advanced)assets.add('evo_layer_'+(evolutionLayerByBehavior[p.behavior]||'kinetic'))}if(d.components)assets.add('evo_'+d.id.replaceAll('-','_')+'_signature')}return {kinds:[...kinds],assets:[...assets]}}
