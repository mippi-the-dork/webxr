import assert from 'node:assert/strict';
import {recipes} from './recipes.mjs';
import {freshProfile} from './profile.mjs';
import {allWeapons} from './weapon-data.mjs';
import {journalRecipeView,journalWeaponView,journalWeaponUnlocked,journalEquipmentView} from './journal.mjs';
import {unlockRows} from './unlock-board.mjs';
import {equipment} from './stats.mjs';

const profile=freshProfile();
const recipe=id=>recipes.find(r=>r.result===id);
const weapon=id=>allWeapons.find(w=>w.id===id);

// Locked recipes keep the result masked and only expose ingredient weapons the player has available.
{
 const p=freshProfile();
 const v=journalRecipeView(p,recipe('bulletstorm'));
 assert.equal(v.unlocked,false);
 assert.equal(v.result.name,'???');
 assert.equal(v.result.icon,'lock');
 assert.ok(v.result.desc.length>0,'recipe description remains visible while locked');
 const gun=v.ingredients.find(i=>i.id==='gun');
 assert.equal(gun.available,true);
 assert.equal(gun.icon,'gun');
 assert.equal(gun.name,'Machine Gun');
 const velocity=v.ingredients.find(i=>i.id==='equipment-velocity-kit');
 assert.equal(velocity.available,true);
 assert.equal(velocity.icon,'equipment-velocity-kit');

 const mixed=journalRecipeView(p,recipe('road-hammer'));
 assert.equal(mixed.unlocked,false);
 assert.equal(mixed.result.name,'???');
 assert.equal(mixed.result.icon,'lock');
 assert.deepEqual(mixed.ingredients.filter(i=>i.type==='weapon').map(i=>({id:i.id,icon:i.icon,available:i.available})),[
  {id:'weapon-road-drill',icon:'lock',available:false},
  {id:'weapon-shock-ram',icon:'lock',available:false}
 ]);
 p.weaponUnlocks=['weapon-road-drill'];
 const partial=journalRecipeView(p,recipe('road-hammer'));
 assert.deepEqual(partial.ingredients.filter(i=>i.type==='weapon').map(i=>({id:i.id,icon:i.icon,available:i.available})),[
  {id:'weapon-road-drill',icon:'weapon-road-drill',available:true},
  {id:'weapon-shock-ram',icon:'lock',available:false}
 ]);
}

// Unlocked recipes reveal the result and all ingredient icons.
{
 const p=freshProfile();
 p.advanced=['road-hammer'];
 const v=journalRecipeView(p,recipe('road-hammer'));
 assert.equal(v.unlocked,true);
 assert.equal(v.result.name,'Road Hammer');
 assert.equal(v.result.icon,'road-hammer');
 assert.ok(v.result.desc.length>0);
 assert.deepEqual(v.ingredients.map(i=>i.icon),['road-drill','shock-ram','equipment-nitro-recycler']);
 assert.equal(v.ingredients.every(i=>i.available),true);
}

// Weapons always show descriptions; locked weapons mask name and icon.
{
 const p=freshProfile();
 const gun=journalWeaponView(p,weapon('gun'));
 assert.equal(gun.unlocked,true);
 assert.equal(gun.name,'Machine Gun');
 assert.equal(gun.icon,'gun');
 assert.ok(gun.desc.length>0);
 assert.equal(gun.maxRank,weapon('gun').max);
 assert.ok(gun.overclockRanks>0);
 assert.ok(gun.overclockLevel>0);

 const pulse=journalWeaponView(p,weapon('pulse'));
 assert.equal(pulse.unlocked,false);
 assert.equal(pulse.name,'???');
 assert.equal(pulse.icon,'lock');
 assert.equal(pulse.desc,weapon('pulse').desc);
 assert.ok(pulse.desc.length>0);

 p.weaponUnlocks=['pulse'];
 const unlockedPulse=journalWeaponView(p,weapon('pulse'));
 assert.equal(unlockedPulse.unlocked,true);
 assert.equal(unlockedPulse.name,'Shock Coil');
 assert.equal(unlockedPulse.icon,'pulse');
 assert.equal(unlockedPulse.desc,weapon('pulse').desc);

 const advanced=journalWeaponView(p,weapon('bulletstorm'));
 assert.equal(advanced.unlocked,false);
 assert.equal(advanced.name,'???');
 assert.equal(advanced.icon,'lock');
 assert.equal(advanced.desc,weapon('bulletstorm').desc);
 p.advanced=['bulletstorm'];
 assert.equal(journalWeaponUnlocked(p,weapon('bulletstorm')),true);
 const unlockedAdvanced=journalWeaponView(p,weapon('bulletstorm'));
 assert.equal(unlockedAdvanced.name,'Bulletstorm');
 assert.equal(unlockedAdvanced.icon,'bulletstorm');
 assert.equal(unlockedAdvanced.desc,weapon('bulletstorm').desc);
 assert.equal(unlockedAdvanced.maxRank,weapon('bulletstorm').max);
 assert.ok(unlockedAdvanced.maxRank<gun.maxRank,'evolved weapons have a lower base max rank');
 assert.equal(unlockedAdvanced.overclockRanks,gun.overclockRanks);
}

