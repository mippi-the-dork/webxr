import test from 'node:test';
import assert from 'node:assert/strict';
import {encounterState} from '../hex-encounters.mjs';
import {compactCandidate,tunedCompactCandidate,irregularCandidate,tunedIrregularCandidate,largeCandidate,tunedLargeCandidate} from '../hex-spatial-candidates.mjs';
import {act,targets,unitActions,beginEnemy,enemyAction,unit,copy,validState} from '../hex-combat.mjs';

const heroes=['v','r','g'];
const cases=[
 ['ironbridge','bridge',irregularCandidate,tunedIrregularCandidate],
 ['stormcourt','court',largeCandidate,tunedLargeCandidate],
 ['outerwatch','watch',largeCandidate,tunedLargeCandidate],
 ['farhaven','haven',largeCandidate,tunedLargeCandidate],
 ['refuge','refuge',compactCandidate,tunedCompactCandidate],
 ['threepaths','paths',irregularCandidate,tunedIrregularCandidate]
];
const profiles=[{name:'full-base',hp:{v:12,r:8,g:9}},{name:'injured-base',hp:{v:8,r:5,g:6}}];
const health=s=>heroes.map(id=>unit(s,id).hp);
const sum=a=>a.reduce((n,x)=>n+x,0);
const enemyHP=s=>sum(s.units.filter(u=>u.team==='enemy').map(u=>u.hp));
function phase(s){
 const next=copy(s);
 if(!next.outcome){
  assert.ok(beginEnemy(next));
  for(let i=0;next.phase==='enemy'&&!next.outcome;i++){assert.ok(i<100,'enemy phase must terminate');enemyAction(next);}
 }
 assert.ok(validState(next));
 return {hp:health(next),enemyHP:enemyHP(next),outcome:next.outcome??null};
}
// Exclude presentation and undo history, but retain combat state for outcome deduplication.
function signature(s){const {events,undo,stats,...mechanical}=s;return JSON.stringify(mechanical);}
function inspect(s){
 assert.ok(validState(s));
 const original=JSON.stringify(s),startHP=health(s),startEnemy=enemyHP(s),idle=phase(s),seen=new Set();
 const idleLoss=sum(startHP)-sum(idle.hp);
 const rows=Object.fromEntries(heroes.map(id=>[id,{legal:0,distinct:0,movement:new Set(),terrain:new Set(),damage:0,objective:new Set(),safer:0,protects:0,casualtyAvoidance:0,bestHP:sum(idle.hp)}]));
 let distinct=0,safer=0,casualtyAvoidance=0,terminalWins=0,terminalLosses=0;
 const best=[];
 for(const id of heroes){
  const row=rows[id],idx=heroes.indexOf(id);
  for(const action of unitActions(s,id))for(const target of targets(s,id,action)){
   row.legal++;
   const next=copy(s);assert.ok(act(next,id,action,target).ok);
   if(['move','reposition','climb','leap','dash'].includes(action))row.movement.add(unit(next,id).pos);
   if(next.tiles.some((t,i)=>t.h!==s.tiles[i].h||t.surface!==s.tiles[i].surface||t.wall!==s.tiles[i].wall))row.terrain.add(target);
   if(enemyHP(next)<startEnemy)row.damage++;
   if(s.objective?.zone?.includes(unit(next,id).pos)&&unit(next,id).pos!==unit(s,id).pos)row.objective.add(unit(next,id).pos);
   const key=id+':'+signature(next);if(seen.has(key))continue;seen.add(key);row.distinct++;distinct++;
   const result=phase(next),hp=sum(result.hp);
   if(result.outcome==='victory')terminalWins++;if(result.outcome==='defeat')terminalLosses++;
   if(result.outcome==='defeat')continue;
   if(hp>sum(idle.hp)){row.safer++;safer++;}
   if(result.hp[idx]>idle.hp[idx]&&hp>=sum(idle.hp))row.protects++;
   if(idle.hp.some((h,i)=>startHP[i]>0&&h===0&&result.hp[i]>0)){row.casualtyAvoidance++;casualtyAvoidance++;}
   row.bestHP=Math.max(row.bestHP,hp);best.push({id,action,target:s.tiles[target].coord,hp:result.hp,enemyHP:result.enemyHP,outcome:result.outcome});
  }
 }
 assert.equal(JSON.stringify(s),original,'diagnostic must not mutate opening state');
 return {tiles:s.tiles.length,objective:s.objective?.kind??'elimination',limit:s.objective?.limit??null,composition:s.units.filter(u=>u.team==='enemy').map(u=>[u.kind,u.role??null,u.hp]),startHP,idleHP:idle.hp,idleLoss,idleOutcome:idle.outcome,distinct,safer,casualtyAvoidance,terminalWins,terminalLosses,heroes:Object.fromEntries(Object.entries(rows).map(([id,r])=>[id,{...r,movement:r.movement.size,terrain:r.terrain.size,objective:r.objective.size}])),best:best.sort((a,b)=>sum(b.hp)-sum(a.hp)||a.enemyHP-b.enemyHP).slice(0,3)};
}
test('E6B matched opening threat and tactical agency diagnostic',()=>{
 let count=0;
 for(const [id,key,initial,tuned] of cases)for(const p of profiles){
  const variants={production:()=>encounterState(id,p.hp,[],11),historical:()=>encounterState(id,p.hp,[],10),initial:()=>initial(key,p.hp,[]),tuned:()=>tuned(key,p.hp,[])};
  for(const [variant,make] of Object.entries(variants)){
   const row={id,profile:p.name,variant,...inspect(make())};
   console.log('S05_E6B '+JSON.stringify(row));count++;
  }
 }
 assert.equal(count,48);
});

 // Bounded two-action search: retain diverse first actions by actor and action family.
 // Survival takes precedence over aggregate HP; this is not an exhaustive turn solver.
