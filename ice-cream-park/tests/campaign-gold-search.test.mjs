import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh,boardFor,orderFor,TYPES,canBuildPattern,canPlace,placementCost,patternOptions,machineCover,build} from '../sim.mjs';
import {goldMastery,orderBenchmark,levelGold} from '../mastery-benchmarks.mjs';
import {runReference} from '../developer-tools.mjs';

// Bounded static search, independent of the existing reference layouts.
// Never interpret exhaustion of this cap as proof of impossibility.
const CAP=1200;
test('search campaign Gold using strictly cheaper or smaller static layouts',()=>{
 const rows=[],records={};
 for(let wave=0;wave<50;wave++){
  const base=fresh(Math.floor(wave/5));base.wave=wave;base.credits+=wave%5;
  const board=boardFor(base),w=orderFor(base),[costLimit,cartLimit]=orderBenchmark(wave);
  const candidates=[];
  for(const t of board.tiles)if(canPlace(base,t.id))for(const type of Object.keys(TYPES))for(const pattern of ['area',...patternOptions(type)]){
   const cost=placementCost(type,pattern);
   if(cost>costLimit||!canBuildPattern(base,type,pattern)||!machineCover(t.id,{type,pattern},board).length)continue;
   candidates.push({id:t.id,type,pattern,cost});
  }
  // Favor inexpensive layouts and recipe-relevant flavors, but retain all legal types.
  const relevant=new Set([...w.recipe,...(w.inputs||[]).flatMap(i=>i.recipe||w.recipe),'reclaim']);
  candidates.sort((a,b)=>a.cost-b.cost||Number(relevant.has(b.type))-Number(relevant.has(a.type))||a.id-b.id);
  const row={wave,tested:0,gold:null,capped:false};
  function visit(layout,cost){
   if(row.tested>=CAP||row.gold)return;
   if(cost>costLimit||layout.length>cartLimit||cost===costLimit&&layout.length===cartLimit)return;
   const g=structuredClone(base);
   for(const m of layout)if(!build(g,m.id,m.type,m.pattern))return;
   row.tested++;runReference(g,.5);
   if(goldMastery(g)){
    // Confirm a discovery independently at the normal simulation time step.
    const proof=structuredClone(base);for(const m of layout)assert.ok(build(proof,m.id,m.type,m.pattern));
    runReference(proof,1/60);
    if(goldMastery(proof)){row.gold={layout:layout.map(({id,type,pattern})=>({id,type,pattern})),cost:proof.peakCost,carts:proof.peakCarts};records[wave]={gold:true};}
   }
  }
  // Breadth by stand count: examine empty, single-stand, then larger layouts.
  function enumerate(target,start,layout,cost,occupied){
   if(row.gold||row.tested>=CAP)return;
   if(layout.length===target){visit(layout,cost);return;}
   for(let i=start;i<candidates.length;i++){
    const m=candidates[i],next=cost+m.cost;
    if(next>costLimit||occupied.has(m.id)||next===costLimit&&target===cartLimit)continue;
    occupied.add(m.id);layout.push(m);enumerate(target,i+1,layout,next,occupied);layout.pop();occupied.delete(m.id);
    if(row.gold||row.tested>=CAP)return;
   }
  }
  for(let n=0;n<=cartLimit&&!row.gold&&row.tested<CAP;n++)enumerate(n,0,[],0,new Set());
  row.capped=row.tested>=CAP&&!row.gold;rows.push(row);
 }
 const parks=Array.from({length:10},(_,level)=>({level:level+1,demonstrated:levelGold(Object.fromEntries(Array.from({length:5},(_,i)=>[level*5+i,records[level*5+i]||{}])),level)}));
 console.log('Campaign Gold static search:',JSON.stringify({cap:CAP,tested:rows.reduce((n,r)=>n+r.tested,0),parks,rows}));
 assert.equal(rows.length,50);
});
