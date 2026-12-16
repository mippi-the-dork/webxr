import assert from 'node:assert/strict';
import {readdirSync,readFileSync,existsSync} from 'node:fs';
const root=new URL('./',import.meta.url);
const retired=['track.mjs','visibility.mjs','environment3d.mjs','track3d.mjs','landmarks.mjs','legacy-movement.mjs','legacy-population.mjs','traffic.mjs','formations.mjs','enemy-entry.mjs','legacy-combat-geometry.mjs'];
for(const name of retired)assert.ok(!existsSync(new URL(name,root)),name+' must remain retired');
const rows=[];
let scanned=0;
function scan(dir){
 for(const entry of readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){
  const name=entry.name,url=new URL(name+(entry.isDirectory()?'/':''),dir);
  if(entry.isDirectory()){if(!['node_modules','.git','test-results','playwright-report'].includes(name))scan(url);continue}
  if(!entry.isFile())continue;
  assert.ok(!retired.includes(name),url.pathname+' must remain retired');
  if(!/\.(mjs|js|html)$/.test(name)||name==='test-legacy-dependencies.mjs')continue;
  scanned++;
  const source=readFileSync(url,'utf8');
  const refs=retired.filter(p=>source.includes('/'+p));
  const legacyExports=[...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*\/sim\.mjs['"]/g)].flatMap(m=>m[1].split(',').map(x=>x.trim()).filter(x=>/^(move|clampPoint|MID|wrap|TAU)\b/.test(x)));
  if(refs.length||legacyExports.length)rows.push({name:url.pathname.slice(root.pathname.length),refs,legacyExports});
 }
}
scan(root);
assert.ok(scanned>50,'Expected complete Wreckoning source inventory');
assert.deepEqual(rows,[],'Retired architecture must not be referenced');
console.log('Legacy dependency retirement verified: '+retired.length+' modules absent, zero recursive source references across '+scanned+' files');
