// Enumerate static configurations without pruning inert carts, distinct patterns
// or legal machine types. A capped search reports a lower bound, never an exact total.
import {TYPES,patternOptions,placementCost,boardFor,fresh,customOrderBudget,coneSpec} from './sim.mjs?v=20261208-25';
import {replayOrder} from './creative-core.mjs?v=20261208-25';
export async function countStaticLayouts(level,index,{limit=1200,yieldEvery=20,cancel=()=>false,onProgress=()=>{}}={}){
 const w=level.orders[index],g=fresh(0,level),b=boardFor(g),budget=customOrderBudget(level,index);
 const slots=b.tiles.filter(t=>t.kind==='empty'&&!g.machines[t.id]).map(t=>t.id);
 const options=(level.machines??Object.keys(TYPES)).flatMap(type=>['area',...(level.upgrades===false?[]:patternOptions(type))].map(pattern=>({type,pattern,cost:placementCost(type,pattern)}))).filter(o=>o.cost<=budget);
 const lanes=Array.from({length:w.count},(_,i)=>coneSpec(w,i,'choice')).some(s=>s.route==='choice')?[0,1]:[0];
 // Count the entire structurally legal search space without simulating it.
 let dp=Array(budget+1).fill(0n);dp[0]=1n;
 for(const slot of slots){const next=dp.slice();for(const o of options)for(let cost=o.cost;cost<=budget;cost++)next[cost]+=dp[cost-o.cost];dp=next;}
 const total=dp.reduce((a,n)=>a+n,0n)*BigInt(lanes.length);
 let checked=0,passing=0,mastery=0;const minCost=Math.min(Infinity,...options.map(o=>o.cost));
 // Enumerate by number of carts: easy candidates first, no duplicate layouts.
 function* layouts(from,remaining,depth,carts){if(depth===0){yield carts.slice();return;}if(remaining<depth*minCost)return;for(let j=from;j<=slots.length-depth;j++)for(const o of options){if(o.cost>remaining)continue;carts.push([slots[j],o.type,o.pattern]);yield* layouts(j+1,remaining-o.cost,depth-1,carts);carts.pop();}}
 outer:for(let depth=0;depth<=Math.min(Math.floor(budget/minCost),slots.length);depth++)for(const lane of lanes)for(const carts of layouts(0,budget,depth,[])){
  if(checked>=limit||cancel())break outer;
  const r=replayOrder(level,index,{lane,carts});checked++;if(r){passing++;if(r.mastery.perfect&&r.mastery.efficient&&r.mastery.compact&&r.mastery.steady)mastery++;}
  if(checked%yieldEvery===0){onProgress(checked,total.toString());await new Promise(r=>setTimeout(r,0));}
 }
 return {checked,passing,mastery,total:total.toString(),exact:BigInt(checked)===total,cancelled:cancel()};
}
export function censusText(r){return (r.exact?'Exact: ':'Found at least: ')+r.passing.toLocaleString()+' passing · '+r.mastery.toLocaleString()+' full mastery. '+r.checked.toLocaleString()+' / '+BigInt(r.total).toLocaleString()+' layouts checked.'+(r.exact?'':' Search is bounded; more may exist.');}
