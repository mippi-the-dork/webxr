import assert from 'node:assert/strict';
import {freshProfile,sanitize,garage,garageBonus,cost,buy,refund,weaponSlots,equipmentSlots,slotCounts,garageGate} from './profile.mjs';
import {rulesFor} from './stages.mjs';
import {SLOT_PROGRESSION} from './tuning.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {availableUpgrades} from './upgrades.mjs';
import {inventory} from './hud.mjs';

const weaponRacks=garage.filter(g=>g.slot==='weapon');
const equipmentRacks=garage.filter(g=>g.slot==='equipment');
assert.equal(weaponRacks.length,4);assert.equal(equipmentRacks.length,4);
assert.deepEqual(weaponRacks.map(g=>g.id),['weaponSlots1','weaponSlots2','weaponSlots3','weaponSlots4']);
assert.deepEqual(equipmentRacks.map(g=>g.id),['equipmentSlots1','equipmentSlots2','equipmentSlots3','equipmentSlots4']);
assert.ok([...weaponRacks,...equipmentRacks].every(g=>g.max===1));
assert.deepEqual(weaponRacks.map(g=>g.price),[800,1600,2400,3200]);
assert.deepEqual(equipmentRacks.map(g=>g.price),[800,1600,2400,3200]);
assert.deepEqual(weaponRacks.map(g=>cost(g,0)),[800,1600,2400,3200]);
assert.deepEqual(equipmentRacks.map(g=>cost(g,0)),[800,1600,2400,3200]);
assert.deepEqual(SLOT_PROGRESSION.weapon.targets,[1000,4000,10000,20000]);
assert.deepEqual(SLOT_PROGRESSION.equipment.targets,[20,40,60,80]);
assert.deepEqual(weaponRacks.map(g=>g.targets[0]),[1000,4000,10000,20000]);
assert.deepEqual(equipmentRacks.map(g=>g.targets[0]),[20,40,60,80]);
assert.equal(garage.length,40);
assert.equal(cost(garage.find(g=>g.id==='firepower'),0),200);
assert.equal(cost(garage.find(g=>g.id==='amount'),0),1000);
assert.equal(cost(garage.find(g=>g.id==='crankDuration'),0),400);

// Fresh and existing profiles without slot purchases start at 4+4.
const p=freshProfile();
assert.equal(weaponSlots(p),4);assert.equal(equipmentSlots(p),4);
assert.deepEqual(slotCounts(p),{weaponSlots:4,equipmentSlots:4});
for(const g of [...weaponRacks,...equipmentRacks])assert.ok(!(g.id in garageBonus(p)),'slot purchases are not stat bonuses');
const baseRules=rulesFor('dead-end','normal',slotCounts(p));
assert.equal(baseRules.slots,4);assert.equal(baseRules.equipmentSlots,4);
assert.equal(rulesFor('dead-end','normal').slots,4);
assert.equal(rulesFor('dead-end','normal').equipmentSlots,4);

// Each rack tier is its own achievement-gated purchase with its own Scrap price.
p.scrap=100000;
assert.equal(weaponSlots(p),4);assert.equal(equipmentSlots(p),4);
assert.equal(buy(p,'weaponSlots1'),false,'weapon rack I requires 500 lifetime wrecks');
assert.equal(buy(p,'equipmentSlots1'),false,'equipment rack I requires run level 10');
assert.equal(p.scrap,100000);
p.kills=999;
assert.equal(garageGate(p,weaponRacks[0]).met,false);
assert.equal(buy(p,'weaponSlots1'),false);
assert.equal(garageGate(p,weaponRacks[1]).met,false);
p.kills=1000;
assert.equal(garageGate(p,weaponRacks[0]).met,true);
assert.equal(garageGate(p,weaponRacks[1]).met,false);
assert.equal(buy(p,'weaponSlots1'),true);assert.equal(p.scrap,100000-800);
assert.equal(weaponSlots(p),5);assert.equal(equipmentSlots(p),4);
assert.equal(buy(p,'weaponSlots1'),false,'a purchased rack tier cannot be purchased twice');
assert.equal(buy(p,'weaponSlots2'),false,'weapon rack II has its own unlock condition');

p.achievements.maxLevel=19;assert.equal(buy(p,'equipmentSlots1'),false);
p.achievements.maxLevel=20;assert.equal(buy(p,'equipmentSlots1'),true);
assert.equal(p.scrap,100000-800-800);
assert.equal(equipmentSlots(p),5);assert.equal(weaponSlots(p),5);

// Purchase the remaining six individual tiers at their exact own gates and prices.
for(const [rack,key,set] of [
 [weaponRacks,'kills',v=>{p.kills=v}],
 [equipmentRacks,'maxLevel',v=>{p.achievements.maxLevel=v}],
]){
 for(const g of rack.slice(1)){
  const target=g.targets[0],before=p.scrap;
  set(target-1);
  assert.equal(garageGate(p,g).met,false);
  assert.equal(buy(p,g.id),false);
  set(target);
  assert.equal(garageGate(p,g).met,true);
  assert.equal(buy(p,g.id),true);
  assert.equal(p.scrap,before-g.price);
 }
}
assert.deepEqual(slotCounts(p),{weaponSlots:8,equipmentSlots:8});
for(const g of [...weaponRacks,...equipmentRacks])assert.equal(buy(p,g.id),false);
assert.equal(garageBonus(p).weaponSlots1,undefined);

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
const before=p.scrap;const spent=2*(800+1600+2400+3200);
assert.equal(refund(p),spent);
assert.equal(p.scrap,before+spent);
assert.deepEqual(slotCounts(p),{weaponSlots:4,equipmentSlots:4});

// Save sanitization preserves new rack purchases and migrates legacy track ranks.
const saved=sanitize({version:1,weaponEconomy:1,scrap:50,ranks:{weaponSlots1:1,weaponSlots2:1,equipmentSlots1:1},owned:[],unlocked:[],discovered:[],advanced:[],achievements:{}});
assert.equal(weaponSlots(saved),6);assert.equal(equipmentSlots(saved),5);
assert.equal(weaponSlots(sanitize({...saved,ranks:{weaponSlots1:1,weaponSlots2:1,weaponSlots3:1,weaponSlots4:1,weaponSlots5:1}})),8);
assert.equal(equipmentSlots(sanitize({...saved,ranks:{equipmentSlots1:-3}})),4);
const legacy=sanitize({version:1,weaponEconomy:1,scrap:50,ranks:{weaponSlots:2,equipmentSlots:1},owned:[],unlocked:[],discovered:[],advanced:[],achievements:{}});
assert.equal(weaponSlots(legacy),6);assert.equal(equipmentSlots(legacy),5);
assert.deepEqual(Object.keys(legacy.ranks).sort(),['equipmentSlots1','weaponSlots1','weaponSlots2']);
console.log('Slot progression: 4+4 base, 8 separate achievement-gated garage purchases, costs/refunds, migration, run rules, solo override, upgrade filters and HUD passed');
