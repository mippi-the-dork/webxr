// Offline bonus census using the actual bonus boards, budgets, and cart options.
// node tests/bonus-census-run.mjs [zero-based bonus index] [optional timeout ms per pass]
import {spawnSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {bonusModel,textModel} from './census-model.mjs';
import {exportBonusCensus} from './bonus-census-export.mjs';
const dir=mkdtempSync(join(tmpdir(),'ice-bonus-census-')),exe=join(dir,'census');
const compile=spawnSync(process.env.CXX||'g++',['-O3','-std=c++17',new URL('./census.cpp',import.meta.url).pathname,'-o',exe],{stdio:'inherit'});
if(compile.status!==0)throw Error('Census compiler failed');
const file=new URL('./bonus-solution-census.json',import.meta.url),data=existsSync(file)?JSON.parse(readFileSync(file)):{notes:'Static passing and mastery layouts saturate at 100001 and 1001. Incomplete results are confirmed lower bounds.',orders:{}};
const timeout=process.argv[3]===undefined?undefined:Number(process.argv[3]);
if(timeout!==undefined&&(!Number.isFinite(timeout)||timeout<=0))throw Error('Invalid timeout');
try{
 for(const i of process.argv[2]===undefined?Array.from({length:30},(_,i)=>i):[Number(process.argv[2])]){
  if(!Number.isInteger(i)||i<0||i>=30)throw Error('Invalid bonus index');
  const row=data.orders[i]??{passing:1,mastery:1,passingDone:false,masteryDone:false},input=textModel(bonusModel(i));
  for(const [key,mode,cap] of [['mastery','bonus-mastery',1001],['passing','bonus-pass',100001]]){
   if(row[key+'Done'])continue;
   const r=spawnSync(exe,[mode,...(timeout===undefined?[]:[String(timeout)])],{input,encoding:'utf8',timeout:timeout===undefined?undefined:timeout+10000,maxBuffer:1024*1024});
   if(r.status!==0){console.log(i,mode,'incomplete');continue;}
   const {pass:n,complete}=JSON.parse(r.stdout);
   if(!Number.isInteger(n)||n<0||n>cap||typeof complete!=='boolean'||complete&&n<row[key])throw Error('Invalid or inconsistent count '+i+' '+key);
   row[key]=Math.max(n,row[key]);row[key+'Done']=complete;
   if(row.passingDone&&row.passing<row.mastery)throw Error('Mastery count exceeds completed passing count '+i);
   row.passing=Math.max(row.passing,row.mastery);data.orders[i]=row;
   writeFileSync(file,JSON.stringify(data,null,2)+'\n');exportBonusCensus(data);
   console.log(i,mode,complete?n:'≥'+row[key]);
  }
 }
}finally{rmSync(dir,{recursive:true,force:true});}
