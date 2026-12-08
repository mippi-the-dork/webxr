// Offline design audit. Run: node tests/pacing-audit.mjs
// --counterfactual reruns the targeted exhaustive restriction checks (C++17).
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {LEVEL_DEFS} from '../campaign.mjs';
import {WAVES,LEVELS,TYPES,fresh,unlocked,orderFor,need,cartCount,machineCost,coneSpec,boardFor,mastery} from '../sim.mjs';
import {compileCensus} from '../census-events.mjs';
import {textModel} from './census-model.mjs';
import {referenceGame,runReference} from '../developer-tools.mjs';
import {campaignDifficulty} from '../campaign-difficulty.mjs';
import {orderComplexity} from '../park-design.mjs';
const read=name=>JSON.parse(fs.readFileSync(new URL('./'+name,import.meta.url)));
const cc=read('solution-census.json').orders,bc=read('bonus-solution-census.json').orders;
const plans={campaign:read('solutions.json'),bonus:read('bonus-solutions.json')};
export function auditOrders(){
 return Array.from({length:80},(_,wave)=>{
  const bonus=wave>=50,l=Math.floor(bonus?(wave-50)/3:wave/5),o=bonus?(wave-50)%3:wave%5,g=runReference(referenceGame(wave,plans)),w=orderFor(g),r=bonus?bc[wave-50]:cc[wave],b=boardFor(g),specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i));
  const d=campaignDifficulty(wave),base=orderComplexity(bonus?{...LEVEL_DEFS[l],orders:[w]}:LEVEL_DEFS[l],bonus?0:o);
  const effects=[...new Set(g.results.flatMap(r=>r.history).filter(h=>['clash','capped','bird','log','empty'].includes(h.reason)).map(h=>h.reason))].sort();
  return {wave,level:l+1,order:(bonus?'B':'')+(o+1),name:b.name,bonus,baseRating:base.rating,rating:d.rating,required:need(w),cones:w.count,variants:new Set(specs.map(s=>JSON.stringify(s))).size,recipeCount:new Set(specs.map(s=>JSON.stringify(s.recipe))).size,correct:g.correct,mastery:Object.values(mastery(g)).every(Boolean),seconds:Math.round(g.time*10)/10,cost:machineCost(g),stands:cartCount(g),par:w.par,cartPar:w.cartPar,pass:bonus?Number(r.passing):Number(r.pass),passDone:bonus?r.passingDone:r.status==='exact',perfect:bonus?Number(r.passing):Number(r.perfect),masteryCount:Number(r.mastery),masteryDone:bonus?r.masteryDone:r.status==='exact',gold:bonus?null:Number(r.better),effects};
 });
}
export const restrictionCases=[
 ...Array.from({length:5},(_,i)=>({wave:30+i,restriction:'area-only',expected:[[0,0],[0,0],[935,6],[0,0],[0,0]][i]})),
 ...Array.from({length:4},(_,i)=>({wave:20+i,restriction:'no-unscooper',expected:[0,0]}))
];
export function runRestrictions(){
 const dir=fs.mkdtempSync(join(tmpdir(),'scoop-pacing-')),exe=join(dir,'census');
 try{
  const compile=spawnSync(process.env.CXX||'g++',['-O3','-std=c++17',new URL('./census.cpp',import.meta.url).pathname,'-o',exe],{encoding:'utf8'});if(compile.status!==0)throw Error(compile.stderr||'C++ compiler unavailable');
  return restrictionCases.map(({wave,restriction,expected})=>{
   const b=LEVELS[Math.floor(wave/5)],w=WAVES[wave],g=fresh(b.index),m={...compileCensus(b,w,0,{types:Object.keys(TYPES).filter(t=>unlocked(g,t)&&(restriction!=='no-unscooper'||t!=='reclaim')),upgrades:b.index>=6&&restriction!=='area-only',budget:b.money+wave%5}),refCost:w.par,refCarts:w.cartPar};
   const counts=['bonus-pass','bonus-mastery'].map(mode=>{const r=spawnSync(exe,[mode,'10000'],{input:textModel(m),encoding:'utf8',timeout:15000});if(r.status!==0)throw Error('Restriction search failed '+wave);const row=JSON.parse(r.stdout);if(!row.complete)throw Error('Restriction search incomplete '+wave);return row.pass;});
   if(counts.some((n,i)=>n!==expected[i]))throw Error('Restriction counts differ at '+wave+': '+counts+' expected '+expected);
   return {wave,restriction,passing:counts[0],mastery:counts[1]};
  });
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
const count=(n,done,cap)=>n>cap?cap.toLocaleString('en-US')+'+':(done?'':'≥')+n.toLocaleString('en-US');
export function auditTable(rows){
 const lines=['| Order | Estimated difficulty | Required | Cone types | Reference cost / stands | Static pass | Static mastery | Gold improvement | Reference production | Observed interactions |','|---|---:|---:|---:|---:|---:|---:|---:|---:|---|'];
 for(const r of rows)lines.push('| '+r.level+':'+r.order+' | '+r.rating+'/5 | '+r.required+'/'+r.cones+' | '+r.variants+' | $'+r.cost+'/'+r.stands+' | '+count(r.pass,r.passDone,r.bonus?100000:1000000)+' | '+count(r.masteryCount,r.masteryDone,r.bonus?1000:1000000)+' | '+(r.gold===null?'Not counted':count(r.gold,true,1000000))+' | '+r.seconds+'s | '+(r.effects.join(', ')||'Standard')+' |');
 return lines.join('\n');
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1]){
 const rows=auditOrders();if(process.argv.includes('--counterfactual'))console.error(JSON.stringify(runRestrictions(),null,2));
 console.log(auditTable(rows));
}