function openingChoices(s){
 const choices=[];
 for(const id of heroes)for(const action of unitActions(s,id))for(const target of targets(s,id,action)){
  const next=copy(s);assert.ok(act(next,id,action,target).ok);
  const result=phase(next);
  choices.push({next,result,trace:[{id,action,target}]});
 }
 return choices;
}
const living=r=>r.hp.filter(h=>h>0).length;
const compare=(a,b)=>Number(a.result.outcome==='defeat')-Number(b.result.outcome==='defeat')||living(b.result)-living(a.result)||sum(b.result.hp)-sum(a.result.hp)||a.result.enemyHP-b.result.enemyHP;
test('E6B4 bounded cooperative opening diagnostic',()=>{
 for(const [id,key,initial,tuned] of cases.filter(c=>['ironbridge','stormcourt','refuge','threepaths'].includes(c[0])))for(const p of profiles){
  for(const [variant,make] of Object.entries({production:()=>encounterState(id,p.hp,[],11),tuned:()=>tuned(key,p.hp,[])})){
   const s=make(),original=JSON.stringify(s),idle=phase(s),first=openingChoices(s).sort(compare);
   assert.ok(first.length);
   const groups=new Map(),selected=[];
   for(const x of first){const a=x.trace[0],k=a.id+':'+a.action,n=groups.get(k)??0;if(n>=2)continue;groups.set(k,n+1);selected.push(x);if(selected.length===18)break;}
   const second=[];
   for(const x of selected)if(!x.next.outcome){
    for(const y of openingChoices(x.next))second.push({...y,trace:[...x.trace,...y.trace]});
   }
   const results=[...first,...second].sort(compare);
   const allAlive=results.filter(x=>living(x.result)===3&&x.result.outcome!=='defeat');
   const best=results[0];
   const family=x=>x.trace.map(a=>a.id+':'+a.action).sort().join('|');
   const distinctFamilies=new Set(allAlive.map(family));
   const alternatives={crossHero:allAlive.filter(x=>new Set(x.trace.map(a=>a.id)).size>1),terrain:allAlive.filter(x=>x.trace.some(a=>['raise','lower'].includes(a.action))),noShoot:allAlive.filter(x=>x.trace.every(a=>a.action!=='shoot')),noDoubleShoot:allAlive.filter(x=>!(x.trace.length===2&&x.trace.every(a=>a.id==='r'&&a.action==='shoot')))};
   const report=Object.fromEntries(Object.entries(alternatives).map(([k,group])=>[k,{count:group.length,families:new Set(group.map(family)).size,best:group.length?{result:group[0].result,trace:group[0].trace}:null}]));
   for(const group of Object.values(alternatives))if(group.length){const candidate=group[0],check=copy(s);for(const a of candidate.trace)assert.ok(act(check,a.id,a.action,a.target).ok);assert.deepEqual(phase(check),candidate.result);}
   console.log('S05_E6B5 '+JSON.stringify({id,profile:p.name,variant,allAliveFamilies:distinctFamilies.size,alternatives:report}));
   const replay=copy(s);for(const a of best.trace)assert.ok(act(replay,a.id,a.action,a.target).ok);
   assert.deepEqual(phase(replay),best.result);
   assert.equal(JSON.stringify(s),original);
   console.log('S05_E6B4 '+JSON.stringify({id,profile:p.name,variant,idle,first: {count:first.length,best:first[0].result,allAlive:first.filter(x=>living(x.result)===3&&x.result.outcome!=='defeat').length},secondCount:second.length,expandedFirst:selected.length,allAlive:allAlive.length,best:{result:best.result,trace:best.trace}}));
  }
 }
});

