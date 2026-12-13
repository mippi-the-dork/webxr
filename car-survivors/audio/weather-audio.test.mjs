import assert from 'node:assert/strict';
import {weatherMix,createWeatherAudio} from './weather-audio.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
const ids=new Set(listPresets().map(a=>a.assetId));
for(const stage of ['training','dead-end','scrap-city','terminal','gridlock','final']){const m=weatherMix(stage,0);assert.ok(ids.has(m.rain));assert.ok(ids.has(m.bed));assert.ok(weatherMix(stage,24).rainGain>m.rainGain)}
assert.ok(weatherMix('final',0).rainGain>weatherMix('training',0).rainGain);
const param=()=>({value:0,setTargetAtTime(v){this.value=v}});const ctx={currentTime:1,createGain:()=>({gain:param(),connect(){},disconnect(){}}),createBufferSource(){return {playbackRate:param(),connect(){},disconnect(){},start(){},stop(){this.onended?.()}}}};
const w=createWeatherAudio(ctx,{},id=>ids.has(id)?{}:null),s={rules:{stage:'final'},p:{velocity:20},time:18};w.update(s,true);assert.equal(w.stats().loops,3);s.time=19.1;w.update(s,true);assert.equal(w.stats().thunder,true);w.update(s,false);assert.equal(w.stats().loops,0);assert.equal(w.stats().thunder,false);
console.log('Stage weather mapping, motion response, thunder cadence and cleanup passed');
