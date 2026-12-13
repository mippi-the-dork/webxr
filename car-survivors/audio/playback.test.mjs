import assert from 'node:assert/strict';
import {createPlayback} from './playback.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
const assets=listPresets(),cached=new Map(),pending=[];
const r={peek:p=>cached.get(p),request(p){pending.push(p);return Promise.resolve()},stats:()=>({}),close(){}};
const sources=[];const node=()=>({connect(){},disconnect(){},gain:{value:0},pan:{value:0}});
const ctx={state:'running',currentTime:1,createBuffer:()=>({copyToChannel(){}}),createGain:node,createStereoPanner:node,createBufferSource(){const s={...node(),start(){},stop(){this.stopped=true}};sources.push(s);return s}};
const p=createPlayback(ctx,{effects:node()},{renderer:r,maxVoices:1,maxBuffers:4096});
assert.equal(p.play('oil'),'fallback');assert.equal(p.play('gun'),'fallback');assert.equal(pending.length,2);assert.ok(pending.some(path=>path.includes('wpn_acid_spray')));assert.ok(pending.some(path=>path.includes('wpn_machine_gun')));
function fill(id){for(const a of assets.filter(a=>a.assetId===id))cached.set(a.relPath,{channels:[new Float32Array(64)]})}
fill('wpn_machine_gun');fill('player_damage_light');
assert.equal(p.play('gun'),'played');assert.equal(p.play('gun'),'suppressed');ctx.currentTime+=1;assert.equal(p.play('gun'),'suppressed');assert.equal(p.play('damage'),'played');assert.ok(sources[0].stopped);assert.equal(p.stats().stolen,1);assert.equal(p.stats().active,1);p.stopAll();assert.equal(p.stats().active,0);p.close();assert.equal(p.stats().bytes,0);
console.log('Playback fallback, concurrency, priority stealing, cooldown and cleanup passed');
