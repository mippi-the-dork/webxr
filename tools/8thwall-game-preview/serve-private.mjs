// Private, authenticated local HTTPS static host. Node 20+; no external dependencies.
import {createServer} from 'node:https';
import {readFile,realpath,stat} from 'node:fs/promises';
import {resolve,relative,isAbsolute,extname,sep} from 'node:path';
import {timingSafeEqual} from 'node:crypto';
const [directory,cert,key,bind='127.0.0.1',port='8443']=process.argv.slice(2);
const secret=process.env.AR_PREVIEW_PASSWORD;
if(!directory||!cert||!key||!secret||secret.length<16)throw Error('Usage: AR_PREVIEW_PASSWORD=<16+ chars> node serve-private.mjs STAGED_DIR CERT KEY [PRIVATE_BIND_IP] [PORT]');
const root=await realpath(directory);
const [certificate,privateKey]=await Promise.all([readFile(cert),readFile(key)]);
await stat(resolve(root,'ENGINE-SHA256SUMS'));await stat(resolve(root,'index.html'));
const expected=Buffer.from('Basic '+Buffer.from('tester:'+secret).toString('base64'));
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.json':'application/json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.txt':'text/plain'};
const inside=path=>{const rel=relative(root,path);return !isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep);};
const server=createServer({cert:certificate,key:privateKey,minVersion:'TLSv1.2'},async(req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 const auth=Buffer.from(req.headers.authorization??'');
 if(auth.length!==expected.length||!timingSafeEqual(auth,expected)){res.writeHead(401,{'WWW-Authenticate':'Basic realm="Private AR preview"'});res.end('Authorization required');return;}
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
 try{let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'https://localhost').pathname));if(!inside(path))throw Error();if((await stat(path)).isDirectory())path=resolve(path,'index.html');path=await realpath(path);if(!inside(path))throw Error();const info=await stat(path);if(!info.isFile())throw Error();res.setHeader('Content-Type',mime[extname(path)]??(path.endsWith('/LICENSE')?'text/plain':'application/octet-stream'));res.setHeader('Content-Length',info.size);if(req.method==='HEAD'){res.end();return;}res.end(await readFile(path));}catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
if(bind==='0.0.0.0'||bind==='::')throw Error('Specify a private interface address, not all interfaces');
server.listen(Number(port),bind,()=>console.log('Private preview: https://'+bind+':'+port+' (tester; password from environment)'));
