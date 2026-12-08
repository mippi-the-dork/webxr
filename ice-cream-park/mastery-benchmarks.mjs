import {bonusOrder} from './bonus-orders.mjs';
// Cost and cart count of the replay-verified authored reference layout for each order.
export const BENCHMARKS=Object.freeze([[1,1],[2,2],[2,2],[2,2],[3,3],[1,1],[3,3],[2,2],[2,2],[3,3],[3,2],[3,2],[4,3],[4,3],[6,5],[4,2],[4,3],[4,3],[6,4],[6,4],[5,3],[3,2],[4,2],[4,3],[4,4],[3,2],[5,4],[3,3],[7,4],[7,5],[3,1],[5,2],[5,2],[7,3],[5,3],[1,1],[4,2],[3,2],[4,4],[8,5],[3,2],[5,4],[9,4],[4,3],[7,5],[3,2],[4,4],[4,2],[5,4],[4,3]].map(Object.freeze));
export function orderBenchmark(wave){const w=bonusOrder(wave);return w?[w.par,w.cartPar]:BENCHMARKS[wave];}
export function referenceBenchmark(g){return g.customLevel?g.referenceBenchmarks?.[g.wave]??null:orderBenchmark(g.wave);}
export function goldMastery(g){
 if(g.testOrder||!['complete','won'].includes(g.phase)||!g.earnedMastery?.perfect)return false;
 if(typeof g.earnedMastery.gold==='boolean')return g.earnedMastery.gold;
 const ref=referenceBenchmark(g);if(!ref||!Number.isInteger(g.peakCost)||!Number.isInteger(g.peakCarts))return false;
 const [cost,carts]=ref;return g.peakCost<=cost&&g.peakCarts<=carts&&(g.peakCost<cost||g.peakCarts<carts);
}
export function levelGold(records,level){
 const orders=Array.from({length:5},(_,o)=>records[level*5+o]);return orders.every(Boolean)&&orders.some(r=>r.gold===true);
}
