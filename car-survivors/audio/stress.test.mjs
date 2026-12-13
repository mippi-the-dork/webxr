import assert from 'node:assert/strict';
import {createPlayback} from './playback.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
const presets=listPresets(),pcm={channels:[new Float32Array(256)]},known=new Set(presets.map(a=>a.relPath)),live=new Set();
const renderer={peek:p=>known.has(p)?pcm:null,request:()=>Promise.resolve(pcm),stats:()=>({bytes:1024}),close(){}};
const node=()=>({connect(){},disconnect(){},gain:{value:0},pan:{value:0}});
let allocations=0;const ctx={state:'running',currentTime:0,createBuffer(){allocations++;return {copyToChannel(){}}},createGain:node,createStereoPanner:node,createBufferSource(){return {...node(),start(){live.add(this)},stop(){live.delete(this);this.onended?.()}}}};
const playback=createPlayback(ctx,{effects:node(),interface:node()},{renderer,maxVoices:12,maxBuffers:8192});
const kinds=['gun','rocket','scatter','tesla','wreck','damage','enemy-artillery-warning','pickup','level','crate','ui.confirm','ram','explosion','evolution','sentry-fire'];
for(let i=0;i<30000;i++){ctx.currentTime+=.016;playback.play(kinds[i%kinds.length],.8,0,{bus:i%15===10?'interface':'effects'});if(i%13===0){for(const v of [...live].slice(0,4))v.stop()}if(i%250===0)playback.stopAll();const s=playback.stats();assert.ok(s.active<=12);assert.ok(s.bytes<=8192);assert.ok(live.size<=12)}
playback.stopAll();assert.equal(live.size,0);assert.ok(playback.stats().evictions>0);assert.ok(playback.stats().peakActive<=12);playback.close();assert.equal(playback.stats().bytes,0);console.log('30,000 playback attempts; bounds and cleanup verified', {allocations,...playback.stats()});
