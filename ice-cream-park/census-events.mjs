// Compile every cone into a deterministic sequence of hazard and machine events.
import {TYPES,coneSpec,beatNumber,tileAtPath,machineCover,phaseAfter} from './sim.mjs?v=20261208-25';
import {censusPlacements} from './census-placements.mjs?v=20261208-26';
const types=Object.keys(TYPES),code=t=>types.indexOf(t)+1;
export function compileCensus(b,w,lane,{types:available=types,upgrades=true,budget}){
 const all=Array.from({length:w.count},(_,j)=>coneSpec(w,j,lane));
 let spawn=all[0].phase;
 for(const s of all){while(beatNumber(spawn)!==s.phase)spawn++;s.spawn=spawn;spawn=phaseAfter(spawn+w.gap-1,all[all.indexOf(s)+1]?.phase??1);}
 const specs=[];
 for(const s of all){
  const r=b.routes[s.route],events=[];
  const at=(time)=>{let e=events.find(e=>Math.abs(e.time-time)<1e-8);if(!e){e={time,log:0,drop:0,tile:-1,beat:0};events.push(e);}return e;};
  for(let t=0;t<=Math.floor(r.length/s.pace+1e-8);t++){const e=at(t);e.tile=tileAtPath(t*s.pace,r).id;e.beat=beatNumber(s.spawn+t);for(const bird of b.birds)if((bird.route||0)===s.route){const first=phaseAfter(all[0].spawn-1,bird.phase),pos=b.tiles[e.tile].s,origin=s.spawn+t-(r.length-pos);if(bird.drops.includes(pos)&&origin>=first&&(origin-first)%(bird.period||8)===0)e.drop++;}}
  for(const log of b.logs)if((log.route||0)===s.route)at(log.s/s.pace).log++;
  events.sort((a,b)=>a.time-b.time);
  const sig=JSON.stringify([s.stack,s.recipe,s.route,events]);const prior=specs.find(x=>x.sig===sig);if(prior)prior.weight++;else specs.push({...s,events,weight:1,sig});
 }
 const events=specs.flatMap((s,j)=>s.events.map(e=>({...e,j,pos:e.time*s.pace}))).sort((a,b)=>specs[a.j].route-specs[b.j].route||a.pos-b.pos||a.j-b.j);
 const slots=censusPlacements(b,{types:available,upgrades,budget});
 function effects(id,t,pattern){const set=new Set(machineCover(id,{pattern},b).map(t=>t.id));return events.flatMap((e,k)=>e.beat===TYPES[t].beat&&set.has(e.tile)?[k]:[]);}
 const fixed=events.map(()=>0);for(const f of b.fixtures)for(const k of effects(b.byKey.get(f.x+','+f.z).id,f.type,f.pattern||'area'))fixed[k]=fixed[k]?9:code(f.type);
 let lots=slots.map(t=>{const opts=[{cost:0,cart:0,type:0,ev:[],weight:1,variants:[null]}];for(const {type,pattern:p,cost} of t.options){const ev=effects(t.id,type,p);opts.push({cost,cart:1,type:ev.length?code(type):0,ev,weight:1,variants:[[type,p]]});}
  const map=new Map();for(const o of opts){const key=JSON.stringify([o.cost,o.cart,o.type,o.ev]);const prev=map.get(key);if(prev){prev.weight++;prev.variants.push(...o.variants);}else map.set(key,o);}
  return {id:t.id,opts:[...map.values()]};
 });
 // Drop events with no possible machine and no hazard. Retain a terminal event for each cone.
 const used=new Set(lots.flatMap(l=>l.opts.flatMap(o=>o.ev)));for(let k=0;k<events.length;k++)if(fixed[k]||events[k].log||events[k].drop)used.add(k);
 for(let j=0;j<specs.length;j++)used.add(events.findLastIndex(e=>e.j===j));
 const mapping=new Map([...used].sort((a,b)=>a-b).map((k,n)=>[k,n]));for(const l of lots)for(const o of l.opts)o.ev=o.ev.map(k=>mapping.get(k));
 const finalEvents=events.filter((e,k)=>used.has(k)).map((e,k)=>({...e,fixed:fixed[[...mapping.keys()][k]]}));
 lots=lots.map(l=>({...l,first:Math.min(Infinity,...l.opts.flatMap(o=>o.ev))})).sort((a,b)=>a.first-b.first||a.id-b.id);
 return {budget,par:w.par,cartPar:w.cartPar,need:w.required??Math.ceil(w.count*.75),specs:specs.map(s=>({weight:s.weight,stack:s.stack.map(code),recipe:s.recipe.map(code)})),events:finalEvents,lots};
}
export function evaluateModel(m,carts){
 const stacks=m.specs.map(s=>s.stack.slice()),acts=m.events.map(e=>e.fixed);
 let cost=0;for(const c of carts){const lot=m.lots.find(l=>l.id===c.id),opt=lot?.opts.find(o=>o.variants.some(v=>v&&v[0]===c.type&&v[1]===(c.pattern||'area')));if(!opt)throw Error('Invalid candidate');cost+=opt.cost;for(const k of opt.ev)acts[k]=acts[k]?9:opt.type;}
 for(let k=0;k<m.events.length;k++){const e=m.events[k],s=stacks[e.j];for(let l=0;l<e.log;l++)s.pop();if(e.drop&&s.length)s[s.length-1]|=16;const a=acts[k];if(a===8)s.pop();else if(a&&a!==9&&(s.at(-1)&15)!==7&&(a!==7||s.length))s.push(a);}
 let correct=0;for(let j=0;j<stacks.length;j++)if(JSON.stringify(stacks[j])===JSON.stringify(m.specs[j].recipe))correct+=m.specs[j].weight;
 return {correct,pass:correct>=m.need,perfect:correct===m.specs.reduce((n,s)=>n+s.weight,0),cost};
}