test('E6C3 Refuge matched opening combat experiment',async()=>{
 const {REFUGE_EXPERIMENTS,refugeExperiment}=await import('../hex-refuge-experiments.mjs');
 for(const variant of REFUGE_EXPERIMENTS)for(const p of profiles){
  const s=refugeExperiment(variant,p.hp),original=JSON.stringify(s),idle=phase(s);
  const first=openingChoices(s).sort(compare),selected=[],groups=new Map();
  for(const x of first){const a=x.trace[0],k=a.id+':'+a.action,n=groups.get(k)??0;if(n>=2)continue;groups.set(k,n+1);selected.push(x);if(selected.length===18)break;}
  const second=[];
  for(const x of selected)if(!x.next.outcome)for(const y of openingChoices(x.next))second.push({...y,trace:[...x.trace,...y.trace]});
  const results=[...first,...second].sort(compare),allAlive=results.filter(x=>living(x.result)===3&&x.result.outcome!=='defeat');
  const family=x=>x.trace.map(a=>a.id+':'+a.action).sort().join('|');
  const subsets={allAlive,crossHero:allAlive.filter(x=>new Set(x.trace.map(a=>a.id)).size>1),terrain:allAlive.filter(x=>x.trace.some(a=>['raise','lower'].includes(a.action))),noShoot:allAlive.filter(x=>x.trace.every(a=>a.action!=='shoot'))};
  const report=Object.fromEntries(Object.entries(subsets).map(([k,g])=>[k,{count:g.length,families:new Set(g.map(family)).size,best:g.length?{result:g[0].result,trace:g[0].trace}:null}]));
  for(const group of Object.values(subsets))if(group.length){const candidate=group[0],check=copy(s);for(const a of candidate.trace)assert.ok(act(check,a.id,a.action,a.target).ok);assert.deepEqual(phase(check),candidate.result);}
  assert.equal(JSON.stringify(s),original);
  console.log('S05_E6C3 '+JSON.stringify({variant,profile:p.name,idle,firstCount:first.length,secondCount:second.length,expandedFirst:selected.length,report}));
 }
});

