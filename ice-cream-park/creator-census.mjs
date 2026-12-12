// Static census: remove only geometrically unreachable patterns. Equivalent
// event signatures carry their physical-layout multiplicity, not one vote.
import {TYPES,boardFor,fresh,customOrderBudget,coneSpec} from './sim.mjs?v=20261208-25';
import {replayOrder} from './creative-core.mjs?v=20261208-36';
import {findLayout} from './creative-solver.mjs?v=20261208-34';
import {censusPlacements,formatSolutionCount,SOLUTION_CAP} from './census-placements.mjs?v=20261208-33';
import {compileCensus} from './census-events.mjs?v=20261208-26';
export const WORKSHOP_SOLUTION_CAP=100000;
export const WORKSHOP_MASTERY_CAP=1000;
const DEFAULT_SOLUTION_CAP=Number(SOLUTION_CAP);
const pause=()=>new Promise(r=>setTimeout(r,0));
const combine=(a,b)=>!a?b:!b?a:9;
function apply(s,e,a){
 s=s.slice(0,Math.max(0,s.length-e.log));
 if(e.drop&&s.length)s=s.slice(0,-1)+String.fromCharCode(s.charCodeAt(s.length-1)|16);
 if(a===8)return s.slice(0,-1);
 if(a&&a!==9&&(s.charCodeAt(s.length-1)&15)!==7&&(a!==7||s.length))return s+String.fromCharCode(a);
 return s;
}
const encode=a=>String.fromCharCode(...a);
// Two bounded, count-only caches. Eviction only costs time, not accuracy.
// Byte estimates include string payload and conservative per-record overhead.
export const CENSUS_CACHE_LIMITS=Object.freeze({frontierBytes:8*1024*1024,reachBytes:4*1024*1024,frontierEntries:24000,reachEntries:16000});
class BoundedMemo{
 constructor(bytes,entries){this.maxBytes=bytes;this.maxEntries=entries;this.map=new Map();this.bytes=0;}
 get(key){return this.map.get(key)?.value;}
 set(key,value){
  if(this.map.has(key))return;
  const size=128+key.length*2;if(size>this.maxBytes)return;
  while(this.map.size>=this.maxEntries||this.bytes+size>this.maxBytes){const first=this.map.keys().next().value;this.bytes-=this.map.get(first).size;this.map.delete(first);}
  this.map.set(key,{value,size});this.bytes+=size;
 }
}
// Beyond the first wrong scoop, only the number of layers and whether the
// top is a cherry matter: all those layers must be removed to match.
function canonical(s,recipe){
 let i=0;while(i<s.length&&s[i]===recipe[i])i++;
 if(i===s.length)return s;
 let r=s.slice(0,i);for(;i<s.length;i++)r+=String.fromCharCode((s.charCodeAt(i)&15)===7?23:10);
 return r;
}
function* frontier(m,mastery,stats,cancel,record,already,witness,CAP){
 const sat=(a,b)=>Math.min(CAP,a+b),mul=(a,b)=>Math.min(CAP,a*b);
 const budget=mastery?Math.min(m.budget,m.par):m.budget,cartLimit=mastery?m.cartPar:m.lots.length;
 const {lots,events,specs}=m,recipes=specs.map(s=>encode(s.recipe)),stacks=specs.map((s,j)=>canonical(encode(s.stack),recipes[j])),total=specs.reduce((n,s)=>n+s.weight,0),need=mastery?total:m.need;
 const acts=events.map(e=>e.fixed),dead='!',chosen=[];
 const cache=new BoundedMemo(CENSUS_CACHE_LIMITS.frontierBytes,CENSUS_CACHE_LIMITS.frontierEntries),reach=new BoundedMemo(CENSUS_CACHE_LIMITS.reachBytes,CENSUS_CACHE_LIMITS.reachEntries);
 stats.caches=[cache,reach];
 // Optimistic feasible future actions, ignoring cart competition and budget.
 const masks=events.map(e=>1<<e.fixed),touch=events.map(()=>0);
 for(const l of lots){const seen=new Set();for(const o of l.opts)if(o.cost<=budget)for(const k of o.ev){seen.add(k);if(!events[k].fixed)masks[k]|=1<<o.type;}for(const k of seen)touch[k]++;}
 for(let k=0;k<events.length;k++)if(touch[k]>=2||touch[k]&&events[k].fixed)masks[k]|=1<<9;
 const next=events.map(()=>events.length),ends=specs.map(()=>events.length),remove=Array(events.length+1).fill(0),add=remove.slice();
 for(let k=events.length-1;k>=0;k--){const j=events[k].j;next[k]=ends[j];ends[j]=k;remove[k]=remove[next[k]]+events[k].log+Number(!!(masks[k]&(1<<8)));add[k]=add[next[k]]+Number(!!(masks[k]&254));}
 function* possible(k,s,j){
  if(++stats.work%128===0)yield;
  stats.reachChecks++;
  if(k===events.length)return s===recipes[j];
  let prefix=0;while(prefix<s.length&&s[prefix]===recipes[j][prefix])prefix++;
  if(s.length-prefix>remove[k]||recipes[j].length-prefix>add[k])return false;
  const key=k+':'+s,hit=reach.get(key);if(hit!==undefined)return hit;
  let ok=false;for(let a=0;a<=9&&!ok;a++)if(masks[k]&(1<<a))ok=yield* possible(next[k],canonical(apply(s,events[k],a),recipes[j]),j);
  reach.set(key,ok);return ok;
 }
 // Prefix multiplicity tracks disjoint physical configurations. Record only
 // finished leaves or completed memo hits, never intermediate partial sums.
 let found=already;
 const report=(count,prefix)=>{found=sat(found,mul(count,prefix));record(found);};
 function* solve(k,i,cost,carts,prefix){
  if(cancel()||found>=CAP)return 0;
  stats.nodes++;if(++stats.work%128===0)yield;
  // Resolve consecutive events in one frame, rather than nesting once per event.
  const oldStacks=stacks.slice();
  while(k<events.length&&(i===lots.length||lots[i].first>k)){
   const j=events[k].j;if(stacks[j]!==dead){stacks[j]=canonical(apply(stacks[j],events[k],acts[k]),recipes[j]);if(!(yield* possible(next[k],stacks[j],j)))stacks[j]=dead;}
   if(specs.reduce((n,s,j)=>n+(stacks[j]!==dead?s.weight:0),0)<need){for(let j=0;j<stacks.length;j++)stacks[j]=oldStacks[j];return 0;}k++;
  }
  let n=0;
  if(i===lots.length){n=Number(specs.reduce((n,s,j)=>n+(stacks[j]===recipes[j]?s.weight:0),0)>=need);if(n){witness?.(chosen);report(n,prefix);}}
  else{
   // Store only changed pending actions that can still affect a live cone.
   let pending='';for(let e=k;e<events.length;e++)if(stacks[events[e].j]!==dead&&acts[e]!==events[e].fixed)pending+=String.fromCharCode(e+1,acts[e]);
   const key=JSON.stringify([i,k,cost,mastery?carts:0,stacks,pending]),hit=cache.get(key);
   if(hit!==undefined){n=hit;if(n)report(n,prefix);}
   else{
    for(const o of lots[i].opts){
     if(cost+o.cost>budget||carts+o.cart>cartLimit)continue;
     const old=o.ev.map(k=>acts[k]);for(const k of o.ev)acts[k]=combine(acts[k],o.type);
     if(witness&&o.cart){const [type,pattern]=o.variants[0];chosen.push([lots[i].id,type,pattern]);}
     n=sat(n,mul(o.weight,yield* solve(k,i+1,cost+o.cost,carts+o.cart,mul(prefix,o.weight))));
     if(witness&&o.cart)chosen.pop();
     for(let t=0;t<o.ev.length;t++)acts[o.ev[t]]=old[t];
     if(n>=CAP||found>=CAP||cancel())break;
    }
    // A globally stopped subtree may be incomplete. Never memoize it.
    if(found<CAP&&!cancel())cache.set(key,n);
   }
  }
  for(let j=0;j<stacks.length;j++)stacks[j]=oldStacks[j];return n;
 }
 yield* solve(0,0,0,0,1);
 return found;
}
export async function countStaticLayoutsLocal(level,index,{limit=Infinity,yieldEvery=20,cancel=()=>false,onProgress=()=>{},frontierOnly=false,progressInterval=150,sliceMs=12,includeExamples=false,quickSearch=false,quickLimit=1800,countCap=DEFAULT_SOLUTION_CAP,masteryCap=countCap}={}){
 const PASS_LIMIT=countCap+1,MASTERY_LIMIT=masteryCap+1;
 const w=level.orders[index],g=fresh(0,level),b=boardFor(g),budget=customOrderBudget(level,index),types=level.machines??Object.keys(TYPES),upgrades=level.upgrades!==false;
 const slots=censusPlacements(b,{types,upgrades,budget});
 const lanes=Array.from({length:w.count},(_,i)=>coneSpec(w,i,'choice')).some(s=>s.route==='choice')?[0,1]:[0];
 let dp=Array(budget+1).fill(0n);dp[0]=1n;
 for(const slot of slots){const next=dp.slice();for(const o of slot.options)for(let cost=o.cost;cost<=budget;cost++)next[cost]+=dp[cost-o.cost];dp=next;}
 const total=dp.reduce((a,n)=>a+n,0n)*BigInt(lanes.length);
 let checked=0,passing=0,mastery=0;
 let lastReport=-Infinity,phase='replay',passingDone=false,masteryDone=false,quickChecked=0,quickDiagnostic=null;
 const examples={passing:null,mastery:null};
 const fullMastery=r=>r.mastery.perfect&&r.mastery.efficient&&r.mastery.compact&&r.mastery.steady;
 function remember(layout,expectMastery=false,verified=null){
  if(!includeExamples)return;
  // Only retain one representative of each kind. Every example must replay
  // successfully in the real simulation, not just the compiled count model.
  if(examples.passing&&(!expectMastery||examples.mastery))return;
  const candidate={lane:lanes.includes(layout.lane)?layout.lane:lanes[0],carts:layout.carts.map(c=>c.slice())};
  const r=verified??replayOrder(level,index,candidate);
  if(!r||expectMastery&&!fullMastery(r))throw Error('Counted layout did not match the game replay');
  const proof={layout:candidate,...r};
  if(!examples.passing)examples.passing=proof;
  if(!examples.mastery&&fullMastery(r))examples.mastery=proof;
 }
 const currentCounts=()=>({passing:Math.min(PASS_LIMIT,Math.max(passing,mastery,examples.passing?1:0)),mastery:Math.max(mastery,examples.mastery?1:0)});
 const extra=()=>({...(countCap===DEFAULT_SOLUTION_CAP?{}:{countCap}),...(masteryCap===countCap?{}:{masteryCap}),...(includeExamples?{examples:{...examples},quickChecked,quickDiagnostic}:{})});
 function finalCounts(exact){
  if(exact&&(examples.passing&&!passing||examples.mastery&&!mastery))throw Error('Count did not match the verified example');
  if(includeExamples&&(passing>0&&!examples.passing||mastery>0&&!examples.mastery))throw Error('Positive count has no replayable example');
  return exact?{passing,mastery}:currentCounts();
 }
 const stats={nodes:0,work:0,reachChecks:0,caches:[]};
 const progress=(force=false,weighted=false)=>{
  const now=performance.now();if(!force&&now-lastReport<progressInterval)return;lastReport=now;
  onProgress(weighted?stats.nodes:checked,total.toString(),weighted?'states':'layouts',{...currentCounts(),...extra(),passingDone,masteryDone,phase,checked:weighted?stats.nodes:checked,total:total.toString(),weighted,reachChecks:stats.reachChecks,cacheEntries:stats.caches.reduce((n,c)=>n+c.map.size,0),cacheBytes:stats.caches.reduce((n,c)=>n+c.bytes,0)});
 };
 if(includeExamples&&quickSearch&&!cancel()){
  phase='quick';progress(true);
  // The fast heuristic is optional; an error or miss must not prevent the
  // authoritative frontier search from producing examples and totals.
  try{
   const candidate=await findLayout(level,index,{limit:quickLimit,cancel,onProgress:n=>{quickChecked=n;progress();}});
   quickChecked=candidate.checked??quickChecked;
   if(candidate.layout)remember(candidate.layout);else if(!candidate.cancelled)quickDiagnostic={correct:candidate.correct,total:candidate.total,miss:candidate.miss};
  }catch(e){quickDiagnostic={error:e.message};}
  progress(true);phase='replay';
 }
 // Tiny or explicitly bounded runs are directly replayed, an independent
 // cross-check against the compiled event model.
 if(!frontierOnly&&(Number.isFinite(limit)||total<=1200n)){
  const minCost=Math.min(Infinity,...slots.flatMap(s=>s.options.map(o=>o.cost)));
  function* layouts(from,remaining,depth,carts){if(depth===0){yield carts.slice();return;}if(remaining<depth*minCost)return;for(let j=from;j<=slots.length-depth;j++)for(const o of slots[j].options){if(o.cost>remaining)continue;carts.push([slots[j].id,o.type,o.pattern]);yield* layouts(j+1,remaining-o.cost,depth-1,carts);carts.pop();}}
  outer:for(let depth=0;depth<=Math.min(Math.floor(budget/minCost),slots.length);depth++)for(const lane of lanes)for(const carts of layouts(0,budget,depth,[])){
   if(checked>=limit||cancel())break outer;const r=replayOrder(level,index,{lane,carts});checked++;
   if(r){const full=fullMastery(r);remember({lane,carts},full,r);passing=Math.min(PASS_LIMIT,passing+1);if(full)mastery=Math.min(MASTERY_LIMIT,mastery+1);}
   if(passing>=PASS_LIMIT&&mastery>=MASTERY_LIMIT)break outer;
   if(checked%yieldEvery===0){progress();await pause();}
  }
  passingDone=BigInt(checked)===total||passing>=PASS_LIMIT;masteryDone=BigInt(checked)===total||mastery>=MASTERY_LIMIT;const exact=passingDone&&masteryDone;progress(true);return {checked,...finalCounts(exact),...extra(),...(includeExamples?{passingDone,masteryDone}:{}),total:total.toString(),exact,cancelled:cancel()};
 }
 // Mastery is usually much smaller; establish useful results first.
 const models=lanes.map(lane=>compileCensus(b,w,lane,{types,upgrades,budget}));
 for(const full of [true,false]){
  phase=full?'mastery':'passing';const CAP=full?MASTERY_LIMIT:PASS_LIMIT;progress(true,true);
  for(const [li,m] of models.entries()){
   if(cancel()||(full?mastery:passing)>=CAP)break;
   const it=frontier(m,full,stats,cancel,n=>{if(full)mastery=n;else passing=n;},full?mastery:passing,includeExamples?(carts)=>{
    if(full? !examples.mastery:!examples.passing)remember({lane:lanes[li],carts},full);
   }:null,CAP);
   let r=it.next(),slice=performance.now();
   while(!r.done&&!cancel()){
    if(performance.now()-slice>=sliceMs){progress(false,true);await pause();slice=performance.now();}
    r=it.next();
   }
   if(cancel()){it.return();stats.caches=[];progress(true,true);break;}
   if(full)mastery=r.value;else passing=r.value;
   stats.caches=[];progress(true,true);
  }
  if(cancel())break;
  if(full){masteryDone=true;if(mastery>=PASS_LIMIT){passing=PASS_LIMIT;passingDone=true;progress(true,true);break;}}else passingDone=true;
  progress(true,true);
 }
 return {checked:stats.nodes,...finalCounts(!cancel()),...extra(),...(includeExamples?{passingDone,masteryDone}:{}),total:total.toString(),exact:!cancel(),cancelled:cancel(),weighted:true};
}
let activeWorkerCancel;
// Browser path: transfer only the authored park and small progress snapshots.
// Stop requests a final confirmed snapshot, then terminates; superseded jobs
// and unresponsive workers can still be disposed immediately.
export function countStaticLayouts(level,index,opts={}){
 if(typeof Worker==='undefined'||opts.worker===false)return countStaticLayoutsLocal(level,index,opts);
 const {cancel=()=>false,onProgress=()=>{},...settings}=opts;
 activeWorkerCancel?.();
 let worker;try{worker=new Worker(new URL('./creator-census-worker.mjs?v=20261208-34',import.meta.url),{type:'module'});}catch(e){return countStaticLayoutsLocal(level,index,opts);}
 return new Promise((resolve,reject)=>{
  let latest={checked:0,passing:0,mastery:0,total:'0',weighted:true,...(settings.countCap===undefined||settings.countCap===DEFAULT_SOLUTION_CAP?{}:{countCap:settings.countCap}),...(settings.masteryCap===undefined?{}:{masteryCap:settings.masteryCap})},finished=false,timer,stopTimer;
  const cleanup=()=>{finished=true;clearInterval(timer);clearTimeout(stopTimer);worker.terminate();if(activeWorkerCancel===stop)activeWorkerCancel=null;};
  const stop=()=>{if(finished)return;cleanup();resolve({...latest,exact:false,cancelled:true});};
  activeWorkerCancel=stop;
  const requestStop=()=>{if(finished||stopTimer)return;stopTimer=setTimeout(stop,1000);try{worker.postMessage({kind:'stop'});}catch{stop();}};
  worker.onmessage=({data})=>{
   if(finished)return;
   if(data.kind==='progress'){latest=data.progress;onProgress(data.n,data.total,data.mode,latest);if(cancel())stop();}
   else if(data.kind==='done'){if(stopTimer||cancel()){stop();return;}cleanup();resolve(data.result);}
   else if(data.kind==='error'){if(stopTimer)stop();else{cleanup();reject(new Error(data.message));}}
  };
  worker.onerror=e=>{if(!finished){if(stopTimer)stop();else{cleanup();reject(new Error(e.message||'Background counter stopped'));}}};
  timer=setInterval(()=>{if(cancel())requestStop();},50);
  if(cancel()){stop();return;}
  try{worker.postMessage({level,index,settings});}catch(e){cleanup();reject(e);}
 });
}
export function analyzeOrder(level,index,opts={}){return countStaticLayouts(level,index,{...opts,countCap:WORKSHOP_SOLUTION_CAP,masteryCap:WORKSHOP_MASTERY_CAP,includeExamples:true,quickSearch:opts.quickSearch!==false});}
const countLabel=(n,cap,done)=>n>cap||done?formatSolutionCount(n,cap):'≥'+formatSolutionCount(n,cap);
export function censusProgressText(p){
 const cap=p.countCap??DEFAULT_SOLUTION_CAP,masteryCap=p.masteryCap??cap;
 if(p.phase==='quick')return 'Looking for an example · '+(p.quickChecked??0).toLocaleString()+' quick trials…';
 return (p.weighted?'Analyzed '+p.checked.toLocaleString()+' grouped states'+(p.reachChecks?' · '+p.reachChecks.toLocaleString()+' feasibility checks':''):'Checked '+p.checked.toLocaleString()+' layouts')+' · '+countLabel(p.passing,cap,p.passingDone)+' passing · '+countLabel(p.mastery,masteryCap,p.masteryDone)+' mastery. '+(p.phase==='mastery'?'Counting mastery…':p.phase==='passing'?'Counting passing layouts…':'Checking layouts…');
}

export function censusText(r){
 const cap=r.countCap??DEFAULT_SOLUTION_CAP,masteryCap=r.masteryCap??cap;
 const note=cap===masteryCap?'Counts above '+cap.toLocaleString('en-US')+' are capped.':'Caps: '+formatSolutionCount(cap+1,cap)+' passing · '+formatSolutionCount(masteryCap+1,masteryCap)+' mastery.';
 return countLabel(r.passing,cap,r.exact||r.passingDone)+' passing · '+countLabel(r.mastery,masteryCap,r.exact||r.masteryDone)+' full mastery. '+(r.weighted?'Grouped equivalent layouts. ':r.checked.toLocaleString('en-US')+' / '+BigInt(r.total).toLocaleString('en-US')+' layouts checked. ')+(r.exact?note:'Search incomplete; confirmed results kept. More may exist.');
}
