import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fresh,boardFor,orderFor,build,canPlace,canBuildPattern,patternOptions,placementCost,TYPES,start,step,sell,move,state} from '../sim.mjs';
import {orderBenchmark,goldMastery} from '../mastery-benchmarks.mjs';
import {runReference} from '../developer-tools.mjs';
const refs=JSON.parse(readFileSync(new URL('./solutions.json',import.meta.url),'utf8'));
const CAP=400;
const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const key=layout=>JSON.stringify(layout.slice().sort((a,b)=>a.id-b.id));
function base(wave){const g=fresh(Math.floor(wave/5));g.wave=wave;g.credits+=wave%5;return g;}
function replay(wave,layout,dt){const g=base(wave);for(const m of layout)if(!build(g,m.id,m.type,m.pattern))return null;return runReference(g,dt);}
test('targeted Gold search: reference-guided multi-edit layouts and timed relocation',()=>{
 const rows=[];
 for(let wave=0;wave<50;wave++){
  if([6,9].includes(Math.floor(wave/5)))continue;
  const g=base(wave),board=boardFor(g),[maxCost,maxCarts]=orderBenchmark(wave),rng=random(wave+151),pick=a=>a[Math.floor(rng()*a.length)];
  const ref=refs[wave],lots=board.tiles.filter(t=>canPlace(g,t.id)).map(t=>t.id);
  const types=Object.keys(TYPES).filter(t=>canBuildPattern(g,t,'area'));
  const options=types.flatMap(type=>['area',...patternOptions(type)].filter(pattern=>canBuildPattern(g,type,pattern)).map(pattern=>({type,pattern})));
  const seen=new Set(),row={wave,staticTrials:0,liveTrials:0,gold:null};
  const cost=l=>l.reduce((n,m)=>n+placementCost(m.type,m.pattern),0);
  const qualifies=l=>cost(l)<=maxCost&&l.length<=maxCarts&&(cost(l)<maxCost||l.length<maxCarts);
  function check(l){if(!qualifies(l)||new Set(l.map(m=>m.id)).size!==l.length)return;const k=key(l);if(seen.has(k))return;seen.add(k);row.staticTrials++;const result=replay(wave,l,.5);if(result&&goldMastery(result)){const proof=replay(wave,l,1/60);if(proof&&goldMastery(proof))row.gold={kind:'static',layout:l,cost:proof.peakCost,carts:proof.peakCarts};}}
  // Start near known functioning combinations; mutations may relocate any distance,
  // replace types or patterns, remove a stand, or combine several changes.
  for(let i=0;i<CAP&&!row.gold;i++){
   const l=ref.map(m=>({...m}));const edits=1+Math.floor(rng()*4);
   for(let j=0;j<edits&&l.length;j++){
    const n=Math.floor(rng()*l.length),m=l[n],op=Math.floor(rng()*4);
    if(op===0)l.splice(n,1);else if(op===1)m.id=pick(lots);else if(op===2)m.pattern=pick(['area',...patternOptions(m.type)].filter(p=>canBuildPattern(g,m.type,p)));else Object.assign(m,pick(options));
   }
   check(l);
  }
  // Reuse one omitted stand's task with a surviving stand of the same flavor.
  // Schedule one legal relocation at a whole simulation second; verify at 60 Hz.
  function live(layout,from,to,at,dt){
   const game=base(wave);for(const m of layout)if(!build(game,m.id,m.type,m.pattern))return null;
   if(!start(game))return null;let moved=false;
   for(let i=0;i<Math.ceil(600/dt)&&game.phase==='run';i++){
    if(!moved&&i>=Math.round(at/dt)){if(!move(game,from,to))return null;moved=true;}
    step(game,dt);
   }
   return moved?game:null;
  }
  for(const omitted of ref){
   if(row.gold)break;
   const layout=ref.filter(m=>m!==omitted);
   if(!qualifies(layout))continue;
   for(const source of layout.filter(m=>m.type===omitted.type&&m.pattern===omitted.pattern)){
    for(let at=1;at<=24&&!row.gold;at++){
     row.liveTrials++;const result=live(layout,source.id,omitted.id,at,.5);
     if(result&&goldMastery(result)){const proof=live(layout,source.id,omitted.id,at,1/60);if(proof&&goldMastery(proof))row.gold={kind:'relocate',layout,move:{from:source.id,to:omitted.id,at},cost:proof.peakCost,carts:proof.peakCarts};}
    }
   }
  }
  rows.push(row);
 }
 assert.equal(rows.length,40);
 console.log('Targeted campaign Gold search:',JSON.stringify({staticTrials:rows.reduce((n,r)=>n+r.staticTrials,0),liveTrials:rows.reduce((n,r)=>n+r.liveTrials,0),discoveries:rows.filter(r=>r.gold),rows}));
});
