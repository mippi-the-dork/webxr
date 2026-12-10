// Synthetic static fixtures only; no original engine needed.
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,symlink,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {request} from 'node:https';
import {createServer} from 'node:net';
import {randomBytes} from 'node:crypto';
const work=await mkdtemp(join(tmpdir(),'private-preview-check-'));
let child;
try{
 const root=join(work,'site');await mkdir(root);await mkdir(join(root,'engine'));
 for(const [file,body] of [['index.html','fixture'],['ENGINE-SHA256SUMS','fixture'],['engine/test.wasm','wasm-fixture'],['engine/test.mjs','export {};'],['engine/LICENSE','notice']])await writeFile(join(root,file),body);
 await writeFile(join(work,'outside.txt'),'outside');await symlink(join(work,'outside.txt'),join(root,'escape.txt'));
 const cert=join(work,'cert.pem'),key=join(work,'key.pem');
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1','-keyout',key,'-out',cert],{stdio:'ignore'});
 const ca=await (await import('node:fs/promises')).readFile(cert);
 const socket=createServer();await new Promise(r=>socket.listen(0,'127.0.0.1',r));const port=socket.address().port;await new Promise(r=>socket.close(r));
 const password=randomBytes(24).toString('hex'),auth='Basic '+Buffer.from('tester:'+password).toString('base64');
 child=spawn(process.execPath,[new URL('./serve-private.mjs',import.meta.url).pathname,root,cert,key,'127.0.0.1',String(port)],{env:{...process.env,AR_PREVIEW_PASSWORD:password},stdio:['ignore','pipe','pipe']});
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server startup timeout')),10000);child.once('error',e=>{clearTimeout(timer);reject(e)});child.once('exit',code=>{clearTimeout(timer);reject(Error('Server exited '+code))});child.stdout.on('data',d=>{if(String(d).includes('Private preview:')){clearTimeout(timer);resolve();}});});
 const get=(path,authorization=auth,method='GET')=>new Promise((resolve,reject)=>{const req=request({hostname:'127.0.0.1',port,path,method,ca,headers:authorization?{Authorization:authorization}:{}},res=>{let body='';res.on('data',d=>body+=d);res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body}));});req.on('error',reject);req.setTimeout(5000,()=>req.destroy(Error('Timeout')));req.end();});
 let count=0;const status=async(path,expected,a=auth,m='GET')=>{const result=await get(path,a,m);assert.equal(result.status,expected,path);count++;return result;};
 await status('/',401,null);await status('/engine/test.wasm',401,'Basic invalid');const page=await status('/',200);assert.equal(page.body,'fixture');assert.equal(page.headers['cache-control'],'no-store');assert.equal(page.headers['cross-origin-resource-policy'],'same-origin');
 assert.equal((await status('/engine/test.wasm',200)).headers['content-type'],'application/wasm');assert.equal((await status('/engine/test.mjs',200)).headers['content-type'],'text/javascript');assert.equal((await status('/engine/LICENSE',200)).body,'notice');assert.equal((await status('/',200,auth,'HEAD')).body,'');
 await status('/',405,auth,'POST');await status('/missing',404);await status('/%2e%2e/outside.txt',404);await status('/escape.txt',404);await status('/%5coutside.txt',404);
 console.log(JSON.stringify({httpsCases:count,certificateVerified:true,syntheticFixtures:true}));
}finally{if(child&&child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done;}await rm(work,{recursive:true,force:true});}
