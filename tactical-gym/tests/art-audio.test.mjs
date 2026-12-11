import test from 'node:test';
import assert from 'node:assert/strict';
import {CLASS_ART,CARDINALS,terrainArt,tokenArt} from '../art.mjs';
import {SOUND_KEY,SOUNDS,soundPlan,createAudio} from '../audio.mjs';
import {fixture,act,unit,copy,CLASSES,DIRS,SAVE_KEY} from '../sim.mjs';
import {combatCues,lessonState} from '../presentation.mjs';
test('each archetype has distinct silhouette/icon and roles preserve their class',()=>{
 assert.deepEqual(Object.keys(CLASS_ART).sort(),Object.keys(CLASSES).sort());
 assert.equal(new Set(Object.values(CLASS_ART).map(x=>x.shape)).size,5);
 assert.equal(new Set(Object.values(CLASS_ART).map(x=>x.icon)).size,5);
 assert.equal(tokenArt({kind:'bulwark',role:'sentinel'}).letter,'S');assert.equal(tokenArt({kind:'marksman',role:'skirmisher'}).letter,'K');
});
test('cardinal markers match exact simulation direction vectors and sit outside the grid',()=>{
 for(const d of CARDINALS){assert.deepEqual([Math.sign(d.x),Math.sign(d.z)],DIRS[d.face]);assert.ok(Math.abs(d.x)>3.5||Math.abs(d.z)>3.5);}
 assert.equal(new Set(CARDINALS.map(d=>d.label)).size,4);
});
test('terrain heights have distinct cap colors with invariant water identity',()=>{
 for(const parity of [0,1]){
  const styles=[0,1,2].map(h=>terrainArt(h,'grass',parity));
  assert.equal(new Set(styles.map(s=>s.cap)).size,3);
  assert.equal(new Set([0,1,2].map(h=>terrainArt(h,'water',parity).cap)).size,1);
 }
});
test('lethal shove retains visual displacement and schedules fall and victory cues',()=>{
 const s=lessonState('lesson-shove'),before=copy(s);s.events=[];assert.ok(act(s,'v','shove',unit(s,'b').pos).ok);
 const cues=combatCues(before,s,s.events);assert.equal(cues.moves[0].fallen,true);assert.equal(cues.moves[0].pushed,true);assert.equal(cues.outcome,'victory');
 assert.deepEqual(soundPlan(cues,s.events).map(x=>x.id),['strike','fall','victory']);
});
test('shot sounds lead the delayed impact; state is not mutated',()=>{
 const s=fixture('ridge');act(s,'g','raise',unit(s,'r').pos);const before=copy(s);s.events=[];act(s,'r','shoot',unit(s,'m').pos);const after=copy(s);
 const plan=soundPlan(combatCues(before,s,s.events),s.events);assert.deepEqual(plan.map(p=>p.id),['shot','impact']);assert.ok(plan[1].at>plan[0].at);assert.deepEqual(s,after);
 assert.notEqual(SOUND_KEY,SAVE_KEY);assert.ok(Object.values(SOUNDS).every(x=>x.gain>0&&x.gain<.2&&x.length<=.4));
});
test('audio requires unlock, caps voices, mutes scheduled sources, and can resume without creating a second context',async()=>{
 const stats={contexts:0,starts:0,stops:0,resumes:0};
 const parameter=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});
 const node=()=>({connect(){},disconnect(){},gain:parameter(),frequency:parameter(),start(){stats.starts++;},stop(){stats.stops++;}});
 const ctx={state:'suspended',sampleRate:100,currentTime:0,destination:{},createGain:node,createBuffer:()=>({getChannelData:()=>new Float32Array(30)}),createBufferSource:node,createBiquadFilter:node,createOscillator:node,async resume(){stats.resumes++;this.state='running';},async suspend(){this.state='suspended';}};
 const a=createAudio({contextFactory:()=>{stats.contexts++;return ctx;}});
 a.play([{id:'move',at:0}]);assert.equal(stats.starts,0);assert.ok(await a.unlock());assert.equal(stats.contexts,1);
 a.play(Array.from({length:25},(_,i)=>({id:'move',at:i*.06})));assert.equal(stats.starts,16);a.setEnabled(false);assert.equal(stats.stops,32);
 a.play([{id:'strike',at:0}]);assert.equal(stats.starts,16);assert.equal(await a.unlock(),false);
 a.setEnabled(true);assert.ok(await a.unlock());a.play([{id:'fall',at:0}]);assert.equal(stats.starts,17);a.suspend();assert.equal(ctx.state,'suspended');await a.unlock();assert.equal(stats.contexts,1);assert.equal(stats.resumes,2);
});
