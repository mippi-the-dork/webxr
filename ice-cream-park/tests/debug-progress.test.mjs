import test from 'node:test';
import assert from 'node:assert/strict';
import {DEBUG_PROGRESS_PRESETS,makeDebugProgress,debugProgressSummary,isDebugProgressPreset,saveProgressPreset} from '../debug-progress.mjs';
import {bonusUnlocked,canSelectOrder,resume,record,checkpoint,saveProgress,loadProgress,SAVE_KEY} from '../progression.mjs?v=20261208-25';
import {canCreate} from '../creative-core.mjs';
import {goldMastery,levelGold} from '../mastery-benchmarks.mjs?v=20261208-25';
import {orderFor,need,mastery,layoutSnapshot} from '../sim.mjs?v=20261208-25';
import {saveViewHandoff,takeViewHandoff} from '../view-mode.mjs';
import {readFileSync} from 'node:fs';
import {prepareProgressPreset,referenceGame,runReference} from '../developer-tools.mjs';
import {loadControlGuide} from '../controls-guide.mjs';
import {loadModifiers,lessonsThrough} from '../modifier-guide.mjs';
const plans={campaign:JSON.parse(readFileSync(new URL('./solutions.json',import.meta.url))),bonus:JSON.parse(readFileSync(new URL('./bonus-solutions.json',import.meta.url)))};
const make=id=>prepareProgressPreset(id,plans);
const store=()=>{const map=new Map();return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k),keys:()=>[...map.keys()]};};

const expectations={
 fresh:[0,0,0,0,0,0,0,0,0],halfway:[25,0,0,0,0,0,0,25,25],unlocked:[0,0,0,0,0,0,0,0,49],
 campaign:[50,0,0,0,0,0,0,49,49],
 'campaign-mastery':[50,50,0,0,0,0,0,49,49],
 'campaign-gold':[50,0,50,0,0,0,10,49,49],
 bonus:[50,0,0,30,0,0,0,79,49],
 'all-mastery':[50,50,0,30,30,0,0,79,49],
 everything:[50,50,50,30,30,30,10,79,49]
};
test('all progression presets populate actual records and unlock logic independently',()=>{
 assert.equal(DEBUG_PROGRESS_PRESETS.length,Object.keys(expectations).length);
 for(const p of DEBUG_PROGRESS_PRESETS){const {progress,game}=make(p.id),{campaign:c,bonus:b,goldParks}=debugProgressSummary(progress),e=expectations[p.id];
  assert.deepEqual([c.passed,c.mastery,c.gold,b.passed,b.mastery,b.gold,goldParks,game.wave,progress.unlocked],e,p.id);
  assert.equal(bonusUnlocked(progress),c.passed===50);assert.equal(canCreate(progress),c.passed===50);assert.equal(canSelectOrder(progress,79),c.passed===50);
  assert.equal(canSelectOrder(progress,49),progress.unlocked===49);assert.ok(canSelectOrder(progress,game.wave));
  assert.equal(Array.from({length:10},(_,i)=>levelGold(progress.records,i)).filter(Boolean).length,goldParks);
  assert.equal(game.phase,c.passed===50?'won':'plan');
  if(game.phase==='won'){const w=orderFor(game);assert.ok(game.correct>=need(w));assert.equal(game.results.length,w.count);assert.equal(game.correct,game.results.filter(r=>r.ok).length);assert.equal(goldMastery(game),progress.records[game.wave].gold);assert.deepEqual(mastery(game),progress.records[game.wave]);}
  const restored=resume(progress);assert.equal(restored.phase,game.phase);assert.equal(restored.wave,game.wave);assert.equal(goldMastery(restored),goldMastery(game));
 }
 assert.equal(isDebugProgressPreset('unknown'),false);assert.throws(()=>makeDebugProgress('unknown'),RangeError);
});
test('every preset is saved in the ordinary format and survives refresh, view changes and further play',()=>{
 const storage=store(),initial=make('halfway');
 saveProgress(storage,initial.progress);
 for(const {id} of DEBUG_PROGRESS_PRESETS){
  const prepared=make(id);assert.ok(saveProgressPreset(storage,id,prepared));
  const saved=loadProgress(storage),restored=resume(saved);
  assert.deepEqual(saved,prepared.progress,id);
  assert.deepEqual(Object.keys(saved).sort(),['checkpoint','records','unlocked','version']);
  assert.deepEqual(layoutSnapshot(restored),layoutSnapshot(prepared.game),id);
  assert.equal(restored.phase,prepared.game.phase);assert.equal(restored.wave,prepared.game.wave);
  assert.equal(restored.score,prepared.game.score);assert.deepEqual(restored.results,prepared.game.results);
  if(restored.phase==='won'){
   assert.ok(restored.machines.some(m=>m&&!m.fixed),id);
   assert.ok(restored.results.every(r=>r.ok&&r.history.length),id);
  }
  const completed=Object.keys(saved.records).length;
  assert.equal(loadControlGuide(storage).standard,completed>0);
  assert.deepEqual(loadModifiers(storage),completed?lessonsThrough(Math.min(49,completed-1)):[]);
  const target='https://example.test/game?view=2d';
  assert.ok(saveViewHandoff(storage,target,{game:restored,debugSession:false,mult:1},1));
  const h=takeViewHandoff(storage,target,2);assert.equal(h.debugSession,false);assert.deepEqual(h.game,restored);
  assert.deepEqual(loadProgress(storage),saved);
 }
 // Continue a half-completed campaign using only the ordinary gameplay and save APIs.
 assert.ok(saveProgressPreset(storage,'halfway',make('halfway')));
 let p=loadProgress(storage),g=resume(p);g=runReference(referenceGame(g.wave,plans,g),.25);
 record(p,g);checkpoint(p,g);assert.ok(saveProgress(storage,p));
 p=loadProgress(storage);assert.equal(p.unlocked,26);assert.ok(p.records[25]);assert.equal(resume(p).phase,'complete');
 // A failed persistent write must not leave a different in-memory or stored state.
 const before=storage.getItem(SAVE_KEY),broken={...storage,setItem(){throw Error('storage blocked');}};
 assert.equal(saveProgressPreset(broken,'everything',make('everything')),false);
 assert.equal(storage.getItem(SAVE_KEY),before);
});
test('the UI uses the normal save/reload route without a progression-mode flag or creator access bypass',()=>{
 const main=readFileSync(new URL('../main.mjs',import.meta.url),'utf8');
 assert.match(main,/const persist=\(\)=>\{if\(practiceSession\|\|testOriginal\|\|debugSession\)return/);
 assert.doesNotMatch(main,/debugProgressMode|debugSavedProgress|debugProgressData/);
 assert.match(main,/debugSession=false;if\(!debugSession&&mult>4\)mult=1;hintStep=0;game=/);
 assert.match(main,/if\(!saveProgressPreset\(storage,id,prepared\)\)/);
 assert.match(main,/tabStorage\?\.removeItem\(ACCESS_KEY\)/);
 assert.match(main,/location.reload\(\);return true;/);
 assert.match(main,/entry.onclick=\(\)=>\{location.href='\.\/creative.html';\}/);
 assert.match(main,/function restoreDebugProgress\(\)\{if\(!debugSession\)return;const p=loadProgress\(storage\)/);
});
test('completed presets require actual simulation data, and separate instances do not share records',()=>{
 assert.throws(()=>makeDebugProgress('everything'),/matching completed reference run/);
 const a=make('everything'),b=make('everything');
 a.progress.records[0].gold=false;assert.equal(b.progress.records[0].gold,true);
});
