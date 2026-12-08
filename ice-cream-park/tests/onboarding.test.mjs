import assert from 'node:assert/strict';
import {placementCancellation,audioChannel,METRONOME_SOLO_GAIN,beatExample,orderLesson,timingLesson,patternLesson,modifierVisual,mechanicLesson} from '../onboarding.mjs';
import {WAVES,TYPES} from '../sim.mjs';
import {sfxVolume} from '../presentation.mjs';
assert.equal(placementCancellation(true,'mango',-1,7),true);
assert.equal(placementCancellation(true,null,4,7),false);
assert.equal(placementCancellation(true,null,7,7),true);
assert.equal(placementCancellation(false,'mango',-1,7),false);
assert.equal(placementCancellation(true,null,-1,7),false);
for(const type of ['tick','tickEnd']){assert.equal(audioChannel(type),'metronome');assert.equal(sfxVolume(type,1,true),METRONOME_SOLO_GAIN);assert.equal(sfxVolume(type,1,false),1);}
for(const type of Object.keys(TYPES)){assert.equal(audioChannel(type),'sfx');assert.equal(sfxVolume(type,1,true),1);}
assert.deepEqual([1,2,3,4].map(b=>beatExample(b).adds),[true,false,false,false]);
assert.match(timingLesson(3),/only triggers on beat 1/);
const stack=t=>t.join(' › ')||'EMPTY',pattern=p=>p;
assert.match(orderLesson(WAVES[0],stack),/NEED 2 \/ 2/);
assert.match(orderLesson(WAVES[1],stack),/mango › apple/);
assert.match(patternLesson(pattern,true),/north/);
for(const k of ['slow','fast','loaded','mixed','shifted','lane'])assert.match(modifierVisual(k,stack),/lesson-card/);
for(let i=1;i<10;i++)assert.match(mechanicLesson(i,stack,pattern),/lesson-card/);
console.log('Placement cancellation, independent metronome routing, gain, ticket and visual lessons passed.');
