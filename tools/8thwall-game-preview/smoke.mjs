// Local game-only black-box smoke; no proprietary code inspection or tracker benchmarking.
import {chromium,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const [directory,output,engine='chromium']=process.argv.slice(2),root=resolve(directory);
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.json':'application/json','.png':'image/png','.css':'text/css','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(path!==root&&!path.startsWith(root+sep))throw Error('path');if((await stat(path)).isDirectory())path=resolve(path,'index.html');res.setHeader('Content-Type',mime[extname(path)]??'application/octet-stream');res.end(await readFile(path));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const report={engine,checks:[],external:[],missing:[],errors:[],passed:false,physicalTrackingValidated:false};
let browser;
try{
 browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chromium'?{args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const p=await context.newPage();
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('response',r=>{if(r.status()>=400)report.missing.push({path:new URL(r.url()).pathname,status:r.status()});});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin&&!['blob:','data:'].includes(u.protocol)){report.external.push(u.origin);return r.abort();}return r.continue();});
 await p.goto(origin+'/');
 await p.waitForFunction(()=>!document.querySelector('#start').disabled||document.querySelector('#status').textContent.includes('unavailable'),null,{timeout:30000});
 if(await p.locator('#start').isDisabled())throw Error(await p.locator('#status').textContent());
 report.checks.push('local engine script initialized');
 // Actual API, no injected poses. Desktop camera/motion cannot establish physical tracking.
 await p.locator('#start').click();
 await p.waitForFunction(()=>!document.querySelector('#stop').disabled||document.querySelector('#status').textContent.includes('Reload'),null,{timeout:25000});
 report.startStatus=await p.locator('#status').textContent();
 if(!await p.locator('#stop').isDisabled())await p.locator('#stop').click();
 report.endStatus=await p.locator('#status').textContent();
 if(!await p.locator('#place').isDisabled()||!await p.locator('#confirm').isDisabled())throw Error('Interaction enabled after exit');
 report.checks.push('exit blocks placement and interaction');
 if(report.external.length||report.missing.length||report.errors.length)throw Error('Network or page errors; inspect report');
 report.passed=true;
}catch(e){report.failure=String(e);}
finally{await browser?.close();server.close();await writeFile(output,JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)process.exitCode=1;}
