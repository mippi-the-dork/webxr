// Optional real-browser integration check. Serve the repo with a local HTTP server.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fresh,WAVES} from '../ice-cream-park/sim.mjs';
import {checkpoint,loadProgress} from '../ice-cream-park/progression.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const base=process.env.GAME_BASE||'http://127.0.0.1:8774';
const browser=await chromium.launch({headless:true,...(process.env.AR_BROWSER_EXECUTABLE?{executablePath:process.env.AR_BROWSER_EXECUTABLE}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
 const save=loadProgress(null);checkpoint(save,fresh());
 const page=await browser.newPage({viewport:{width:900,height:650},acceptDownloads:true}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(save=>{
  if(!localStorage.getItem('ice-cream-park-v3'))localStorage.setItem('ice-cream-park-v3',JSON.stringify(save));
  localStorage.setItem('ice-cream-park-controls-v1',JSON.stringify({standard:true,ar:true}));
 },save);
 await page.goto(base+'/ice-cream-park/?view=2d');await page.locator('#start').waitFor();
 const original=await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3'));
 const open=async()=>{const help=page.locator('#help');await help.scrollIntoViewIfNeeded();const box=await help.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(10200);await page.mouse.up();await page.locator('#debug-rate').waitFor();};
 const action=name=>page.locator('[data-debug="'+name+'"]');
 await open();await action('validate').click();await page.waitForFunction(()=>document.getElementById('debug-validation').textContent.includes('80/80 passed'));await action('perf').click();await page.locator('#debug-perf').waitFor();
 await page.locator('#debug-rate').selectOption('16');await action('rate').click();assert.equal(await page.locator('#speed-value').textContent(),'16×');assert.equal(await page.locator('#debug-progress-flag').textContent(),'ISOLATED PLAYTEST');
 const [download]=await Promise.all([page.waitForEvent('download'),action('diagnostics').click()]);assert.equal(download.suggestedFilename(),'scoop-loop-diagnostics.json');
 await action('replay').click();await page.waitForFunction(()=>['complete','won'].includes(document.body.dataset.phase),{}, {timeout:20000});
 assert.equal(await page.locator('#good').textContent(),String(WAVES[0].count));assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),original);
 await page.locator('#order-toast').waitFor({state:'hidden',timeout:10000});await page.locator('#view-mode').click();await page.waitForURL('**/ice-cream-park/?view=3d');
 await page.locator('#debug-perf').waitFor();assert.equal(await page.locator('#speed-value').textContent(),'16×');assert.equal(await page.locator('#debug-progress-flag').textContent(),'ISOLATED PLAYTEST');
 await open();await action('restore-progress').click();assert.equal(await page.locator('#speed-value').textContent(),'1×');await page.locator('#closeHelp').click();assert.equal(await page.evaluate(()=>localStorage.getItem('ice-cream-park-v3')),original);
 assert.deepEqual(errors,[]);console.log('Actual 2D/3D browser: debug menu, 80-order validation, overlay, export, 16× replay, handoff and saved-progress restore passed.');
}finally{await browser.close();}
