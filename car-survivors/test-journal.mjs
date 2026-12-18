import assert from 'node:assert/strict';
import {recipes} from './recipes.mjs';
import {freshProfile} from './profile.mjs';
import {allWeapons} from './weapon-data.mjs';
import {journalRecipeView,journalWeaponView,journalWeaponUnlocked} from './journal.mjs';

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
 const velocity=v.ingredients.find(i=>i.id==='velocity');
 assert.equal(velocity.available,true);
 assert.equal(velocity.icon,'velocity');

 const mixed=journalRecipeView(p,recipe('road-hammer'));
 assert.equal(mixed.unlocked,false);
 assert.equal(mixed.result.name,'???');
 assert.equal(mixed.result.icon,'lock');
 assert.deepEqual(mixed.ingredients.filter(i=>i.type==='weapon').map(i=>({id:i.id,icon:i.icon,available:i.available})),[
  {id:'road-drill',icon:'lock',available:false},
  {id:'shock-ram',icon:'lock',available:false}
 ]);
 p.weaponUnlocks=['road-drill'];
 const partial=journalRecipeView(p,recipe('road-hammer'));
 assert.deepEqual(partial.ingredients.filter(i=>i.type==='weapon').map(i=>({id:i.id,icon:i.icon,available:i.available})),[
  {id:'road-drill',icon:'road-drill',available:true},
  {id:'shock-ram',icon:'lock',available:false}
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
 assert.deepEqual(v.ingredients.map(i=>i.icon),['road-drill','shock-ram','nitro-recycler']);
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
}

console.log('Journal: locked recipe masking, ingredient familiarity, unlocked formulas and weapon descriptions passed');