test('E6D7 Iron Bridge matched opening composition and elevation diagnostic',async()=>{
 const {IRREGULAR_CANDIDATES}=await import('../hex-spatial-candidates.mjs');
 for(const p of profiles)for(const variant of ['production','initial','step','composition','step-composition']){
  const layout=structuredClone(IRREGULAR_CANDIDATES.bridge.layout);
  if(variant.includes('step'))layout.h.push([3,0,1]);
  if(variant.includes('composition'))layout.enemies=layout.enemies.map(e=>e[0]==='b2'?['pk',e[1],e[2],8,'pikeman',e[5]]:e);
  const s=variant==='production'?encounterState('ironbridge',p.hp,[],12):encounterState('ironbridge',p.hp,[],12,layout);
  assert.ok(validState(s));const original=JSON.stringify(s);
  const idle=phase(s),first=openingChoices(s).sort(compare),selected=[],groups=new Map();
  for(const x of first){const a=x.trace[0],k=a.id+':'+a.action,n=groups.get(k)??0;if(n>=2)continue;groups.set(k,n+1);selected.push(x);if(selected.length===18)break;}
  const results=[...first];
  for(const x of selected)if(!x.next.outcome)for(const y of openingChoices(x.next))results.push({...y,trace:[...x.trace,...y.trace]});
  results.sort(compare);
  const allAlive=results.filter(x=>living(x.result)===3&&x.result.outcome!=='defeat');
  const family=x=>x.trace.map(a=>a.id+':'+a.action).sort().join('|');
  const subsets={allAlive,crossHero:allAlive.filter(x=>new Set(x.trace.map(a=>a.id)).size>1),terrain:allAlive.filter(x=>x.trace.some(a=>['raise','lower'].includes(a.action))),noShoot:allAlive.filter(x=>x.trace.every(a=>a.action!=='shoot'))};
  const report=Object.fromEntries(Object.entries(subsets).map(([k,g])=>[k,{count:g.length,families:new Set(g.map(family)).size,best:g.length?{result:g[0].result,trace:g[0].trace}:null}]));
  for(const g of Object.values(subsets))if(g.length){const check=copy(s);for(const a of g[0].trace)assert.ok(act(check,a.id,a.action,a.target).ok);assert.deepEqual(phase(check),g[0].result);}
  assert.equal(JSON.stringify(s),original);
  console.log('S05_E6D7 '+JSON.stringify({variant,profile:p.name,idle,firstCount:first.length,expandedFirst:selected.length,total:results.length,report}));
 }
});

test('E6D13 Storm Court matched shared-step opening diagnostic',()=>{
 for(const p of profiles)for(const variant of ['production','step-2-0','step-3-0']){
  const s=encounterState('stormcourt',p.hp,[],12);
  if(variant!=='production'){
   const q=variant==='step-2-0'?2:3;
   const idx=s.coordinates.findIndex(([x,y])=>x===q&&y===0);
   assert.ok(idx>=0&&!s.tiles[idx].wall&&!s.units.some(u=>u.hp>0&&u.pos===idx));
   s.tiles[idx].h=1;
  }
  assert.ok(validState(s));const original=JSON.stringify(s),idle=phase(s);
  const first=openingChoices(s).sort(compare),selected=[],groups=new Map();
  for(const x of first){const a=x.trace[0],k=a.id+':'+a.action,n=groups.get(k)??0;if(n>=2)continue;groups.set(k,n+1);selected.push(x);if(selected.length===18)break;}
  const results=[...first];
  for(const x of selected)if(!x.next.outcome)for(const y of openingChoices(x.next))results.push({...y,trace:[...x.trace,...y.trace]});
  results.sort(compare);
  const allAlive=results.filter(x=>living(x.result)===3&&x.result.outcome!=='defeat');
  const family=x=>x.trace.map(a=>a.id+':'+a.action).sort().join('|');
  const subsets={allAlive,crossHero:allAlive.filter(x=>new Set(x.trace.map(a=>a.id)).size>1),terrain:allAlive.filter(x=>x.trace.some(a=>['raise','lower'].includes(a.action))),noShoot:allAlive.filter(x=>x.trace.every(a=>a.action!=='shoot'))};
  const report=Object.fromEntries(Object.entries(subsets).map(([k,g])=>[k,{count:g.length,families:new Set(g.map(family)).size,best:g.length?{result:g[0].result,trace:g[0].trace}:null}]));
  for(const g of Object.values(subsets))if(g.length){const check=copy(s);for(const a of g[0].trace)assert.ok(act(check,a.id,a.action,a.target).ok);assert.deepEqual(phase(check),g[0].result);}
  assert.equal(JSON.stringify(s),original);
  console.log('S05_E6D13 '+JSON.stringify({variant,profile:p.name,idle,total:results.length,report}));
 }
});
