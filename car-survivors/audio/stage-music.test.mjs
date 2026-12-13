import assert from 'node:assert/strict';
import {stageTracks,trackGain,createStageMusic} from './stage-music.mjs';
assert.equal(Object.keys(stageTracks).length,6);for(const t of Object.values(stageTracks)){assert.ok(t.duration>180);assert.ok(trackGain(t)>.8&&trackGain(t)<1.1)}
const node=()=>({connect(){},disconnect(){},gain:{value:0}}),made=[];
const ctx={createMediaElementSource:node,createGain:node};
function makeMedia(){const callbacks={};const m={paused:true,readyState:4,addEventListener(k,f){callbacks[k]=f},play(){this.paused=false;callbacks.playing?.();return Promise.resolve()},pause(){this.paused=true},removeAttribute(){this.src=''},load(){},emit(k){callbacks[k]?.()}};made.push(m);return m}
const music=createStageMusic(ctx,{}, {makeMedia}),run={};assert.equal(music.update('training',run,false),false);assert.equal(made.length,0);assert.equal(music.update('training',run,true),true);assert.ok(made[0].src.endsWith('/music/Ignition%20Protocol.mp3'));assert.equal(made[0].loop,true);await Promise.resolve();await Promise.resolve();await Promise.resolve();music.update('training',run,false);assert.equal(made[0].paused,true);music.update('training',run,true);assert.equal(made.length,1);music.update('final',{},true);assert.equal(made.length,2);assert.equal(made[0].src,'');made[1].emit('error');assert.equal(music.update('final',{},false),false);music.reset();assert.equal(made[1].src,'');assert.equal(music.fallback,false);const brokenRun={};music.update('final',brokenRun,true);made.at(-1).emit('error');assert.equal(music.fallback,true);music.reset();assert.equal(music.fallback,false);
console.log('Stage music mapping, normalization, lazy creation, looping, pause and cleanup passed');

import {statSync} from 'node:fs';
for(const track of Object.values(stageTracks))assert.ok(statSync(new URL('./music/'+track.file,import.meta.url)).size>100000,track.file);
