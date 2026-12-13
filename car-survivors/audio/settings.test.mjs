import assert from 'node:assert/strict';
import {sanitizeAudio,defaults} from '../audio-events.mjs';
assert.equal(sanitizeAudio({effects:.2}).environment,.2);assert.equal(sanitizeAudio({effects:.2}).interface,.2);assert.equal(sanitizeAudio({effects:.2,environment:0}).environment,0);assert.equal(sanitizeAudio({interface:2}).interface,1);assert.equal(sanitizeAudio({}).environment,defaults.environment);assert.equal(sanitizeAudio(defaults).music,.4);assert.equal(sanitizeAudio(defaults).announcements,false);
console.log('Audio settings migration and defaults passed');