// The equipment tab shows every equipment item with its own icon, name, description and max rank.
// Equipment with weapon prerequisites is locked until a compatible weapon is unlocked.
{
 const p=freshProfile();
 const views=equipment.map(e=>journalEquipmentView(p,e));
 assert.ok(views.length>0);
 assert.equal(views.length,equipment.length);
 for(const v of views){
  assert.ok(v.id&&v.desc&&v.desc.length>0,v.id+' has a description');
  assert.ok(v.maxRank>=2,v.id+' has a max rank');
 }
 const magnet=views.find(v=>v.id==='equipment-salvage-magnet');
 assert.equal(magnet.unlocked,true);
 assert.equal(magnet.name,'Salvage Magnet');
 assert.equal(magnet.icon,'equipment-salvage-magnet');
 assert.equal(magnet.requirement,'');
 const damage=views.find(v=>v.id==='equipment-high-caliber-rounds');
 assert.equal(damage.unlocked,true);
 assert.equal(damage.name,'High-Caliber Rounds');
 assert.ok(damage.prerequisites.length>0);
 assert.ok(damage.requirement.startsWith('Prerequisites ') || damage.requirement.startsWith('Requires '));
 const odometer=views.find(v=>v.id==='equipment-distance-governor');
 assert.equal(odometer.unlocked,false);
 assert.equal(odometer.name,'???');
 assert.equal(odometer.icon,'lock');
 assert.ok(odometer.desc.includes('Road Drill'));
 assert.equal(odometer.requirement,'Requires an unlocked compatible weapon');
 assert.equal(odometer.prerequisites.every(i=>!i.unlocked),true);
 assert.equal(p.weaponUnlocks.length,0);
 p.weaponUnlocks=['weapon-road-drill'];
 const road=journalEquipmentView(p,equipment.find(e=>e.id==='equipment-distance-governor'));
 assert.equal(road.unlocked,true);
 assert.equal(road.name,'Distance Governor');
 assert.equal(road.icon,'equipment-distance-governor');
 assert.ok(road.requirement.includes('weapon-road-drill'));
 assert.equal(road.prerequisites.some(i=>i.unlocked&&i.id==='weapon-road-drill'),true);
}

// The Unlocks screen uses the same masking rules as the Journal.
{
 const p=freshProfile();
 const row=id=>unlockRows(p).find(r=>r.id===id);
 const pulse=row('pulse');
 assert.equal(pulse.name,'???');
 assert.equal(pulse.icon,'lock');
 assert.equal(pulse.desc,weapon('pulse').desc);
 assert.ok(pulse.requirement.length>0);
 assert.equal(pulse.requirement.includes('Shock Coil'),false,'locked weapon name is not leaked by requirement');

 const bulletstorm=row('bulletstorm');
 assert.equal(bulletstorm.name,'???');
 assert.equal(bulletstorm.icon,'lock');
 assert.equal(bulletstorm.desc,weapon('bulletstorm').desc);
 assert.equal(bulletstorm.requirement.includes('Bulletstorm'),false,'locked evolution name is not leaked');
 assert.equal(bulletstorm.requirement.includes('Machine Gun R8'),true,'available ingredient stays familiar');
 assert.deepEqual(bulletstorm.ingredients.map(i=>i.icon),['gun','equipment-velocity-kit']);

 const roadHammer=row('road-hammer');
 assert.equal(roadHammer.name,'???');
 assert.equal(roadHammer.icon,'lock');
 assert.equal(roadHammer.requirement.includes('Road Hammer'),false);
 assert.equal(roadHammer.requirement.includes('Road Drill'),false);
 assert.equal(roadHammer.requirement.includes('Shock Ram'),false);
 assert.deepEqual(roadHammer.ingredients.map(i=>i.icon),['lock','lock','equipment-nitro-recycler']);

 p.weaponUnlocks=['pulse'];
 assert.equal(row('pulse').name,'Shock Coil');
 assert.equal(row('pulse').icon,'pulse');
 p.advanced=['road-hammer'];
 const unlocked=row('road-hammer');
 assert.equal(unlocked.name,'Road Hammer');
 assert.equal(unlocked.icon,'road-hammer');
 assert.equal(unlocked.requirement.includes('Road Hammer'),true);
 assert.deepEqual(unlocked.ingredients.map(i=>i.icon),['road-drill','shock-ram','equipment-nitro-recycler']);
}

console.log('Journal and Unlocks: locked masking, ingredient familiarity, unlocked formulas, weapon descriptions and equipment tab passed');





