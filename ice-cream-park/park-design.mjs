import {difficultyTier} from './difficulty.mjs?v=20261208-25';
import {customOrderBudget,resetsCustomLayout,TYPES,patternOptions,placementCost,coneSpec,fresh,boardFor,machineCover} from './sim.mjs?v=20261208-25';
const unique=a=>new Set(a);
const count=(a,k)=>a.filter(x=>x===k).length;
export function orderComplexity(level,index){
 const w=level.orders[index],specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i)),reasons=[];let score=0;
 const add=(n,t)=>{score+=n;reasons.push(t);};
 const length=Math.max(...specs.map(s=>s.recipe.length));
 if(length>1)add(length-1,length+' scoop recipe');
 if(unique(specs.map(s=>s.recipe.join(','))).size>1)add(2,'Multiple recipes');
 if(specs.some(s=>s.stack.length))add(1,'Incoming scoops');
 if(specs.some(s=>s.stack.some((k,i)=>s.recipe[i]!==k)))add(2,'Existing scoops must change');
 if(specs.some(s=>{const types=[...unique(s.recipe)];return unique(types.map(k=>TYPES[k]?.beat)).size<types.length;}))add(1,'Flavors share trigger beats');
 if(unique(specs.map(s=>s.pace)).size>1)add(2,'Mixed speeds');else if(specs.some(s=>s.pace!==1))add(1,'Modified cone speed');
 if(specs.some(s=>s.phase!==1))add(1,'Alternate entry beats');
 if(unique(specs.map(s=>s.phase)).size>1)add(1,'Mixed entry beats');
 if(unique(specs.map(s=>s.route)).size>1||w.inputs?.some(s=>s.route==='choice'))add(2,'Multiple lanes');
 if(level.fixtures?.length)add(1,'Fixed stands');
 if(level.logs?.length)add(1,'Logs');
 if(level.birds?.length)add(2,'Birds');
 if(level.lots?.length)add(1,'Restricted plots');
 if((w.required??Math.ceil(w.count*.75))===w.count&&w.count>=3)add(1,'Every cone required');
 return {score,...difficultyTier(score),reasons};
}
export function parkComplexity(level){const orders=level.orders.map((_,i)=>orderComplexity(level,i)),hardest=orders.reduce((a,b)=>b.score>a.score?b:a);return {...hardest,orders};}
// Necessary-condition checks only. A cart having coverage doesn't guarantee the correct beat.
export function diagnoseOrder(level,index){
 const g=fresh(0,level),b=boardFor(g),w=level.orders[index],budget=customOrderBudget(level,index),available=level.machines??Object.keys(TYPES),issues=[];
 const reachable=b.routes.map((_,route)=>{
  const set=new Set();for(let id=0;id<g.machines.length;id++){
   const m=g.machines[id];if(m?.fixed&&machineCover(id,m,b).some(t=>t.route===route))set.add(m.type);
   if(b.tiles[id].kind!=='empty'||m)continue;
   for(const type of available)if(!set.has(type)&&['area',...(level.upgrades===false?[]:patternOptions(type))].some(p=>placementCost(type,p)<=budget&&b.coverage[p][id].some(t=>t.route===route)))set.add(type);
  }return set;
 });
 const need=w.required??w.count,missing=new Map();let blocked=0,immutable=0;
 for(let i=0;i<w.count;i++){
  const spec=coneSpec(w,i),choice=w.inputs?.[i%w.inputs.length]?.route==='choice',routes=choice?reachable.map((_,i)=>i):[spec.route];
  const supply=route=>[...unique(spec.recipe)].every(k=>count(spec.recipe,k)<=count(spec.stack,k)||reachable[route]?.has(k));
  const needsRemoval=spec.stack.some((k,j)=>k!==spec.recipe[j]);
  const removal=route=>!needsRemoval||reachable[route]?.has('reclaim')||b.logs.some(l=>(l.route||0)===route);
  if(!routes.some(supply)){blocked++;for(const k of unique(spec.recipe))if(count(spec.recipe,k)>count(spec.stack,k)&&!routes.some(r=>reachable[r]?.has(k)))missing.set(k,(missing.get(k)||0)+1);}
  else if(!routes.some(r=>supply(r)&&removal(r))){immutable++;}

 }
 if(blocked)issues.push({kind:blocked>w.count-need?'blocker':'warning',text:blocked+' of '+w.count+' cones need flavors that no affordable, reachable Ice Cream Stand can supply on their route.'+(missing.size?' Missing: '+[...missing.keys()].map(k=>TYPES[k].name).join(', ')+'.':'')});
 if(immutable)issues.push({kind:blocked+immutable>w.count-need?'blocker':'warning',text:immutable+' of '+w.count+' cones arrive with a stack that must change, but have no affordable reachable Unscooper or log on a route that can supply the recipe.'});
 if(w.inputs?.some(s=>s.route==='choice')&&b.routes.length>1)issues.push({kind:'note',text:'Player-choice lanes use one lane for the whole order. Test both choices.'});
 if(level.birds?.length)issues.push({kind:'note',text:'Birds trigger before Ice Cream Stands on the same beat. Check whether the cone can be empty at a drop.'});
 if(level.logs?.length)issues.push({kind:'note',text:'Logs remove the top scoop as the cone crosses them.'});
 if(!level.upgrades&&level.upgrades!==undefined)issues.push({kind:'note',text:'Only the default coverage pattern is available.'});
 return {blocked:blocked+immutable,issues,budget,difficulty:orderComplexity(level,index)};
}
export function summarizeMiss(results){
 const rejected=results.find(r=>!r.ok);if(!rejected)return null;
 const reasons={};for(const h of rejected.history||[])if(h.reason==='clash'||h.reason==='capped'||h.reason==='bird'||h.reason==='log'||h.reason==='empty')reasons[h.reason]=(reasons[h.reason]||0)+1;
 return {cone:rejected.id+1,actual:rejected.stack,expected:rejected.expected,reasons};
}
