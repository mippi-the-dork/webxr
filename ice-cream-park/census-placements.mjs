// Census only: never change the player's freedom to build on legal grass.
import {TYPES,patternOptions,placementCost,machineCover} from './sim.mjs?v=20261208-25';
export const SOLUTION_CAP=1000000n;
export const COUNT_LIMIT=SOLUTION_CAP+1n;
export function formatSolutionCount(value,cap=SOLUTION_CAP){
 const n=BigInt(value),max=BigInt(cap);return n>max?max.toLocaleString('en-US')+'+':n.toLocaleString('en-US');
}
export function censusPlacements(board,{types=Object.keys(TYPES),upgrades=true,budget=Infinity}={}){
 const options=types.flatMap(type=>['area',...(upgrades?patternOptions(type):[])].map(pattern=>({type,pattern,cost:placementCost(type,pattern)}))).filter(o=>o.cost<=budget);
 const fixed=new Set(board.fixtures.map(f=>board.byKey.get(f.x+','+f.z).id));
 return board.tiles.filter(t=>t.kind==='empty'&&!fixed.has(t.id)).map(t=>({id:t.id,options:options.filter(o=>machineCover(t.id,o,board).length>0)})).filter(t=>t.options.length);
}
