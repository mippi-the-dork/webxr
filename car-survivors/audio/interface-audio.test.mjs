import assert from 'node:assert/strict';
import {uiCue,createInterfaceAudio} from './interface-audio.mjs';
import {resolvePresets} from './event-registry.mjs';
import {listPresets} from '../../shared/procedural-audio/index.mjs';
for(const k of ['confirm','invalid','tab_change','panel_open','panel_close','pause','resume','vehicle_select','toggle_on','toggle_off','purchase','refund','evolution_select','garage_tune','upgrade.select','reroll','banish','skip'])assert.ok(resolvePresets(uiCue(k).key,listPresets()).length,k);
assert.equal(uiCue('unknown'),null);assert.equal(uiCue('invalid').fallback,'invalid');
const ctx={currentTime:0,createGain:()=>({gain:{value:0,setTargetAtTime(){}},connect(){},disconnect(){}}),createBufferSource:()=>({connect(){},disconnect(){},start(){},stop(){this.onended?.()}})};
const a=createInterfaceAudio(ctx,{},()=>({}));a.update('home');assert.equal(a.active,false);a.update('garage');assert.equal(a.active,true);a.update('vehicles');assert.equal(a.active,true);a.update(null);assert.equal(a.active,false);
console.log('Interface cue mapping and garage ambience lifecycle passed');
