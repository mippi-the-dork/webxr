import assert from 'node:assert/strict';
import {destructionTier,prioritizeSounds} from '../audio-events.mjs';
import {weaponCue} from './weapon-audio.mjs';
import {eventPreset,resolvePresets} from './event-registry.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
const catalog=listPresets();
for(const [kind,meta,tier] of [['wreck',{mass:.5,size:.4},1],['wreck',{mass:1,size:.72},2],['wreck',{mass:2.5},3],['wreck',{boss:true},3],['explosion',{radius:2},1],['explosion',{radius:4},2],['explosion',{radius:8},3],['explosion',{radius:2,boss:true},3]]){assert.equal(destructionTier(kind,meta),tier);const cue=weaponCue(kind,meta);assert.ok(eventPreset(cue.key));assert.ok(resolvePresets(cue.key,catalog).length)}
assert.equal(weaponCue('ram-blocked',{road:true}).key,'combat.collision.road');
assert.ok(weaponCue('ram',{severity:1}).gain>weaponCue('ram',{severity:0}).gain);
const events=[{kind:'wreck',x:1,z:0,meta:{mass:.5}},{kind:'wreck',x:6,z:0,meta:{boss:true}}];assert.equal(prioritizeSounds(events,{x:0,z:0})[0].meta.boss,true);
console.log('Destruction tiers, catalog coverage, collision severity and prioritization passed');
