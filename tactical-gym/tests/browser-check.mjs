// Optional browser smoke test. Playwright and the executable are test-only.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {EXPEDITION_KEY,validExpedition} from '../expedition.mjs';
import {runExpedition} from './expedition-audit.mjs';
import {fresh,key,SAVE_KEY} from '../sim.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const executablePath=process.env.TACTICAL_CHROMIUM||undefined;
const args=['--no-sandbox','--enable-unsafe-swiftshader'];
if(process.env.TACTICAL_NO_GPU)args.push('--disable-gpu','--disable-software-rasterizer','--no-zygote','--single-process');
const browser=await chromium.launch({headless:true,executablePath,args});
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const root=new URL('../../',import.meta.url);
 const contentTypes={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
 await p.route('https://tactical.test/**',async route=>{try{const path=new URL(route.request().url()).pathname.replace(/^\//,'');const name=path.endsWith('/')?path+'index.html':path;const content=await readFile(new URL(name,root));const ext=name.slice(name.lastIndexOf('.'));await route.fulfill({body:content,contentType:contentTypes[ext]||'application/octet-stream'});}catch{await route.fulfill({status:404,body:'Not found'});}});
 await p.addInitScript(({key,scoop})=>{localStorage.setItem('ice-cream-park-v3',scoop);},{key:SAVE_KEY,scoop:'untouched'});
 await p.goto('https://tactical.test/tactical-gym/?view=2d');
 await p.waitForSelector('[data-unit="v"]');
 const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY);
 const initial=await state();assert.equal(initial.round,1);
 await p.locator('[data-action="move"]').click();
 await p.locator('[data-tile="'+key(0,2)+'"]').click();
 let s=await state();assert.equal(s.units.find(u=>u.id==='v').pos,key(0,2));assert.equal(s.units.find(u=>u.id==='v').ap,1);
 await p.locator('#undo').click();assert.equal((await state()).units.find(u=>u.id==='v').pos,initial.units[0].pos);
 await p.locator('[data-unit="g"]').click();await p.locator('[data-action="raise"]').click();await p.locator('[data-tile="'+key(1,4)+'"]').hover();assert.match(await p.locator('#details').textContent(),/Opens 1 firing lane/);await p.locator('[data-tile="'+key(1,4)+'"]').click();assert.equal((await state()).tiles[key(1,4)].h,1);
 await p.locator('#end').click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).round===2,SAVE_KEY);await p.waitForFunction(()=>!document.getElementById('end').disabled);
 const saved=await state();await p.reload();await p.waitForSelector('[data-unit="v"]');assert.deepEqual(await state(),saved);
 await p.locator('#debug-toggle').click();await p.getByRole('button',{name:'Ledge · Shove the adjacent enemy east'}).click();await p.locator('[data-action="shove"]').click();assert.equal(await p.locator('[data-tile="'+key(3,4)+'"] .impact-number').textContent(),'−3');await p.locator('[data-tile="'+key(3,4)+'"]').hover();assert.match(await p.locator('#details').textContent(),/Fall/);await p.locator('[data-tile="'+key(3,4)+'"]').click();assert.match(await p.locator('#details').textContent(),/Fall/);assert.deepEqual(await state(),saved);
 if(process.env.TACTICAL_SCREENSHOT)await p.screenshot({path:process.env.TACTICAL_SCREENSHOT});
 await p.locator('#debug-toggle').click();await p.getByRole('button',{name:'Return to saved encounter'}).click();assert.deepEqual(await state(),saved);
 // Complete the authored courier route using the real board and UI.
 await p.locator('#encounters').click();await p.locator('[data-mission="escort"]').click();
 assert.match(await p.locator('#objective-goal').textContent(),/Deliver/);assert.equal(await p.locator('.objective-tile').count(),1);assert.equal(await p.locator('.courier-tile').count(),1);
 assert.match(await p.locator('#save-status').textContent(),/not saved/);
 const courierRoute=[['g','lower',24],['g','move',25],['v','move',32],['r','move',24],['end'],['r','reposition',39],['g','move',10],['g','move',12]];
 for(const [id,a,t] of courierRoute){
  if(id==='end'){await p.locator('#end').click();await p.waitForFunction(()=>!document.getElementById('end').disabled);continue;}
  await p.locator('[data-unit="'+id+'"]').click();await p.locator('[data-action="'+a+'"]').click();await p.locator('[data-tile="'+t+'"]').click();
 }
 assert.equal(await p.locator('#result-title').textContent(),'Victory');assert.match(await p.locator('#result-detail').textContent(),/Courier reached the exit/);assert.deepEqual(await state(),saved);
 await p.locator('#encounters').click();await p.locator('[data-mission="capture"]').click();assert.equal(await p.locator('.objective-tile').count(),2);assert.match(await p.locator('#objective-progress').textContent(),/0\/2 held/);
 await p.locator('#encounters').click();await p.getByRole('button',{name:'Return to saved encounter'}).click();assert.deepEqual(await state(),saved);
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){
  await p.setViewportSize(viewport);await p.waitForTimeout(150);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);const box=await p.locator('#flat-board').boundingBox();assert.ok(box.width>100&&box.height>30);assert.ok((await p.locator('#end').boundingBox()).y<viewport.height);
  await p.locator('#encounters').click();await p.locator('[data-mission="capture"]').click();assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.equal(await p.locator('.objective-tile').count(),2);assert.equal(await p.locator('#objective-progress').getAttribute('hidden'),null);assert.match(await p.locator('#objective-progress').textContent(),/0\/2 held/);assert.ok((await p.locator('#end').boundingBox()).y<viewport.height);await p.locator('#encounters').click();await p.getByRole('button',{name:'Return to saved encounter'}).click();assert.deepEqual(await state(),saved);
 }
 // Behavior fixtures exercise the same action drawer and board previews.
 await p.setViewportSize({width:1280,height:800});
 for(const [name,id,a,t,secondary,pattern] of [
  ['Aftershock · shove downhill','v','shove',key(2,3),key(3,2),/Aftershock/],
  ['Ricochet · aligned targets','r','shoot',key(3,3),key(5,3),/Ricochet/],
  ['Fault Line · create a ramp','g','lower',key(2,3),key(2,2),/Fault Line/],
  ['Bulwark Stance · protect the Ranger','v','guard',key(3,4),null,/guarded/]
 ]){
  await p.locator('#debug-toggle').click();await p.getByRole('button',{name,exact:true}).click();
  await p.locator('[data-unit="'+id+'"]').click();await p.locator('[data-action="'+a+'"]').click();
  const tile=p.locator('[data-tile="'+t+'"]');await tile.hover();assert.match(await p.locator('#details').textContent(),pattern);
  if(secondary!==null)assert.ok(await p.locator('[data-tile="'+secondary+'"].secondary-preview').count());
  await tile.click();assert.match(await p.locator('#details').textContent(),pattern);
  if(a==='guard')assert.equal(await p.locator('.flat-tile.guarded').count(),1);
  assert.deepEqual(await state(),saved);
 }
 await p.locator('#debug-toggle').click();await p.getByRole('button',{name:'Return to saved encounter'}).click();
 // Controlled lab comparisons, role readability and secondary effects in live UI.
 await p.locator('#encounters').click();await p.getByRole('button',{name:'Build Lab · Compare squad loadouts'}).click();
 await p.locator('[data-lab-map="ridge"]').click();await p.locator('[data-lab-build="control"]').click();
 assert.match(await p.locator('#encounter-name').textContent(),/Broken Causeway · Terrain control/);
 assert.match(await p.locator('#objective-progress').textContent(),/Fault Line \+ Aftershock/);
 assert.match(await p.locator('#save-status').textContent(),/not saved/);
 await p.locator('[data-tile="'+key(2,3)+'"]').click();assert.match(await p.locator('#details').textContent(),/Sentinel.*Holds its post/);
 await p.locator('[data-unit="g"]').click();await p.locator('[data-action="lower"]').click();
 await p.locator('[data-tile="'+key(3,3)+'"]').click();assert.equal(await p.locator('[data-tile="'+key(3,2)+'"]').getAttribute('data-height'),'1');
 await p.locator('[data-unit="v"]').click();await p.locator('[data-action="shove"]').click();await p.locator('[data-tile="'+key(2,3)+'"]').hover();
 assert.equal(await p.locator('.secondary-preview').count(),2);await p.locator('[data-tile="'+key(2,3)+'"]').click();assert.match(await p.locator('#details').textContent(),/Aftershock/);
 await p.locator('#encounters').click();await p.getByRole('button',{name:'Build Lab · Compare squad loadouts'}).click();
 await p.locator('[data-lab-build="base"]').click();assert.equal(await p.locator('[data-tile="'+key(3,2)+'"]').getAttribute('data-height'),'2');assert.match(await p.locator('#objective-progress').textContent(),/No modifiers/);
 await p.setViewportSize({width:390,height:844});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await p.locator('#encounters').click();await p.getByRole('button',{name:'Build Lab · Compare squad loadouts'}).click();
 await p.getByRole('button',{name:'Choose another battlefield'}).click();await p.locator('[data-lab-map="lane"]').click();await p.locator('[data-lab-build="formation"]').click();
 assert.match(await p.locator('#encounter-name').textContent(),/Watchtower Approach/);
 await p.locator('[data-tile="'+key(5,3)+'"]').click();assert.match(await p.locator('#details').textContent(),/Skirmisher.*Withdraws/);
 await p.locator('[data-unit="v"]').click();await p.locator('[data-action="guard"]').click();await p.locator('[data-tile="'+key(1,3)+'"]').click();assert.equal(await p.locator('.flat-tile.guarded').count(),1);
 await p.locator('#encounters').click();await p.getByRole('button',{name:'Return to saved encounter'}).click();assert.deepEqual(await state(),saved);
 // Full expedition through UI, preserving the existing practice checkpoint.
 await p.setViewportSize({width:1280,height:800});
 await p.evaluate(()=>{Object.defineProperty(crypto,'getRandomValues',{value:a=>{a[0]=4;return a;},configurable:true});});
 await p.locator('#expedition').click();await p.locator('[data-expedition-start]').click();
 const expeditionState=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),EXPEDITION_KEY);
 assert.equal((await expeditionState()).seed,4);assert.ok(await p.locator('#restart').isDisabled());
 const run=runExpedition(4,'draft',true);assert.equal(run.status,'victory');
 let first=true;
 for(const step of run.trace){
  if(step.trace){
   for(const [id,a,t] of step.trace){
    if(id==='end'){
     await p.locator('#end').click();await p.waitForFunction(k=>{const r=JSON.parse(localStorage.getItem(k));return r.status!=='battle'||r.battle.phase==='player';},EXPEDITION_KEY);await p.waitForFunction(()=>!document.getElementById('expedition').disabled);continue;
    }
    await p.locator('[data-unit="'+id+'"]').click();await p.locator('[data-action="'+a+'"]').click();await p.locator('[data-tile="'+t+'"]').click();
    if(first){
     first=false;const before=await expeditionState();await p.reload();await p.locator('#expedition').click();await p.locator('[data-expedition-resume]').click();assert.deepEqual(await expeditionState(),before);
    }
   }
   assert.ok(validExpedition(await expeditionState()));
  }else{
   await p.locator('#expedition').click();await p.locator('[data-reward="'+step.reward+'"]').click();const rewarded=await expeditionState();assert.equal(rewarded.status,'route');
   assert.ok(validExpedition(rewarded));await p.reload();await p.locator('#expedition').click();await p.locator('[data-route="'+step.node+'"]').click();
   if(step.reward==='sight'){await p.locator('[data-unit="r"]').click();assert.match(await p.locator('[data-action="shoot"]').textContent(),/5 range/);}
  }
 }
 const won=await expeditionState();assert.equal(won.status,'victory');assert.equal(won.history.length,3);assert.deepEqual(won.rewards,['aftershock','ricochet']);assert.ok(validExpedition(won));
 await p.locator('#retry').click();await p.getByRole('button',{name:'Return to saved practice battle'}).click();assert.deepEqual(await state(),saved);assert.deepEqual(await expeditionState(),won);
 await p.locator('#encounters').click();await p.getByRole('button',{name:'Build Lab · Compare squad loadouts'}).click();
 await p.locator('[data-lab-map="lane"]').click();await p.locator('[data-lab-build="power"]').click();assert.match(await p.locator('#objective-progress').textContent(),/Keen Edge \+ Long Sight/);
 await p.locator('#encounters').click();await p.getByRole('button',{name:'Return to saved encounter'}).click();assert.deepEqual(await expeditionState(),won);assert.deepEqual(await state(),saved);

 assert.equal(await p.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),'untouched');assert.deepEqual(errors,[]);
 console.log('Browser: movement, undo, terrain, turn transition, resume, isolated behavior fixtures, Build Lab comparisons, courier victory, objective markers, complete expedition, reload recovery, mobile orientation and Scoop Loop storage isolation passed.');
 // Optional real WebGL checks when the runner has WebGL support.
 if(await p.locator('#view-mode').isEnabled()){
  await p.locator('#view-mode').click();await p.waitForTimeout(300);assert.equal(await p.locator('#view').isVisible(),true);
  await p.locator('#overview').click();await p.locator('#ar').click();await p.getByRole('button',{name:'Image tracking · Experimental'}).waitFor();await p.locator('#close').click();assert.deepEqual(errors,[]);
  console.log('3D renderer, overview and AR chooser smoke passed.');
 }else console.log('WebGL unavailable on runner; 3D and device AR not tested.');
}finally{await browser.close();}
