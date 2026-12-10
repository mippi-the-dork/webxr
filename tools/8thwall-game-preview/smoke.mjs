// Local game-only black-box smoke; no proprietary code inspection or tracker benchmarking.
import {chromium,webkit,devices} from 'playwright';
import {classifyIntegration} from './application-rules.mjs';
import {createServer} from 'node:http';
import {readFile,writeFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const [directory,output,engine='chromium']=process.argv.slice(2),root=resolve(directory);
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.json':'application/json','.png':'image/png','.css':'text/css','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(path!==root&&!path.startsWith(root+sep))throw Error('path');if((await stat(path)).isDirectory())path=resolve(path,'index.html');res.setHeader('Content-Type',mime[extname(path)]??'application/octet-stream');res.end(await readFile(path));}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
const report={engine,checks:[],external:[],missing:[],errors:[],stages:[],camera:{},passed:false,integrationOutcome:'failed',cameraLifecycleValidated:false,physicalTrackingValidated:false};
let browser;
try{
 browser=await (engine==='webkit'?webkit:chromium).launch(engine==='chromium'?{args:['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-angle=swiftshader','--enable-unsafe-swiftshader']}:{});
 const profile=engine==='webkit'?'iPhone 13':'Pixel 7';
 const context=await browser.newContext({...devices[profile],serviceWorkers:'block'});
 report.profile=profile;
 // WebKit's Playwright permission override does not support camera.
 if(engine==='chromium'){await context.grantPermissions(['camera'],{origin});report.permissionOverride='granted';}else report.permissionOverride='browser default';
 const p=await context.newPage();
 let stage='load';
 p.on('pageerror',e=>report.errors.push({stage,message:e.message,stack:String(e.stack??'').split('\n').slice(0,8).map(line=>line.replaceAll(origin,'LOCAL'))}));
 await context.addInitScript(()=>{
  const devices=navigator.mediaDevices;
  const tracks=new Set();
  const state={requests:0,resolved:0,rejected:0,legacyRequests:0,videoStreams:0,failures:[],constraints:[]};
  const remember=stream=>{for(const track of stream?.getTracks?.()??[])tracks.add(track);};
  if(devices?.getUserMedia){
   const original=devices.getUserMedia.bind(devices);
   devices.getUserMedia=async(...args)=>{state.requests++;const video=args[0]?.video;state.constraints.push({video:typeof video==='object'?{facingMode:video.facingMode??null,width:video.width??null,height:video.height??null,deviceIdSpecified:!!video.deviceId}:video??null});try{const stream=await original(...args);state.resolved++;remember(stream);return stream;}catch(e){state.rejected++;state.failures.push({name:e.name,constraint:e.constraint??null});throw e;}};
  }
  for(const name of ['getUserMedia','webkitGetUserMedia','mozGetUserMedia']){
   if(typeof navigator[name]!=='function')continue;
   const original=navigator[name].bind(navigator);
   navigator[name]=(constraints,success,failure)=>{state.legacyRequests++;return original(constraints,stream=>{remember(stream);success(stream);},error=>{state.failures.push({name:error.name,constraint:error.constraint??null});failure?.(error);});};
  }
  const descriptor=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'srcObject');
  if(descriptor?.set&&descriptor.configurable){
   Object.defineProperty(HTMLMediaElement.prototype,'srcObject',{...descriptor,set(value){descriptor.set.call(this,value);if(value?.getTracks){state.videoStreams++;remember(value);}}});
  }
  window.gameSmokeCamera=()=>{for(const video of document.querySelectorAll('video'))remember(video.srcObject);return {...state,tracks:tracks.size,live:[...tracks].filter(t=>t.readyState==='live').length,liveVideo:[...tracks].filter(t=>t.kind==='video'&&t.readyState==='live').length};};
 });
 p.on('response',r=>{if(r.status()>=400)report.missing.push({path:new URL(r.url()).pathname,status:r.status()});});
 await context.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==origin&&!['blob:','data:'].includes(u.protocol)){report.external.push(u.origin);return r.abort();}return r.continue();});
 // Probe browser camera independently, on a blank same-origin page before engine load.
 await context.route(origin+'/camera-probe',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Camera capability probe</title>'}));
 const probe=await context.newPage();
 try{await probe.goto(origin+'/camera-probe');report.browserCamera=await probe.evaluate(async()=>{const result={secureContext:isSecureContext,api:!!navigator.mediaDevices?.getUserMedia,tests:[]};if(!result.api)return result;for(const video of [true,{facingMode:{ideal:'environment'}},{facingMode:{exact:'environment'}}]){let stream;try{let expired=false;let timer;const pending=navigator.mediaDevices.getUserMedia({video,audio:false}).then(value=>{if(expired){value.getTracks().forEach(t=>t.stop());throw new Error('Probe expired');}return value;});try{stream=await Promise.race([pending,new Promise((_,reject)=>{timer=setTimeout(()=>{expired=true;reject(new DOMException('Camera probe timed out','TimeoutError'));},4000);})]);}finally{clearTimeout(timer);}result.tests.push({video,ok:stream.getVideoTracks().some(t=>t.readyState==='live'),facingMode:stream.getVideoTracks()[0]?.getSettings().facingMode??null});}catch(e){result.tests.push({video,ok:false,name:e.name,constraint:e.constraint??null});}finally{stream?.getTracks().forEach(t=>t.stop());}}return result;});}finally{await probe.close();}
 await p.goto(origin+'/');
 await p.waitForFunction(()=>!document.querySelector('#start').disabled||document.querySelector('#status').textContent.includes('unavailable'),null,{timeout:30000});
 if(await p.locator('#start').isDisabled())throw Error(await p.locator('#status').textContent());
 report.checks.push('local engine script initialized');
 // Actual API, no injected poses. Desktop camera/motion cannot establish physical tracking.
 stage='start';
 await p.locator('#start').tap();
 await p.waitForFunction(()=>!document.querySelector('#stop').disabled||document.querySelector('#status').textContent.includes('Retry AR')||document.querySelector('#view').dataset.phase==='ended',null,{timeout:25000});
 await p.waitForFunction(()=>document.querySelector('#view').dataset.phase==='active'||document.querySelector('#view').dataset.phase==='ended',null,{timeout:25000});
 report.startStatus=await p.locator('#status').textContent();
 report.stages.push(await p.locator('#view').getAttribute('data-phase'));
 const active=report.stages[0]==='active';
 // Active pipeline can precede camera availability. Observe for a bounded interval.
 let cameraObserved=true;
 try{await p.waitForFunction(()=>window.gameSmokeCamera().liveVideo>0||document.querySelector('#view').dataset.phase==='ended',null,{timeout:10000});cameraObserved=(await p.evaluate(()=>window.gameSmokeCamera())).liveVideo>0;}catch{cameraObserved=false;}
 report.camera.beforeExit=await p.evaluate(()=>window.gameSmokeCamera());
 report.camera.statusesBeforeExit=JSON.parse(await p.locator('#view').getAttribute('data-camera-statuses')??'[]');
 report.camera.observed=cameraObserved;
 // Always exercise exit even if acquisition could not be independently observed.
 stage='exit';
 if(!await p.locator('#stop').isDisabled())await p.locator('#stop').tap();
 report.endStatus=await p.locator('#status').textContent();
 await p.waitForFunction(()=>window.gameSmokeCamera().live===0,null,{timeout:10000});
 report.camera.afterExit=await p.evaluate(()=>window.gameSmokeCamera());
 report.camera.statusesAfterExit=JSON.parse(await p.locator('#view').getAttribute('data-camera-statuses')??'[]');
 if(cameraObserved)report.checks.push('observed camera tracks ended after exit');
 await p.waitForTimeout(500);
 const blocked=await p.locator('#place').isDisabled()&&await p.locator('#confirm').isDisabled()&&await p.locator('#stop').isDisabled();
 if(!blocked)throw Error('Interaction enabled after exit');
 report.checks.push('exit blocks placement and interaction');
 if(report.external.length||report.missing.length||report.errors.length)throw Error('Network or page errors; inspect report');
 const statuses=report.camera.statusesBeforeExit;
 report.integrationOutcome=classifyIntegration({active,observed:cameraObserved,videoReady:statuses.includes('hasVideo'),desktop:statuses.includes('hasDesktop3D'),ended:await p.locator('#view').getAttribute('data-phase')==='ended',blocked,clean:!report.errors.length&&!report.external.length&&!report.missing.length&&!/Stop error:|Cleanup error:/.test(report.endStatus),release:report.camera.afterExit.live===0,probe:report.browserCamera.tests[2],terminalFailure:statuses.includes('failed')&&report.startStatus.startsWith('Camera unavailable or permission denied.')});
 if(report.integrationOutcome==='failed')throw Error('Integration acceptance not met');
 report.cameraLifecycleValidated=report.integrationOutcome==='camera-smoke-passed';
 report.retries=[];
 stage='fallback';
 await p.locator('#fallback-toggle').tap();
 await p.locator('#fallback-board button').nth(6).tap();
 await p.locator('#fallback-board button').nth(6).tap();
 await p.locator('#fallback-board button').nth(12).tap();
 if(await p.locator('#score').textContent()!=='Tiles selected: 2')throw Error('Fallback selection or deduplication failed');
 await p.locator('#fallback-toggle').tap();
 if(await p.locator('#fallback-board').isVisible())throw Error('Fallback did not hide');
 report.checks.push('regular board selection and duplicate protection');
 if(report.integrationOutcome==='camera-unavailable-handled'){
  for(let i=2;i<=10;i++){
   stage='retry-'+i;
   await p.locator('#start').tap();
   await p.waitForFunction(()=>document.querySelector('#view').dataset.phase==='ended',null,{timeout:25000});
   await p.waitForTimeout(150);
   const result=await p.evaluate(()=>({status:document.querySelector('#status').textContent,diagnostic:JSON.parse(document.querySelector('#diagnostic').textContent),camera:window.gameSmokeCamera(),blocked:['place','confirm','stop'].every(id=>document.getElementById(id).disabled)}));
   const failures=[];
   if(result.diagnostic.attempts!==i)failures.push('attempt-count');
   if(result.diagnostic.history.filter(x=>x.event==='engine-configured').length!==1)failures.push('configuration-count');
   if(result.diagnostic.cleanupFailed)failures.push('cleanup');
   if(!result.blocked)failures.push('interaction');
   if(result.camera.live!==0)failures.push('live-camera');
   if(!result.diagnostic.cameraStatuses.includes('failed'))failures.push('missing-failed-status');
   if(!result.status.startsWith('Camera unavailable or permission denied.'))failures.push('unexpected-terminal-message');
   if(result.diagnostic.selectedTiles!==2)failures.push('lost-game-state');
   report.retries.push({attempt:i,...result,failures});
   if(failures.length)break;
  }
 }
 stage='fresh-page';
 await Promise.all([p.waitForNavigation({waitUntil:'load'}),p.locator('#fresh-page').tap()]);
 await p.waitForFunction(()=>document.querySelector('#view').dataset.phase==='idle',null,{timeout:30000});
 if(await p.locator('#score').textContent()!=='Tiles selected: 2')throw Error('Fresh page lost board state');
 await p.locator('#fallback-toggle').tap();
 if(await p.locator('#fallback-board button').nth(6).getAttribute('aria-pressed')!=='true'||await p.locator('#fallback-board button').nth(12).getAttribute('aria-pressed')!=='true')throw Error('Fresh page did not restore tile identities');
 report.checks.push('fresh engine page preserves tile selection');
 await p.locator('#fallback-toggle').tap();
 stage='cancel';
 // Dispatch both real application handlers in one browser task, without injecting poses.
 report.cancelRequest=await p.evaluate(()=>{document.querySelector('#start').click();document.querySelector('#stop').click();return {phase:document.querySelector('#view').dataset.phase,blocked:['start','stop','place','confirm'].every(id=>document.getElementById(id).disabled),diagnostic:JSON.parse(document.querySelector('#diagnostic').textContent)};});
 if(!report.cancelRequest.blocked||!report.cancelRequest.diagnostic.cancelRequested)throw Error('Cancellation did not immediately block interaction');
 await p.waitForFunction(()=>document.querySelector('#view').dataset.phase==='ended',null,{timeout:25000});
 await p.waitForTimeout(1000);
 report.cancellation=await p.evaluate(()=>({status:document.querySelector('#status').textContent,diagnostic:JSON.parse(document.querySelector('#diagnostic').textContent),camera:window.gameSmokeCamera()}));
 if(report.cancellation.diagnostic.cleanupFailed||report.cancellation.camera.live!==0||!report.cancellation.status.startsWith('AR startup cancelled.'))throw Error('Cancellation acceptance not met');
 report.checks.push('startup cancellation waits for engine callback with interaction blocked');
 stage='diagnostic';
 await p.locator('#diagnostics summary').tap();
 const d=JSON.parse(await p.locator('#diagnostic').textContent());
 if(d.phase!=='ended'||d.physicalTrackingValidated!==false||d.cleanupFailed)throw Error('Invalid diagnostic report');
 report.diagnostic=d;
 stage='export';
 const downloadPromise=p.waitForEvent('download',{timeout:10000});
 await p.locator('#save-report').tap();
 const download=await downloadPromise;
 const exported=JSON.parse(await readFile(await download.path(),'utf8'));
 if(download.suggestedFilename()!=='ar-preview-report.json'||exported.phase!==d.phase||exported.selectedTiles!==d.selectedTiles||exported.physicalTrackingValidated!==false)throw Error('Report export mismatch');
 report.checks.push('diagnostic JSON export');
 if(report.errors.length||report.external.length||report.missing.length)throw Error('Retry or diagnostic errors');
 if(report.retries.some(x=>x.failures.length))throw Error('Same-page retry remains unresolved; inspect retry failures');
 report.passed=true;
}catch(e){report.failure=String(e);}
finally{await browser?.close();server.close();await writeFile(output,JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)process.exitCode=1;}
