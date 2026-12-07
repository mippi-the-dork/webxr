// Export just the two public counts. Keep the full offline census in tests.
import {readFileSync,writeFileSync} from 'node:fs';
export function exportOrderCensus(census){
 const rows=Array.from({length:50},(_,i)=>census.orders[i]);
 if(!rows.every(r=>r?.status==='exact'&&/^\d+$/.test(r.pass)&&/^\d+$/.test(r.mastery)))return false;
 const pairs=rows.map(r=>[r.pass,r.mastery]);
 writeFileSync(new URL('../order-census.mjs',import.meta.url),`// Generated from tests/solution-census.json; do not edit counts by hand.
export const ORDER_COUNTS=Object.freeze([\n ${pairs.map(p=>JSON.stringify(p)).join(',\n ')}\n].map(Object.freeze));
export function orderSolutionCounts(game){
 if(!game||game.customLevel||game.testOrder||!Number.isInteger(game.wave))return null;
 const row=ORDER_COUNTS[game.wave];
 return row?{passing:row[0],mastery:row[1]}:null;
}
export const formatSolutionCount=value=>String(value).replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');
`);
 return true;
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1]){
 if(!exportOrderCensus(JSON.parse(readFileSync(new URL('./solution-census.json',import.meta.url)))))throw Error('Census is not complete');
}
