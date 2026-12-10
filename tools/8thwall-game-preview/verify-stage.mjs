// Verify staged original distribution byte integrity, without inspecting engine code.
import {readFile,readdir,realpath} from 'node:fs/promises';
import {resolve,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=await realpath(process.argv[2]);
const rows=(await readFile(resolve(root,'ENGINE-SHA256SUMS'),'utf8')).trim().split(/\r?\n/);
const listed=new Set();
for(const row of rows){const match=/^([a-f0-9]{64})  (engine\/[^\r\n]+)$/.exec(row);assert.ok(match,'Invalid manifest row');const [,hash,name]=match;assert.ok(!listed.has(name),'Duplicate path');const path=await realpath(resolve(root,name));assert.ok(path.startsWith(resolve(root,'engine')+sep),'Path escapes engine');assert.equal(createHash('sha256').update(await readFile(path)).digest('hex'),hash,name);listed.add(name);}
async function walk(dir){const entries=await readdir(dir,{withFileTypes:true});for(const entry of entries){const path=resolve(dir,entry.name);if(entry.isDirectory())await walk(path);else{assert.ok(entry.isFile(),'Unexpected non-file');assert.ok(listed.delete(relative(root,path).split(sep).join('/')),'Unlisted file');}}}
await walk(resolve(root,'engine'));assert.equal(listed.size,0);
for(const name of ['index.html','preview.mjs','application-rules.mjs','performance-metrics.mjs','three.module.js','three.core.js','THREE-LICENSE.txt','engine/LICENSE','engine/dist/xr.js'])assert.ok((await readFile(resolve(root,name))).length>0,name);
console.log(JSON.stringify({verifiedEngineFiles:rows.length,requiredAssets:9,physicalTrackingValidated:false}));
