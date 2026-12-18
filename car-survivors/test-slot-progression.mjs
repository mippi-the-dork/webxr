import assert from 'node:assert/strict';
import {freshProfile,sanitize,garage,garageBonus,cost,buy,refund,weaponSlots,equipmentSlots,slotCounts,garageGate} from './profile.mjs';
import {rulesFor} from './stages.mjs';
import {SLOT_PROGRESSION} from './tuning.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {availableUpgrades} from './upgrades.mjs';
import {inventory} from './hud.mjs';

const weaponRack=garage.find(g=>g.id==='weaponSlots'),equipmentRack=garage.find(g=>g.id==='equipmentSlots');
assert.ok(weaponRack&&equipmentRack);
assert.equal(weaponRack.max,4);assert.equal(equipmentRack.max,4);
assert.deepEqual([0,1,2,3].map(n=>cost(weaponRack,n)),[800,1600,2400,3200]);
assert.deepEqual([0,1,2,3].map(n=>cost(equipmentRack,n)),[800,1600,2400,3200]);
assert.deepEqual(SLOT_PROGRESSION.weapon.targets,[500,2000,5000,10000]);
assert.deepEqual(SLOT_PROGRESSION.equipment.targets,[10,20,30,40]);
assert.equal(garage.length,34);
assert.equal(cost(garage.find(g=>g.id==='firepower'),0),200);
assert.equal(cost(garage.find(g=>g.id==='amount'),0),1000);
assert.equal(cost(garage.find(g=>g.id==='crankDuration'),0),400);

// Fresh and existing profiles without slot purchases start at 4+4.
const p=freshProfile();
assert.equal(weaponSlots(p),4);assert.equal(equipmentSlots(p),4);
assert.deepEqual(slotCounts(p),{weaponSlots:4,equipmentSlots:4});
for(const g of [weaponRack,equipmentRack])assert.ok(!(g.id in garageBonus(p)),'slot purchases are not stat bonuses');
const baseRules=rulesFor('dead-end','normal',slotCounts(p));
assert.equal(baseRules.slots,4);assert.equal(baseRules.equipmentSlots,4);
assert.equal(rulesFor('dead-end','normal').slots,4);
assert.equal(rulesFor('dead-end','normal').equipmentSlots,4);

// Both tracks are achievement-gated and cost Scrap independently.
p.scrap=100000;
assert.equal(weaponSlots(p),4);assert.equal(equipmentSlots(p),4);
assert.equal(buy(p,'weaponSlots'),false,'weapon rack requires lifetime wrecks');
assert.equal(buy(p,'equipmentSlots'),false,'equipment rack requires a run level gate');
assert.equal(p.scrap,100000);
p.kills=499;assert.equal(garageGate(p,weaponRack).met,false);assert.equal(buy(p,'weaponSlots'),false);
p.kills=500;assert.equal(garageGate(p,weaponRack).met,true);
assert.equal(buy(p,'weaponSlots'),true);assert.equal(p.scrap,100000-800);
assert.equal(weaponSlots(p),5);assert.equal(equipmentSlots(p),4);
assert.equal(buy(p,'weaponSlots'),false,'next rank needs 2,000 lifetime wrecks');

p.achievements.maxLevel=9;assert.equal(buy(p,'equipmentSlots'),false);
p.achievements.maxLevel=10;assert.equal(buy(p,'equipmentSlots'),true);
assert.equal(equipmentSlots(p),5);assert.equal(weaponSlots(p),5);

// Fill both tracks to 8+8 with the exact sequential gates and costs.
for(const [id,gates,key,set] of [
 ['weaponSlots',[2000,5000,10000],'kills',v=>{p.kills=v}],
 ['equipmentSlots',[20,30,40],'maxLevel',v=>{p.achievements.maxLevel=v}],
]){
 for(const target of gates){
  const before=p.scrap,rank=p.ranks[id];
  assert.equal(garageGate(p,garage.find(g=>g.id===id)).met,false);
  assert.equal(buy(p,id),false);
  if(key==='kills')p.kills=target;else p.achievements.maxLevel=target;
  assert.equal(buy(p,id),true);
  assert.equal(p.scrap,before-800*(rank+1));
 }
}
assert.deepEqual(slotCounts(p),{weaponSlots:8,equipmentSlots:8});
assert.equal(buy(p,'weaponSlots'),false);
assert.equal(garageBonus(p).weaponSlots,undefined);

