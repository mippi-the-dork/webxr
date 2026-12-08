import test from 'node:test';
import assert from 'node:assert/strict';
import {DEBUG_PROGRESS_PRESETS,makeDebugProgress,debugProgressSummary,isDebugProgressPreset} from '../debug-progress.mjs';
import {bonusUnlocked,canSelectOrder,resume,record,saveProgress,loadProgress,SAVE_KEY} from '../progression.mjs?v=20261208-25';
import {canCreate} from '../creative-core.mjs';
import {goldMastery,levelGold} from '../mastery-benchmarks.mjs?v=20261208-25';
import {orderFor,need,mastery} from '../sim.mjs?v=20261208-25';
import {saveViewHandoff,takeViewHandoff} from '../view-mode.mjs';
import {readFileSync} from 'node:fs';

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
 for(const p of DEBUG_PROGRESS_PRESETS){const {progress,game}=makeDebugProgress(p.id),{campaign:c,bonus:b,goldParks}=debugProgressSummary(progress),e=expectations[p.id];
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
test('synthetic presets and view handoff do not mutate persisted progression',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const saved=makeDebugProgress('halfway').progress;saveProgress(storage,saved);const original=storage.getItem(SAVE_KEY);
 const a=makeDebugProgress('everything'),b=makeDebugProgress('everything');a.progress.records[0].gold=false;assert.equal(b.progress.records[0].gold,true);
 record(a.progress,a.game);assert.equal(storage.getItem(SAVE_KEY),original);assert.deepEqual(loadProgress(storage),saved);
 const target='https://example.test/game?view=2d';assert.ok(saveViewHandoff(storage,target,{game:a.game,debugSession:true,debugProgressMode:'everything',debugProgressData:a.progress,debugSavedProgress:saved},1));
 const h=takeViewHandoff(storage,target,2);assert.equal(h.debugProgressMode,'everything');assert.deepEqual(h.debugProgressData,a.progress);assert.deepEqual(h.debugSavedProgress,saved);assert.equal(storage.getItem(SAVE_KEY),original);
});
test('the production UI guards saved records and keeps presets active across order selection',()=>{
 const main=readFileSync(new URL('../main.mjs',import.meta.url),'utf8');
 assert.match(main,/const persist=\(\)=>\{if\(practiceSession\|\|testOriginal\|\|debugSession\|\|debugProgressMode\)return/);
 assert.match(main,/debugSession=!!debugProgressMode;if\(!debugSession&&mult>4\)mult=1;hintStep=0;game=/);
 assert.match(main,/debugProgressData:debugProgressMode\?progressData:null,debugSavedProgress/);
 assert.match(main,/debugSavedProgress\?\?loadProgress\(storage\)/);
 assert.match(main,/if\(debugSession\)\{applyDebugProgress\('fresh'\)/);
});
