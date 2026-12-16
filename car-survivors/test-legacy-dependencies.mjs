import {readdirSync,readFileSync} from 'node:fs';
const root=new URL('./',import.meta.url);
const rows=[];
for(const name of readdirSync(root).filter(n=>n.endsWith('.mjs')).sort()){
 if(name==='test-legacy-dependencies.mjs')continue;
 const source=readFileSync(new URL(name,root),'utf8');
 const refs=[...source.matchAll(/['"]\.\/(track|visibility)\.mjs['"]/g)].map(m=>m[1]);
 const legacyExports=[...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/sim\.mjs['"]/g)].flatMap(m=>m[1].split(',').map(x=>x.trim()).filter(x=>/^(move|clampPoint|MID|wrap|TAU)\b/.test(x)));
 if(refs.length||legacyExports.length)rows.push({name,refs,legacyExports});
}
console.log('Legacy dependency inventory '+JSON.stringify(rows));