// Purchased slots flow into run rules; Single Weapon keeps its 1 weapon slot.
const full=rulesFor('dead-end','normal',slotCounts(p));
assert.equal(full.slots,8);assert.equal(full.equipmentSlots,8);
const solo=rulesFor('dead-end','solo',slotCounts(p));
assert.equal(solo.slots,1);assert.equal(solo.equipmentSlots,8);
const mid=rulesFor('dead-end','normal',{weaponSlots:99,equipmentSlots:1});
assert.equal(mid.slots,8);assert.equal(mid.equipmentSlots,4,'invalid counts clamp to base/max');

// Upgrade offers respect weapon and equipment slot limits.
const atLimit=createCampaignFixture(123,null,{},rulesFor('dead-end','normal',{weaponSlots:4,equipmentSlots:4}));
atLimit.weapons=[{id:'gun',rank:1,cooldown:0},{id:'rocket',rank:1,cooldown:0},{id:'cleaver',rank:1,cooldown:0},{id:'fuel',rank:1,cooldown:0}];
atLimit.ranks={gun:1,rocket:1,cleaver:1,fuel:1,damage:1,armor:1,health:1,regen:1};
const freshWeapons=s=>availableUpgrades(s).filter(u=>u.weapon&&!s.ranks[u.id]);
const freshGear=s=>availableUpgrades(s).filter(u=>!u.weapon&&u.id!=='repair'&&!s.ranks[u.id]);
assert.equal(freshWeapons(atLimit).length,0);
assert.equal(freshGear(atLimit).length,0);
const withMore=createCampaignFixture(123,null,{},rulesFor('dead-end','normal',{weaponSlots:5,equipmentSlots:5}));
withMore.weapons=atLimit.weapons.map(w=>({...w}));withMore.ranks={...atLimit.ranks};
assert.ok(freshWeapons(withMore).length>0);
assert.ok(freshGear(withMore).length>0);

// HUD inventory reflects the run's slot limits.
const hud=createCampaignFixture(123,null,{},rulesFor('dead-end','normal',{weaponSlots:6,equipmentSlots:7}));
assert.equal(inventory(hud).weapons.length,6);assert.equal(inventory(hud).passives.length,7);
const hudSolo=createCampaignFixture(123,null,{},solo);
assert.equal(inventory(hudSolo).weapons.length,1);assert.equal(inventory(hudSolo).passives.length,8);

// Refund all returns all slot purchases and capacity.
const before=p.scrap;const spent=2*800*(1+2+3+4);
assert.equal(refund(p),spent);
assert.equal(p.scrap,before+spent);
assert.deepEqual(slotCounts(p),{weaponSlots:4,equipmentSlots:4});

// Save sanitization preserves purchased slot ranks and clamps them to 4.
const saved=sanitize({version:1,weaponEconomy:1,scrap:50,ranks:{weaponSlots:2,equipmentSlots:1},owned:[],unlocked:[],discovered:[],advanced:[],achievements:{}});
assert.equal(weaponSlots(saved),6);assert.equal(equipmentSlots(saved),5);
assert.equal(weaponSlots(sanitize({...saved,ranks:{weaponSlots:99,equipmentSlots:-3}})),8);
assert.equal(equipmentSlots(sanitize({...saved,ranks:{weaponSlots:99,equipmentSlots:-3}})),4);
console.log('Slot progression: 4+4 base, 8 achievement-gated independent ranks, costs/refunds, run rules, solo override, upgrade filters, HUD and saves passed');
