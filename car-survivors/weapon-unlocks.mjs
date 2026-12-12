import {weapons} from './weapon-data.mjs';
import {gateProgress,gateText} from './vehicle-unlocks.mjs';
export const starterWeapons=['gun','rocket','cleaver','fuel','scatter'];
export const weaponGates={
pulse:{metric:'best',target:180},mine:{metric:'achievement:props',target:30},saw:{metric:'vehicle:roadkill:level',target:10},ricochet:{metric:'vehicle:outlaw:level',target:12},cryo:{metric:'stage:dead-end:best',target:360},drone:{metric:'vehicle:last-call:level',target:18},tesla:{metric:'advanced',target:1},mortar:{metric:'stage:scrap-city:best',target:480},shield:{metric:'stage:training:best',target:480},'rail-lance':{metric:'vehicle:outlaw:best',target:600},tailgun:{metric:'vehicle:hell-rider:best',target:240},'shock-ram':{metric:'achievement:rams',target:30},harpoon:{metric:'achievement:props',target:100},'oil-slick':{metric:'vehicle:backfire:best',target:360},crossfire:{metric:'vehicle:roadkill:best',target:480},seeker:{metric:'stage:terminal:best',target:600},repulsor:{metric:'advanced',target:3}
};
export function weaponAvailable(p,id){return starterWeapons.includes(id)||!!p.weaponUnlocks?.includes(id)}
export function updateWeaponUnlocks(p){p.weaponUnlocks??=[];const newly=[];for(const w of weapons){const gate=weaponGates[w.id];if(!gate||weaponAvailable(p,w.id)||gateProgress(p,gate.metric)<gate.target)continue;p.weaponUnlocks.push(w.id);newly.push(w.name)}return newly}
export function weaponPool(p){return weapons.filter(w=>weaponAvailable(p,w.id)).map(w=>w.id)}
export function weaponRequirement(id,vehicleName,stageName){const g=weaponGates[id];if(!g)return 'Available from start';if(g.metric==='best')return 'Survive '+g.target/60+' minutes in one run';return gateText(g,vehicleName,stageName,id=>id)}
