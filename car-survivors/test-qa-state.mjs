import assert from 'node:assert/strict';
import {runDraft,applyRunDraft,profileDraft,applyProfileDraft,completeProfile,maxGarage} from './qa-state.mjs';
import {installQAHold} from './qa-hold.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {freshProfile,saveProfile,loadProfile,settle,garageBonus,vehicles,isUnlocked} from './profile.mjs';
import {create,step} from './sim.mjs';
import {rulesFor} from './stages.mjs';
import {xpRequired} from './xp.mjs';
import {refresh} from './stats.mjs';
import {weaponPool} from './weapon-unlocks.mjs';
import {encounters,tickDirector} from './director.mjs';
import {unlockRows} from './unlock-board.mjs';
const s=createCampaignFixture();const base=runDraft(s),original=s.weapons[0];
original.cooldown=.23;applyRunDraft(s,base);assert.equal(s.weapons[0],original);assert.equal(original.cooldown,.23);
const invalid=runDraft(s);invalid.weapons.push({id:'weapon-machine-gun',rank:2});assert.throws(()=>applyRunDraft(s,invalid),/duplicate/);assert.deepEqual(runDraft(s),base);
let d=runDraft(s);Object.assign(d,{time:299,level:30,xp:2,scrap:27,kills:5});d.weapons=[{id:'weapon-gun-nest',rank:9},{id:'weapon-thunder',rank:6}];d.equipment=[{id:'equipment-reinforced-chassis',rank:3}];d.tokens.reroll=3;
applyRunDraft(s,d);assert.equal(s.level,30);assert.equal(s.nextXP,xpRequired(30));assert.equal(s.time,299);assert.equal(s.eventIndex,3);assert.equal(s.wave,5);assert.equal(s.p.hp,s.stats.hp);assert.equal(s.weapons.length,2);assert.equal(s.ranks['gun-nest'],9);assert.equal(s.tokens.reroll,3);assert.equal(s.xp,2);
s.time=300;tickDirector(s,0,82,118);assert.ok(s.enemies.some(e=>e.kind==='warden'));assert.equal(s.eventIndex,4);
d=runDraft(s);d.time=290;applyRunDraft(s,d);assert.equal(s.eventIndex,4,'rewind retains accounted encounter');s.time=300;s.spawn=100;tickDirector(s,0,82,118);assert.equal(s.enemies.filter(e=>e.kind==='warden').length,1);
const solo=createCampaignFixture(123,null,{},rulesFor('dead-end','solo'));d=runDraft(solo);d.weapons.push({id:'weapon-rocket',rank:1});assert.throws(()=>applyRunDraft(solo,d),/slots/);
d=runDraft(solo);d.weapons=[{id:'weapon-machine-gun',rank:9}];assert.throws(()=>applyRunDraft(solo,d),/rank/);
d=runDraft(solo);d.xp=xpRequired(1);applyRunDraft(solo,d);assert.equal(solo.level,2);assert.ok(solo.pending.length);
// The edited build has the same simulation and settlement as an ordinary
// equivalent set of state values; no cheat marker or alternate reward path.
const a=createCampaignFixture(999),b=createCampaignFixture(999);
d=runDraft(a);d.level=30;d.weapons=[{id:'weapon-gun-nest',rank:8}];d.equipment=[{id:'equipment-high-caliber-rounds',rank:3}];applyRunDraft(a,d);
b.level=30;b.nextXP=xpRequired(30);b.weapons=[{id:'weapon-gun-nest',rank:8,cooldown:0}];b.ranks={'weapon-gun-nest':8,'equipment-high-caliber-rounds':3};refresh(b);
for(const q of [a,b]){q.started=true;for(let i=0;i<120;i++)step(q,{x:0,y:0,boost:false},1/60)}
assert.deepEqual(runDraft(a),runDraft(b));assert.deepEqual(a.metrics,b.metrics);
const pa=freshProfile(),pb=freshProfile();assert.equal(settle(pa,a),settle(pb,b));assert.deepEqual(pa,pb);assert.ok(pa.advanced.includes('siege-engine'));
// Meta edits use the normal sanitizer and save key, with normal gate completion.
const p=freshProfile(),draft=profileDraft(p);completeProfile(draft);maxGarage(draft);draft.scrap=123456;
const edited=applyProfileDraft(draft);assert.equal(p.scrap,0);assert.ok(vehicles.every(v=>isUnlocked(edited,v)));assert.equal(weaponPool(edited).length,30);assert.ok(unlockRows(edited).every(r=>r.state==='complete'));assert.ok(garageBonus(edited).firepower>0);
const store=new Map([['other-game','untouched']]),storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};assert.ok(saveProfile(storage,edited));assert.deepEqual(loadProfile(storage),edited);assert.equal(store.get('other-game'),'untouched');
console.log('QA state: transactional inventory, level/XP, resource validation, time reconciliation, normal simulation/settlement and profile save passed');
// Timer-driven gesture test without waiting real seconds.
let elapsed=0,seq=0;const jobs=new Map(),clock={setTimeout(fn,ms){jobs.set(++seq,{fn,at:elapsed+ms});return seq},clearTimeout(id){jobs.delete(id)}};
const advance=n=>{elapsed+=n;for(const [id,q] of jobs)if(q.at<=elapsed){jobs.delete(id);q.fn()}};
const handlers=new Map(),node={addEventListener(k,fn){handlers.set(k,fn)},setPointerCapture(){}};
let short=0,long=0,start=0,cancel=0;
installQAHold(node,{short:()=>short++,long:()=>long++,begin:()=>start++,cancel:()=>cancel++,clock});
const event=(k,extra={})=>handlers.get(k)?.({button:0,pointerId:1,preventDefault(){},...extra});
event('pointerdown');advance(9999);assert.equal(long,0);event('pointerup');event('click');assert.equal(short,1);
event('pointerdown');advance(10000);assert.equal(long,1);event('pointerup');event('click');assert.equal(short,1);
event('pointerdown');advance(2000);event('pointercancel');advance(10000);assert.equal(long,1);assert.equal(cancel,1);
event('keydown',{key:' '});advance(10000);event('keyup',{key:' '});assert.equal(long,2);assert.equal(short,1);
console.log('QA hold: 10s pointer and keyboard, short click, cancellation and suppression passed');








