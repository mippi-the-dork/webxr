// Offline campaign census, never loaded by the game.
// Run from ice-cream-park: node tests/census-run.mjs [zero-based order]
// Requires a C++17 compiler ($CXX or g++). Exhaustive searches can take minutes.
import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WAVES} from '../sim.mjs';
import {model,textModel} from './census-model.mjs';
import {exportOrderCensus} from './census-export.mjs';
const dir=mkdtempSync(join(tmpdir(),'ice-cream-census-')),exe=join(dir,'census');
const compile=spawnSync(process.env.CXX||'g++',['-O3','-std=c++17',new URL('./census.cpp',import.meta.url).pathname,'-o',exe],{stdio:'inherit'});
if(compile.status!==0)throw Error('Census compiler failed');
const file=new URL('./solution-census.json',import.meta.url),data=existsSync(file)?JSON.parse(readFileSync(file)): {notes:'Distinct legal static layouts. Budget is level money plus completed orders. Fixed carts are free. Only cart patterns geometrically touching playable path tiles. Counts saturate at 1000001. Lane choice counted only when offered.',orders:{}};
const get=(m,mode)=>{const r=spawnSync(exe,mode?[mode]:[],{input:textModel(m),encoding:'utf8',maxBuffer:1024*1024});if(r.status!==0)throw Error('Search failed: '+m.i+' '+m.lane+' '+mode+' '+r.stderr);const values=Object.fromEntries([...r.stdout.matchAll(/"(pass|perfect|mastery|better|states)":(\d+)/g)].map(x=>[x[1],x[2]]));if(!values.pass)throw Error('Invalid search output');return values;};
try{
 for(const i of process.argv[2]===undefined?WAVES.map((_,i)=>i):[Number(process.argv[2])]){
  const lanes=WAVES[i].inputs?.some(s=>s.route==='choice')?[0,1]:[0],byLane=[];
  for(const lane of lanes){
   const m=model(i,lane);
   // Separate full-count and mastery-budget passes for the largest frontier.
   const compact=get(m,'mastery'),full=get(m,'pass'),perfect=get(m,'perfect');const counts={pass:full.pass,perfect:perfect.pass,mastery:compact.mastery,better:compact.better};
   byLane.push({lane,status:'exact',...Object.fromEntries(['pass','perfect','mastery','better'].map(k=>[k,counts[k]]))});
  }
  const sum=Object.fromEntries(['pass','perfect','mastery','better'].map(k=>[k,String(byLane.reduce((n,r)=>n+BigInt(r[k]),0n)>1000001n?1000001n:byLane.reduce((n,r)=>n+BigInt(r[k]),0n))]));
  data.notes='Distinct legal static layouts with path-reaching cart patterns, fixed carts free, lane choice counted only when offered. Counts saturate at 1000001.';data.orders[i]={...sum,status:'exact',byLane};writeFileSync(file,JSON.stringify(data,null,2)+'\n');exportOrderCensus(data);console.log(i+1,sum);
 }
}finally{rmSync(dir,{recursive:true,force:true});}
