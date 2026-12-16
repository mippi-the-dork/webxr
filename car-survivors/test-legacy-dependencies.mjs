import assert from 'node:assert/strict';
import {readdirSync,readFileSync,existsSync} from 'node:fs';
const root=new URL('./',import.meta.url);
const retired=['track.mjs','visibility.mjs','environment3d.mjs','track3d.mjs','landmarks.mjs','legacy-movement.mjs','legacy-population.mjs','traffic.mjs','formations.mjs','enemy-entry.mjs','legacy-combat-geometry.mjs'];
for(const name of retired)assert.ok(!existsSync(new URL(name,root)),name+' must remain retired');
const rows=[];
for(const name of readdirSync(root).filter(n=>/\.(mjs|js|html)$/.test(n)).sort()){
 if(name==='test-legacy-dependencies.mjs')continue;
 const source=readFileSync(new URL(name,root),'utf8');
 const refs=retired.filter(p=>source.includes('./'+p));
 const legacyExports=[...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/sim\.mjs['"]/g)].flatMap(m=>m[1].split(',').map(x=>x.trim()).filter(x=>/^(move|clampPoint|MID|wrap|TAU)\b/.test(x)));
 if(refs.length||legacyExports.length)rows.push({name,refs,legacyExports});
}
assert.deepEqual(rows,[],'Retired architecture must not be referenced');
console.log('Legacy dependency retirement verified: '+retired.length+' modules absent, zero root source references');
