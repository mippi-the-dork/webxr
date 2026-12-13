import assert from 'node:assert/strict';
import {enemyWarnings,sound,prioritizeSounds,AUDIO_CAP} from '../audio-events.mjs';
import {resolvePresets} from './event-registry.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
import {musicDuck} from '../music.mjs';
const catalog=listPresets();
for(const kind of [...enemyWarnings,'enemy-charge-execute','enemy-bomb-detonate','enemy-volley-fire','enemy-repair'])assert.ok(resolvePresets(kind,catalog).length,kind);
const s={p:{x:0,z:0}};for(let i=0;i<AUDIO_CAP;i++)sound(s,'gun');sound(s,'enemy-artillery-warning',10,0);assert.equal(s.audioEvents.length,AUDIO_CAP);assert.equal(prioritizeSounds(s.audioEvents,s.p,1)[0].kind,'enemy-artillery-warning');assert.ok(musicDuck([{kind:'enemy-volley-warning'}],false)<1);
console.log('Enemy cue mapping, saturated queue protection and music ducking passed');
