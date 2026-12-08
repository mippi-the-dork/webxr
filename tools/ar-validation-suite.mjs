// Repeatable local screening, no runtime service. Optional Playwright is only
// a developer dependency. Use --unit-only, --browser-only, or default (both).
import {createServer} from 'node:http';
import {createReadStream,statSync,readdirSync} from 'node:fs';
import {dirname,join,resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const argv=new Set(process.argv.slice(2));
if([...argv].some(a=>!['--unit-only','--browser-only'].includes(a))||argv.size>1)throw Error('Use --unit-only or --browser-only');
const run=(script,args=[],env={})=>new Promise(resolve=>{const child=spawn(process.execPath,[script,...args],{cwd:root,stdio:'inherit',env:{...process.env,...env}});child.once('error',()=>resolve(1));child.once('exit',code=>resolve(code??1));});
const failures=[];
const check=async(name,args,env={})=>{console.log('\n== '+name+' ==');if(await run(args[0],args.slice(1),env))failures.push(name);};
if(!argv.has('--browser-only')){
 const files=['tests','ice-cream-park/tests','tactical-gym/tests'].flatMap(dir=>readdirSync(join(root,dir)).filter(n=>n.endsWith('.test.mjs')).sort().map(n=>dir+'/'+n));
 await check('Unit and game regression',['--test','--test-concurrency=1',...files]);
}
if(!argv.has('--unit-only')){
 const types={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav'};
 const server=createServer((req,res)=>{
  try{const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);let file=resolve(root,'.'+path);if(file!==root&&!file.startsWith(root+sep))throw Error('Invalid path');if(statSync(file).isDirectory())file=join(file,'index.html');const stat=statSync(file);if(!stat.isFile())throw Error('Missing file');res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-store'});if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end('Not found');}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,env={AR_BASE:base,AR_BROWSER:'chromium',AR_DURATION_SECONDS:'10'};
 try{
  for(const name of ['ar-render-browser-check','ar-preflight-browser-check','ar-timing-browser-check','ar-image-fault-browser-check','ar-graphics-browser-check','ar-surface-fault-browser-check','ar-browser-check','ar-tactical-browser-check','ar-compiler-browser-check','ar-guide-browser-check','ar-calibration-browser-check','ar-marker-browser-check']){
   await check(name,['tools/'+name+'.mjs'],env);
  }
  await check('ar-timing fallback',['tools/ar-timing-browser-check.mjs'],{...env,AR_TIMING_FALLBACK:'1'});
 }finally{server.close();}
}
if(failures.length){console.error('FAILED: '+failures.join(', '));process.exitCode=1;}else console.log('All selected AR checks passed.');
