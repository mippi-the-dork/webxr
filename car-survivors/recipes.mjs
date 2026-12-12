import {allWeapons} from './weapon-data.mjs';
export const recipes=[['gun','velocity','bulletstorm'],['rocket','damage','inferno'],['pulse','regen','life-circuit'],['drone','duration','fortress'],['saw','luck','fortune'],['ricochet','armor','reactor'],['tesla','amount','thunder'],['cleaver','health','bloodsteel'],['mortar','area','demolition'],['fuel','magnet','furnace']].map(([weapon,passive,result])=>({weapon,passive,result,minRank:8,passiveRank:1}));
export function eligibleRecipes(s){return recipes.filter(r=>s.weapons.some(w=>w.id===r.weapon&&w.rank>=r.minRank)&&(s.ranks[r.passive]||0)>=r.passiveRank)}
export function evolve(s,id){const r=eligibleRecipes(s).find(r=>r.result===id);if(!r)return false;const i=s.weapons.findIndex(w=>w.id===r.weapon);s.weapons[i]={id:r.result,rank:1,cooldown:0};delete s.ranks[r.weapon];s.ranks[r.result]=1;s.evolved??=[];s.evolved.push(r.weapon);return true}
export const recipeName=id=>allWeapons.find(w=>w.id===id)?.name||id;
