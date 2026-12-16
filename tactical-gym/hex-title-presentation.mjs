import {expeditionLength} from './hex-expedition.mjs';
import {ENCOUNTERS} from './hex-encounters.mjs';
import {CLASSES} from './hex-combat.mjs';
export const EXPEDITION_LENGTHS=[
 {length:12,name:'Classic',subtitle:'A focused journey',description:'Three acts with a focused campaign structure and recovery camps between battles when needed.'},
 {length:24,name:'Extended',subtitle:'A longer adventure',description:'Six acts with field camps and optional battlefield conditions.'},
 {length:36,name:'Grand',subtitle:'The full expedition',description:'Nine acts with alternate bosses and the expanded route catalog.'}
];
export function expeditionTitlePreview(r){
 if(!r||!['battle','reward','route'].includes(r.status))return null;
 const length=expeditionLength(r),phase=r.status==='battle'?'Battle in progress':r.status==='reward'?'Reward awaits':'Choose your next step';
 return {length,battle:r.stage+1,act:Math.floor(r.stage/4)+1,acts:Math.ceil(length/4),completed:r.history.filter(x=>x.outcome==='victory').length,phase,encounter:ENCOUNTERS[r.node]?.name??r.node,squad:[['v','vanguard'],['r','ranger'],['g','geomancer']].map(([id,kind])=>({id,kind,name:CLASSES[kind].name,hp:r.status==='battle'?r.battle.units.find(u=>u.id===id)?.hp??r.hp[id]:r.hp[id],max:CLASSES[kind].hp}))};
}
