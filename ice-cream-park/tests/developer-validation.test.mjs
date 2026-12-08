import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import {referenceGame,runReference,validateReferences,frameMonitor,diagnosticSnapshot,debugRate} from '../developer-tools.mjs';
import {fresh,build,sell,move,upgrade,undoSell,step,start,stop,layoutSnapshot,restoreLayout,boardFor,canPlace,machineCost,orderFor,TYPES,patternOptions} from '../sim.mjs';
import {saveViewHandoff,takeViewHandoff} from '../view-mode.mjs';
import {loadProgress,resume,checkpoint} from '../progression.mjs';
const plans={campaign:JSON.parse(fs.readFileSync(new URL('./solutions.json',import.meta.url))),bonus:JSON.parse(fs.readFileSync(new URL('./bonus-solutions.json',import.meta.url)))};
test('reference audit completes and reloads all 80 orders without synthetic medals',async()=>{
 const report=await validateReferences(plans);
 assert.deepEqual(report.failures,[]);assert.equal(report.checked,80);assert.equal(report.cones,349);
 assert.deepEqual(report.progress,{campaign:{passed:50,mastery:50,gold:0},bonus:{passed:30,mastery:30,gold:0},goldParks:0});
 const partial=await validateReferences(plans,{cancelled:()=>true});assert.equal(partial.cancelled,true);assert.equal(partial.checked,0);
 const broken=await validateReferences({...plans,campaign:{}});assert.equal(broken.checked,0);assert.equal(broken.failures[0].wave,0);
});
test('all debug replays preserve actual 60 Hz outcomes under accelerated chunks',()=>{
 for(let wave=0;wave<80;wave++){
  const a=runReference(referenceGame(wave,plans),1/60),b=runReference(referenceGame(wave,plans),.25);
  assert.equal(a.phase,b.phase);assert.equal(a.correct,orderFor(a).count);assert.deepEqual(a.results,b.results,'wave '+wave);
  assert.ok(Math.abs(a.time-b.time)<1e-6);assert.equal(a.credits,b.credits);
 }
});
test('seeded mixed editing and production stress across campaign and bonus',()=>{
 const coverage={};const hit=k=>coverage[k]=(coverage[k]||0)+1;
 for(let wave=0;wave<80;wave++){
  let seed=0x7fe32+wave;const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/2**32*n);};
  const g=referenceGame(wave,plans),board=boardFor(g),fixed=g.machines.map(m=>m?.fixed?m:null),undo=[],redo=[];
  let budget=g.credits+machineCost(g);
  for(let i=0;i<200;i++){
   const actions=['build','sell','move','upgrade','undoSell','step','step','start','stop','undo','redo','handoff'];
   const action=actions[random(actions.length)],id=random(g.machines.length),owned=g.machines.map((m,j)=>m&&!m.fixed?j:-1).filter(j=>j>=0),lots=board.tiles.filter(t=>canPlace(g,t.id)),target=lots[random(lots.length)]?.id??id,from=owned[random(owned.length)]??id,type=Object.keys(TYPES)[random(Object.keys(TYPES).length)],planning=['plan','failed'].includes(g.phase),before=planning?layoutSnapshot(g):null;
   let changed=false;
   if(action==='build')changed=build(g,target,type,random(3)?'area':patternOptions(type)[random(5)]);
   if(action==='sell')changed=sell(g,from);
   if(action==='move')changed=move(g,from,target);
   if(action==='upgrade'&&g.machines[from])changed=upgrade(g,from,patternOptions(g.machines[from].type)[random(5)]);
   if(action==='undoSell')changed=undoSell(g);
   if(changed){hit(action);if(before){undo.push(before);redo.length=0;}}
   if(action==='start'&&start(g)){hit('start');}
   if(action==='stop'&&stop(g)){hit('stop');}
   if(action==='step'){const phase=g.phase;step(g,[1/60,.25,1,4][random(4)]);if(phase==='run'&&['complete','won'].includes(g.phase))budget++;hit('step');}
   if(planning&&action==='undo'&&undo.length){redo.push(before);assert.ok(restoreLayout(g,undo.pop()));hit('undo');}
   if(planning&&action==='redo'&&redo.length){undo.push(before);assert.ok(restoreLayout(g,redo.pop()));hit('redo');}
   if(action==='handoff'){const storage={data:null,setItem(k,v){this.data=v;},getItem(){return this.data;},removeItem(){this.data=null;}};
    const allowed=saveViewHandoff(storage,'2d',{game:g,debugSession:true,mult:16},10);assert.equal(allowed,g.phase!=='run');if(allowed){const handoff=takeViewHandoff(storage,'2d',11);assert.deepEqual(handoff.game,g);assert.equal(handoff.mult,16);hit('handoff');}}
   assert.equal(g.credits+machineCost(g),budget,'budget wave '+wave);assert.ok(g.credits>=0);assert.ok(Number.isFinite(g.time)&&Number.isFinite(g.beatTime));
   const ids=g.machines.filter(Boolean).map(m=>m.uid);assert.equal(new Set(ids).size,ids.length);
   for(let j=0;j<g.machines.length;j++){const m=g.machines[j];if(fixed[j])assert.deepEqual(m,fixed[j]);else if(m)assert.equal(board.tiles[j].kind,'empty');}
   assert.equal(g.correct+g.failed,g.results.length);const cones=[...g.carriers,...g.results].map(c=>c.id);assert.equal(new Set(cones).size,cones.length);
   if(['complete','won'].includes(g.phase))break;
  }
 }
 for(const k of ['build','sell','move','upgrade','undoSell','start','stop','step','undo','redo','handoff'])assert.ok(coverage[k]>0,k);
 console.log('Successful mixed actions:',coverage);
});
test('frame stats, safe diagnostics, and bounded debug speed',()=>{
 const f=frameMonitor(3);for(const ms of [500,10,20,30,NaN,0])f.add(ms);
 assert.deepEqual(f.stats(),{frames:3,fps:50,averageMs:20,p95Ms:30});
 f.clear();assert.equal(f.stats().fps,null);assert.equal(debugRate(16),16);assert.equal(debugRate(1000),1);
 const g=fresh(),d=diagnosticSnapshot(g,{render:{calls:3,triangles:70,secret:'do not export'},progress:loadProgress(null)});
 assert.equal(d.render.calls,3);assert.equal(d.render.secret,undefined);assert.equal(d.order.wave,0);assert.equal(d.progress.campaign.passed,0);assert.ok(!('machines'in d.order));
});
test('invalid and unavailable saves recover to playable fresh order',()=>{
 for(const value of [null,'{','null','{"version":2}','{"version":3,"unlocked":999,"records":{}}']){
  const p=loadProgress({getItem(){return value;}});assert.equal(p.unlocked,0);assert.equal(resume(p).wave,0);
 }
 const p=loadProgress(null);p.unlocked=6;const g=referenceGame(6,plans);checkpoint(p,g);
 for(const corrupt of [
  c=>{c.layout.machines=[];},
  c=>{c.layout.credits='bad';},
  c=>{c.layout.machines.find(Boolean).type='unknown';},
  c=>{c.pulse=-1;},
  c=>{c.phase='complete';c.results=null;}
 ]){
  const copy=structuredClone(p);corrupt(copy.checkpoint);const recovered=resume(copy);assert.equal(recovered.wave,0);assert.equal(copy.unlocked,6);assert.ok(start(recovered));
 }
 const valid=resume(p);assert.equal(valid.wave,6);assert.equal(valid.credits,g.credits);
});
test('validation controls are developer-only and isolate gameplay modifications',()=>{
 const src=fs.readFileSync(new URL('../main.mjs',import.meta.url),'utf8'),html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/id="debug-perf"[^>]*hidden/);
 assert.match(src,/debugSession=true;mult=debugRate/);
 assert.match(src,/debugSession=true;debugReplaceGame\(replay\)/);
 for(const action of ['money','retry','step'])assert.match(src,new RegExp("action==='"+action+"'[^\\n]*debugSession=true"));
 assert.match(src,/cancelled:\(\)=>!active\(\)/);
 assert.match(src,/if\(!debugSession&&mult>4\)mult=1/);
});
