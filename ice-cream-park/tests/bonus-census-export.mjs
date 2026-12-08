import {readFileSync,writeFileSync} from 'node:fs';
import {sanitizeAnalysis} from '../shared-analysis.mjs';
const source=new URL('./bonus-solution-census.json',import.meta.url);
export function exportBonusCensus(data){
 const rows=Array.from({length:30},(_,i)=>{const r=data.orders[i];return r?[r.passing,r.mastery,Number(r.passingDone),Number(r.masteryDone)]:[1,1,0,0];});
 const normalized=sanitizeAnalysis(rows,30);
 if(!normalized||normalized.some(r=>!r||r[0]<1||r[1]<1))throw Error('Invalid bonus census');
 writeFileSync(new URL('../bonus-census-data.mjs',import.meta.url),`// Generated from tests/bonus-solution-census.json. Do not edit by hand.\nexport const BONUS_COUNTS=Object.freeze([\n ${normalized.map(r=>JSON.stringify(r)).join(',\n ')}\n].map(Object.freeze));\n`);
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1])exportBonusCensus(JSON.parse(readFileSync(source)));
