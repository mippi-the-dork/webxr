// Actual original distribution: byte delivery only, no code inspection or tracking comparison.
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn,execFileSync} from 'node:child_process';
import {createServer} from 'node:net';
import {request} from 'node:https';
import {randomBytes,createHash} from 'node:crypto';
const root=process.argv[2],work=await mkdtemp(join(tmpdir(),'ar-https-'));
let child;
try{
 const tls=join(work,'tls');
 execFileSync(process.execPath,[fileURLToPath(new URL('./create-private-tls.mjs',import.meta.url)),tls,'127.0.0.1'],{stdio:'pipe'});
 const ca=await readFile(join(tls,'ca.pem'));
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const password=randomBytes(24).toString('hex'),auth='Basic '+Buffer.from('tester:'+password).toString('base64');
 child=spawn(process.execPath,[fileURLToPath(new URL('./serve-private.mjs',import.meta.url)),root,join(tls,'cert.pem'),join(tls,'key.pem'),'127.0.0.1',String(port)],{env:{...process.env,AR_PREVIEW_PASSWORD:password},stdio:['ignore','pipe','pipe']});
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server startup timeout')),10000);child.once('error',e=>{clearTimeout(timer);reject(e)});child.once('exit',code=>{clearTimeout(timer);reject(Error('Server exited '+code))});child.stdout.on('data',d=>{if(String(d).includes('Private preview:')){clearTimeout(timer);resolve();}});});
 const get=(path,authorization=auth)=>new Promise((resolve,reject)=>{const req=request({hostname:'127.0.0.1',port,path,ca,headers:authorization?{Authorization:authorization}:{}},res=>{const chunks=[];res.on('data',d=>chunks.push(d));res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}));res.on('error',reject);});req.on('error',reject);req.setTimeout(10000,()=>req.destroy(Error('Timeout')));req.end();});
 const rows=(await readFile(join(root,'ENGINE-SHA256SUMS'),'utf8')).trim().split(/\r?\n/);
 let bytes=0,files=0;
 for(const row of rows){const [,hash,name]=/^([a-f0-9]{64})  (engine\/.+)$/.exec(row);const path='/'+name.split('/').map(encodeURIComponent).join('/');assert.equal((await get(path,null)).status,401);const res=await get(path);assert.equal(res.status,200);assert.equal(createHash('sha256').update(res.body).digest('hex'),hash);if(name.endsWith('.js'))assert.equal(res.headers['content-type'],'text/javascript');if(name.endsWith('.wasm'))assert.equal(res.headers['content-type'],'application/wasm');files++;bytes+=res.body.length;}
 for(const name of ['index.html','preview.mjs','application-rules.mjs','performance-metrics.mjs','three.module.js','three.core.js','THREE-LICENSE.txt']){const res=await get('/'+name);assert.equal(res.status,200);assert.deepEqual(res.body,await readFile(join(root,name)));}
 console.log(JSON.stringify({authenticatedEngineFiles:files,unauthenticatedEngineFilesRejected:files,applicationFiles:7,engineBytesDelivered:bytes,certificateVerified:true,physicalTrackingValidated:false}));
}finally{if(child&&child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done;}await rm(work,{recursive:true,force:true});}
