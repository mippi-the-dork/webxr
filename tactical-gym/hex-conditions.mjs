// Deterministic optional battle conditions. Never mutate authored source layouts.
import {CLASSES,alive,distance,validState,copy} from './hex-combat.mjs';
export const CONDITIONS={
 anchored:{name:'Anchored Terrain',description:'Three unoccupied, non-objective tiles become immutable.'},
 mire:{name:'Waterlogged',description:'Three open grass tiles become mud.'},
 fortified:{name:'Fortified',description:'Enemies begin with up to 2 extra HP, within class limits.'},
 haste:{name:'Quickened',description:'Both factions begin each turn with one additional base AP.'},
 elite:{name:'Elite Formation',description:'Enemies gain one base AP; victory guarantees an advanced reward option.'}
};
const shuffle=(a,seed)=>{const out=[...a];let x=seed>>>0;for(let i=out.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=x%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;};
export function applyCondition(initial,id,seed=0){if(!id)return initial;if(!Object.hasOwn(CONDITIONS,id))throw Error('Unknown condition');const s=copy(initial);s.condition=id;const occupied=new Set(s.units.map(u=>u.pos)),zone=new Set(s.objective?.zone??[]);const candidates=shuffle(s.tiles.map((t,i)=>i).filter(i=>!occupied.has(i)&&!zone.has(i)&&!s.tiles[i].wall&&!s.tiles[i].immutable&&s.tiles[i].surface==='grass'),seed);if(id==='anchored'||id==='mire')for(const i of candidates.slice(0,3)){if(id==='anchored')s.tiles[i].immutable=true;else s.tiles[i].surface='mud';}if(id==='fortified')for(const u of alive(s).filter(u=>u.team==='enemy'))u.hp=Math.min(CLASSES[u.kind].hp,u.hp+2);if(id==='haste'||id==='elite')for(const u of alive(s).filter(u=>id==='haste'||u.team==='enemy')){u.baseAP=Math.min(4,(u.baseAP??2)+1);u.ap=u.baseAP;}if(!validState(s))throw Error('Invalid condition');return s;}
