import assert from 'node:assert/strict';
import {rewardCue,progressionCues} from './reward-audio.mjs';
import {resolvePresets} from './event-registry.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
const catalog=listPresets();
for(const [kind,meta] of [['pickup',{raw:1}],['pickup',{raw:5}],['pickup',{raw:20}],['crate',{count:1}],['crate',{count:3}],['crate',{count:5}],['evolution',{id:'road-hammer'}],['evolution',{id:'bulletstorm'}],...['nitro','repair','scrap','cache','vacuum','freeze','blast','fever'].map(k=>['supply-'+k])])assert.ok(resolvePresets(rewardCue(kind,meta).key,catalog).length,kind);
const s={level:2,metrics:{rawCollected:25},evolutionHistory:[]},prev={level:1,xp:0,evolutions:0};assert.equal(progressionCues(s,prev,[])[0].kind,'level');prev.level=2;assert.equal(progressionCues(s,prev,[])[0].meta.raw,25);assert.equal(progressionCues(s,prev,[{kind:'supply-vacuum'}]).length,0);s.evolutionHistory.push('road-hammer');assert.equal(progressionCues(s,prev,[])[0].kind,'evolution');
assert.equal(rewardCue('crate',{count:5}).key,'reward.crate.legendary');
console.log('Reward mapping, progression precedence and vacuum suppression passed');
