import test from 'node:test';
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {resolve,relative} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url)),dir=resolve(root,'shared/ar/vendor');
test('pinned tracking vendor snapshot and license notices match all recorded SHA-256 hashes',()=>{
 const manifest=JSON.parse(readFileSync(resolve(dir,'integrity.json'),'utf8'));
 const files=readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()&&!['integrity.json','README.md'].includes(f.name)).map(f=>relative(root,resolve(f.parentPath??f.path,f.name)).replaceAll('\\','/')).sort();
 assert.deepEqual(Object.keys(manifest).sort(),files);
 for(const [path,hash] of Object.entries(manifest))assert.equal(createHash('sha256').update(readFileSync(resolve(root,path))).digest('hex'),hash,path);
 assert.ok(files.some(x=>x.endsWith('/tinyvio-slam.wasm')));assert.ok(files.some(x=>x.includes('mindar/LICENSE')));assert.ok(files.some(x=>x.includes('viro/LICENSE')));
});
