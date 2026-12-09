import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,skirmish,BOSSES,MODIFIERS,unit,act,reason,key,validSave,previewAction,unitActions} from '../sim.mjs';
import {newExpedition,validExpedition,settleBattle,chooseReward,enterNode,routeOptions,rewardOptions,eligibleUpgrade,checkpoint} from '../expedition.mjs';
import {freshProfile,recordExpedition,startingJobs,profileStats} from '../profile.mjs';
import {combatCues} from '../presentation.mjs';

const roundtrip=r=>assert.equal(validExpedition(JSON.parse(JSON.stringify(checkpoint(r)))),true,'catalog '+r.catalog+' stage '+r.stage+' '+r.status);
test('Every catalog traverses its full strategic progression',()=>{
 for(let catalog=1;catalog<=10;catalog++)for(let seed=0;seed<16;seed++){
  const r=newExpedition(seed,catalog,catalog>=6&&seed%2?'sniper':null);
  for(let i=0;i<12;i++){
   roundtrip(r);r.battle.outcome='victory';assert.ok(settleBattle(r));roundtrip(r);
   if(r.status==='victory')break;
   const options=rewardOptions(r);assert.deepEqual(options,rewardOptions(r));assert.equal(new Set(options).size,options.length);
   const reward=options.find(x=>MODIFIERS[x]?.job)??options.find(x=>MODIFIERS[x])??'recover';
   assert.ok(chooseReward(r,reward));roundtrip(r);
   if(r.status==='victory')break;
   const routes=routeOptions(r);assert.ok(routes.length);assert.ok(enterNode(r,routes[seed%routes.length]));
  }
  assert.equal(r.status,'victory');
 }
});
test('Boss states are valid and offer distinct identities',()=>{for(const id of Object.keys(BOSSES)){const s=skirmish(id);assert.ok(validSave(s),id);assert.ok(s.units.some(u=>u.role===id),id);}});
test('Job exclusivity and legendary eligibility',()=>{const r=newExpedition(7,7,'sniper');assert.equal(eligibleUpgrade(r,'scout'),false);assert.equal(eligibleUpgrade(r,'marksmanmaster'),true);assert.equal(eligibleUpgrade(r,'whirlwind'),false);r.hp.r=0;assert.equal(eligibleUpgrade(r,'marksmanmaster'),false);});
function arena(modifiers){const s=fresh();for(const t of s.tiles)Object.assign(t,{h:0,wall:false,immutable:false});s.modifiers=modifiers;return s;}
test('Cleave consumes two AP and hits multiple enemies',()=>{const s=arena(['berserker','whirlwind']);Object.assign(unit(s,'v'),{pos:key(3,3)});Object.assign(unit(s,'b'),{pos:key(4,3),face:0});Object.assign(unit(s,'m'),{pos:key(3,2)});const before=structuredClone(s),p=previewAction(s,'v','cleave',key(4,3));assert.equal(p.damage,6);assert.deepEqual(s,before);assert.ok(act(s,'v','cleave',key(4,3)).ok);assert.equal(unit(s,'v').ap,0);assert.equal(combatCues(before,s,s.events).hits.length,2);});
test('Snipe respects range and clear firing line, consumes two AP',()=>{const s=arena(['sniper','marksmanmaster']);Object.assign(unit(s,'r'),{pos:key(0,0)});Object.assign(unit(s,'m'),{pos:key(6,0)});assert.equal(reason(s,'r','snipe',key(6,0)),null);s.tiles[key(3,0)].wall=true;s.tiles[key(3,0)].h=2;assert.notEqual(reason(s,'r','snipe',key(6,0)),null);s.tiles[key(3,0)].wall=false;s.tiles[key(3,0)].h=0;const before=structuredClone(s);assert.ok(act(s,'r','snipe',key(6,0)).ok);assert.equal(unit(s,'m').hp,0);assert.equal(unit(s,'r').ap,0);assert.ok(combatCues(before,s,s.events).shot);});
test('Terraform respects immutable neighbors and height limits',()=>{const s=arena(['earthshaper','worldshape']);const target=key(2,3);s.tiles[key(2,2)].immutable=true;s.tiles[key(3,3)].h=2;const before=structuredClone(s);assert.ok(act(s,'g','terraform',target).ok);assert.equal(unit(s,'g').ap,0);assert.equal(s.tiles[target].h,1);assert.equal(s.tiles[key(2,2)].h,0);assert.equal(s.tiles[key(3,3)].h,2);assert.equal(combatCues(before,s,s.events).terrain.length,3);});
test('Journal is idempotent and grants boss unlocks',()=>{const p=freshProfile(),r=newExpedition(42,7);r.history=[{node:'warden',outcome:'victory',round:3}];recordExpedition(p,r);recordExpedition(p,r);assert.equal(profileStats(p).battles,1);assert.deepEqual(startingJobs(p),['guardian']);});
