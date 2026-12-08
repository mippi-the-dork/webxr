// Static census: remove only geometrically unreachable patterns. Equivalent
// event signatures carry their physical-layout multiplicity, not one vote.
import {TYPES,boardFor,fresh,customOrderBudget,coneSpec} from './sim.mjs?v=20261208-25';
import {replayOrder} from './creative-core.mjs?v=20261208-25';
import {censusPlacements,formatSolutionCount,COUNT_LIMIT} from './census-placements.mjs?v=20261208-26';
import {compileCensus} from './census-events.mjs?v=20261208-26';
const CAP=Number(COUNT_LIMIT);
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
// Frontier DP: resolve events as soon as no future lot can alter them.
// Cache identical remaining problems, saturating only proven counts.
function* frontier(m,mastery,stats,cancel){
 const budget=mastery?Math.min(m.budget,m.par):m.budget,cartLimit=mastery?m.cartPar:m.lots.length;
 const {lots,events,specs}=m,recipes=specs.map(s=>encode(s.recipe)),stacks=specs.map(s=>encode(s.stack)),total=specs.reduce((n,s)=>n+s.weight,0),need=mastery?total:m.need;
 const acts=events.map(e=>e.fixed),cache=lots.map(()=>new Map()),dead='!';
 const last=specs.map((_,j)=>events.findLastIndex(e=>e.j===j));
 // Optimistic feasible future actions, ignoring cart competition and budget.
 const masks=events.map(e=>1<<e.fixed),touch=events.map(()=>0);
 for(const l of lots){const seen=new Set();for(const o of l.opts)if(o.cost<=budget)for(const k of o.ev){seen.add(k);if(!events[k].fixed)masks[k]|=1<<o.type;}for(const k of seen)touch[k]++;}
 for(let k=0;k<events.length;k++)if(touch[k]>=2||touch[k]&&events[k].fixed)masks[k]|=1<<9;
 const next=events.map(()=>events.length),ends=specs.map(()=>events.length),reach=events.map(()=>new Map());
 for(let k=events.length-1;k>=0;k--){const j=events[k].j;next[k]=ends[j];ends[j]=k;}
 function possible(k,s,j){
  if(k===events.length)return s===recipes[j];
  const map=reach[k];if(map.has(s))return map.get(s);
  let ok=false;for(let a=0;a<=9&&!ok;a++)if(masks[k]&(1<<a))ok=possible(next[k],apply(s,events[k],a),j);
  if(map.size<10000)map.set(s,ok);return ok;
 }
 // All useful future actions are still represented, even when a cone cannot
 // be fixed; dead cones may be ignored once the acceptance quota permits it.
 function* solve(k,i,cost,carts){
  if(cancel())return 0;
  if(++stats.nodes%1000===0)yield;
  if(k<events.length&&(i===lots.length||lots[i].first>k)){
   const j=events[k].j,old=stacks[j];if(old!==dead){stacks[j]=apply(old,events[k],acts[k]);if(!possible(next[k],stacks[j],j))stacks[j]=dead;}
   let r=0;if(specs.reduce((n,s,j)=>n+(stacks[j]!==dead?s.weight:0),0)>=need)r=yield* solve(k+1,i,cost,carts);
   stacks[j]=old;return r;
  }
  if(i===lots.length)return specs.reduce((n,s,j)=>n+(stacks[j]===recipes[j]?s.weight:0),0)>=need?1:0;
  const key=JSON.stringify([cost,mastery?carts:0,stacks,acts.slice(k)]),map=cache[i];
  if(map.has(key))return map.get(key);
  let n=0;
  for(const o of lots[i].opts){
   if(cost+o.cost>budget||carts+o.cart>cartLimit)continue;
   const old=o.ev.map(k=>acts[k]);for(const k of o.ev)acts[k]=combine(acts[k],o.type);
   n=Math.min(CAP,n+o.weight*(yield* solve(k,i+1,cost+o.cost,carts+o.cart)));
   for(let t=0;t<o.ev.length;t++)acts[o.ev[t]]=old[t];
   if(n>=CAP||cancel())break;
  }
  if(stats.memo<150000){map.set(key,n);stats.memo++;}return n;
 }
 return yield* solve(0,0,0,0);
}
export async function countStaticLayouts(level,index,{limit=Infinity,yieldEvery=20,cancel=()=>false,onProgress=()=>{},frontierOnly=false}={}){
 const w=level.orders[index],g=fresh(0,level),b=boardFor(g),budget=customOrderBudget(level,index),types=level.machines??Object.keys(TYPES),upgrades=level.upgrades!==false;
 const slots=censusPlacements(b,{types,upgrades,budget});
 const lanes=Array.from({length:w.count},(_,i)=>coneSpec(w,i,'choice')).some(s=>s.route==='choice')?[0,1]:[0];
 let dp=Array(budget+1).fill(0n);dp[0]=1n;
 for(const slot of slots){const next=dp.slice();for(const o of slot.options)for(let cost=o.cost;cost<=budget;cost++)next[cost]+=dp[cost-o.cost];dp=next;}
 const total=dp.reduce((a,n)=>a+n,0n)*BigInt(lanes.length);
 let checked=0,passing=0,mastery=0;
 // Tiny or explicitly bounded runs are directly replayed, an independent
 // cross-check against the compiled event model.
 if(!frontierOnly&&(Number.isFinite(limit)||total<=1200n)){
  const minCost=Math.min(Infinity,...slots.flatMap(s=>s.options.map(o=>o.cost)));
  function* layouts(from,remaining,depth,carts){if(depth===0){yield carts.slice();return;}if(remaining<depth*minCost)return;for(let j=from;j<=slots.length-depth;j++)for(const o of slots[j].options){if(o.cost>remaining)continue;carts.push([slots[j].id,o.type,o.pattern]);yield* layouts(j+1,remaining-o.cost,depth-1,carts);carts.pop();}}
  outer:for(let depth=0;depth<=Math.min(Math.floor(budget/minCost),slots.length);depth++)for(const lane of lanes)for(const carts of layouts(0,budget,depth,[])){
   if(checked>=limit||cancel())break outer;const r=replayOrder(level,index,{lane,carts});checked++;
   if(r){passing=Math.min(CAP,passing+1);if(r.mastery.perfect&&r.mastery.efficient&&r.mastery.compact&&r.mastery.steady)mastery=Math.min(CAP,mastery+1);}
   if(passing>=CAP&&mastery>=CAP)break outer;
   if(checked%yieldEvery===0){onProgress(checked,total.toString());await pause();}
  }
  return {checked,passing,mastery,total:total.toString(),exact:BigInt(checked)===total||passing>=CAP&&mastery>=CAP,cancelled:cancel()};
 }
 const stats={nodes:0,memo:0};
 for(const lane of lanes){
  const m=compileCensus(b,w,lane,{types,upgrades,budget});
  for(const full of [false,true]){
   if(cancel()||(full?mastery:passing)>=CAP)continue;
   stats.memo=0;
   const it=frontier(m,full,stats,cancel);let r=it.next();
   while(!r.done&&!cancel()){onProgress(stats.nodes,total.toString(),'states');await pause();r=it.next();}
   if(cancel())break;
   if(full)mastery=Math.min(CAP,mastery+r.value);else passing=Math.min(CAP,passing+r.value);
  }
 }
 return {checked:stats.nodes,passing,mastery,total:total.toString(),exact:!cancel(),cancelled:cancel(),weighted:true};
}
export function censusText(r){
 const fmt=n=>formatSolutionCount(n);
 return (r.exact?'':'Found at least: ')+fmt(r.passing)+' passing · '+fmt(r.mastery)+' full mastery. '+(r.weighted?'Grouped equivalent layouts. ':fmt(r.checked)+' / '+fmt(r.total)+' layouts checked. ')+(r.exact?'Counts above one million are capped.':'Search incomplete; more may exist.');
}
