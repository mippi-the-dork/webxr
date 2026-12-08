// Compile static layouts to per-cone event sequences. All candidate patterns,
// that can reach a playable path are counted. No mutation during production.
import {LEVELS,WAVES,TYPES,UNLOCK_LEVEL,patternOptions,placementCost,coneSpec,beatNumber,tileAtPath,machineCover,phaseAfter,fresh,build,start,step,mastery} from '../sim.mjs';
import fs from 'node:fs';
import {censusPlacements} from '../census-placements.mjs';
import {compileCensus,evaluateModel} from '../census-events.mjs';
export {evaluateModel};
export function model(i,lane=0){
 const b=LEVELS[Math.floor(i/5)],w=WAVES[i];
 const reference=JSON.parse(fs.readFileSync(new URL('./solutions.json',import.meta.url)))[i],refCost=reference.reduce((n,m)=>n+placementCost(m.type,m.pattern),0);
 return {...compileCensus(b,w,lane,{types:Object.keys(TYPES).filter(t=>UNLOCK_LEVEL[t]<=b.index+1),upgrades:b.index>=6,budget:b.money+i%5}),i,lane,refCost,refCarts:reference.length};
}
export function textModel(m){
 const lines=[[
  m.budget,m.par,m.cartPar,m.refCost,m.refCarts,m.need,m.specs.length,m.events.length,m.lots.length].join(' ')];
 for(const s of m.specs)lines.push([s.weight,s.stack.length,...s.stack,s.recipe.length,...s.recipe].join(' '));
 for(const e of m.events)lines.push([e.j,e.log,e.drop,e.fixed].join(' '));
 for(const l of m.lots){lines.push([Number.isFinite(l.first)?l.first:m.events.length,l.opts.length].join(' '));for(const o of l.opts)lines.push([o.cost,o.cart,o.type,o.weight,o.ev.length,...o.ev].join(' '));}
 return lines.join('\n')+'\n';
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1]&&process.argv[2]!==undefined)process.stdout.write(textModel(model(+process.argv[2],+(process.argv[3]||0))));
