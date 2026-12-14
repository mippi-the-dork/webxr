// Deterministic optional battle conditions. Never mutate authored source layouts.
import {CLASSES,alive,distance,validState,copy} from './hex-combat.mjs';
export const CONDITIONS={...{"rough":{"name":"Rough Ground","description":"Five open grass tiles become mud."},"dry":{"name":"Dry Season","description":"All existing mud becomes grass."},"flood":{"name":"Flooded Lowlands","description":"Up to three open low grass tiles become water."},"crag":{"name":"Crag Field","description":"Three open tiles rise one elevation level."},"sink":{"name":"Sunken Ground","description":"Three open tiles descend one elevation level."},"fixed":{"name":"Stonebound","description":"Five open tiles become immutable."},"clear":{"name":"Clear Terrain","description":"Up to three non-objective walls are removed."},"thin":{"name":"Thin Ranks","description":"Enemies begin with 1 less HP, minimum 1."},"vigor":{"name":"Vigorous Squad","description":"Living heroes begin with up to 2 extra HP."},"weary":{"name":"Weary Enemies","description":"Enemies begin with one less base AP, minimum 1."},"fatigue":{"name":"Fatigued Squad","description":"Heroes begin with one less base AP, minimum 1."},"bank":{"name":"Stored Momentum","description":"Both sides gain one reserve capacity, maximum 2."},"nobank":{"name":"No Reserve","description":"Neither faction can carry unused AP."},"opening":{"name":"First Strike","description":"Heroes begin with one extra AP within their existing capacity."},"ambush":{"name":"Ambush","description":"Enemies begin with one stored AP if their reserve capacity permits."}},
 anchored:{name:'Anchored Terrain',description:'Three unoccupied, non-objective tiles become immutable.'},
 mire:{name:'Waterlogged',description:'Three open grass tiles become mud.'},
 fortified:{name:'Fortified',description:'Enemies begin with up to 2 extra HP, within class limits.'},
 haste:{name:'Quickened',description:'Both factions begin each turn with one additional base AP.'},
 elite:{name:'Elite Formation',description:'Enemies gain one base AP; victory guarantees an advanced reward option.'}
};
const shuffle=(a,seed)=>{const out=[...a];let x=seed>>>0;for(let i=out.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;};
export function applyCondition(initial,id,seed=0){if(!id)return initial;if(!Object.hasOwn(CONDITIONS,id))throw Error('Unknown condition');const s=copy(initial);s.condition=id;const occupied=new Set(s.units.map(u=>u.pos)),zone=new Set(s.objective?.zone??[]);const candidates=shuffle(s.tiles.map((t,i)=>i).filter(i=>!occupied.has(i)&&!zone.has(i)&&!s.tiles[i].wall&&!s.tiles[i].immutable&&s.tiles[i].surface==='grass'),seed);if(id==='anchored'||id==='mire')for(const i of candidates.slice(0,3)){if(id==='anchored')s.tiles[i].immutable=true;else s.tiles[i].surface='mud';}if(id==='fortified')for(const u of alive(s).filter(u=>u.team==='enemy'))u.hp=Math.min(CLASSES[u.kind].hp,u.hp+2);if(id==='haste'||id==='elite')for(const u of alive(s).filter(u=>id==='haste'||u.team==='enemy')){u.baseAP=Math.min(4,(u.baseAP??2)+1);u.ap=u.baseAP;}if(id==='rough'||id==='fixed')for(const i of candidates.slice(0,5)){if(id==='rough')s.tiles[i].surface='mud';else s.tiles[i].immutable=true;}
 if(id==='dry')for(const t of s.tiles)if(t.surface==='mud')t.surface='grass';
 if(id==='flood')for(const i of candidates.filter(i=>s.tiles[i].h<=0).slice(0,3))s.tiles[i].surface='water';
 if(id==='crag'||id==='sink')for(const i of candidates.filter(i=>id==='crag'?s.tiles[i].h<2:s.tiles[i].h>-2).slice(0,3))s.tiles[i].h+=id==='crag'?1:-1;
 if(id==='clear')for(const i of shuffle(s.tiles.map((t,i)=>i).filter(i=>s.tiles[i].wall&&!zone.has(i)&&!occupied.has(i)),seed).slice(0,3)){s.tiles[i].wall=false;s.tiles[i].immutable=false;}
 for(const u of alive(s)){if(id==='thin'&&u.team==='enemy')u.hp=Math.max(1,u.hp-1);if(id==='vigor'&&u.team==='player')u.hp=Math.min(CLASSES[u.kind].hp,u.hp+2);
 if((id==='weary'&&u.team==='enemy')||(id==='fatigue'&&u.team==='player')){u.baseAP=Math.max(1,(u.baseAP??2)-1);u.ap=u.baseAP;}
 if(id==='bank')u.reserveCapacity=Math.min(2,(u.reserveCapacity??1)+1);
 if(id==='nobank'){u.reserveCapacity=0;u.reserve=0;u.ap=Math.min(u.ap,u.baseAP??2);}
 if(id==='opening'&&u.team==='player')u.ap=Math.min((u.baseAP??2)+(u.reserveCapacity??1),u.ap+1);
 if(id==='ambush'&&u.team==='enemy')u.reserve=Math.min(1,u.reserveCapacity??1);
 }
 if(!validState(s))throw Error('Invalid condition');return s;}


// Conditions must change something the player can actually experience.
// Prefer environmental effects that reinforce an authored terrain profile.
export function conditionChanges(initial,modified){
 return initial.tiles.some((t,i)=>{const n=modified.tiles[i];return t.h!==n.h||t.surface!==n.surface||t.wall!==n.wall||t.immutable!==n.immutable;})||
 alive(initial).some(u=>{const v=modified.units.find(x=>x.id===u.id);return v.hp!==u.hp||v.ap!==u.ap||(v.baseAP??2)!==(u.baseAP??2)||(v.reserveCapacity??1)!==(u.reserveCapacity??1)||(v.reserve??0)!==(u.reserve??0);});
}
export function contextualConditions(initial,pool,seed=0){
 const active=pool.filter(id=>conditionChanges(initial,applyCondition(initial,id,seed)));
 const wet=initial.tiles.filter(t=>t.surface==='mud'||t.surface==='water').length>=3;
 const heights=initial.tiles.filter(t=>!t.wall).map(t=>t.h);
 const steep=Math.max(...heights)-Math.min(...heights)>=3;
 const enclosed=initial.tiles.filter(t=>t.wall).length>=3;
 const preferred=new Set([...(wet?['rough','dry','flood','mire']:[]),...(steep?['crag','sink','anchored','fixed']:[]),...(enclosed?['clear','fixed','anchored']:[])]);
 return {active,preferred:active.filter(id=>preferred.has(id))};
}
