import test from 'node:test';import assert from 'node:assert/strict';
import {MODIFIERS} from '../hex-combat.mjs';
import {campActivityCopy} from '../hex-camp-presentation.mjs';
test('E4E camp copy removes exact repeated gain effects without removing transaction costs or loss information',()=>{
 const id=Object.keys(MODIFIERS).find(k=>MODIFIERS[k].description),effect=MODIFIERS[id].description;
 for(const suffix of ['', ' Costs 3 HP from its hero.', ' Costs 4 HP from its hero.', ' Costs 5 salvage.']){
  const data={description:effect+suffix,gained:[id],lost:[]},before=JSON.stringify(data);
  assert.equal(campActivityCopy(data),suffix.trim());assert.equal(JSON.stringify(data),before);
 }
 assert.equal(campActivityCopy({description:'Consume two stones. '+effect,gained:[id],lost:['other']}),'Consume two stones.');
 for(const description of ['Restore up to 4 HP.','Remove the cursed stone and both its benefit and drawback.','Restore 2 HP for 3 Salvage. Uses the merchant purchase allowance, not your camp activity.']){
  assert.equal(campActivityCopy({description,gained:[],lost:[]}),description);
 }
 assert.equal(campActivityCopy({description:'An independent condition.',gained:[id],lost:[]}),'An independent condition.');
});
