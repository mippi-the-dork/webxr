import assert from 'node:assert/strict';
import {weaponCue,equippedAudio} from './weapon-audio.mjs';
import {allWeapons} from '../weapon-data.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
import {sound,prioritizeSounds,AUDIO_CAP} from '../audio-events.mjs';
const ids=new Set(listPresets().map(a=>a.assetId));
for(const d of allWeapons){const cue=weaponCue(d.behavior,{weapon:d.id,count:d.base.count});assert.equal(!!cue.layer,!!d.advanced);if(cue.layer)assert.ok(ids.has(cue.layer),cue.layer);if(cue.signature)assert.ok(ids.has(cue.signature),cue.signature);assert.ok(cue.gain<=1.25)}
assert.notEqual(weaponCue('gun',{weapon:'gun'}).rate,weaponCue('gun',{weapon:'bulletstorm'}).rate);
assert.equal(weaponCue('projectile-impact',{impact:'heavy'}).optional,true);
const loadout=equippedAudio({weapons:[{id:'road-hammer'}]});assert.ok(loadout.assets.includes('evo_road_hammer_signature'));assert.ok(loadout.kinds.length>1);
const s={p:{x:0,z:0}};for(let i=0;i<AUDIO_CAP;i++)sound(s,'projectile-impact',0,0);sound(s,'warning');assert.equal(s.audioEvents.length,AUDIO_CAP);assert.equal(prioritizeSounds(s.audioEvents,s.p,1)[0].kind,'warning');
console.log('Weapon tuning, evolution assets, composite preloading and impact queue protection passed');

for(const k of ['saw','cleaver','cryo','drone','chain','harpoon','mark']){const c=weaponCue(k,{weapon:allWeapons.find(w=>w.behavior===k).id,count:1});assert.ok(c.rate<=1&&c.interval>=.25&&c.gain<=.8)}
console.log('Repeated weapon cue fatigue limits passed');
