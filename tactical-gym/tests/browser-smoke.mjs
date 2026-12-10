// Run with Playwright installed at repository root and a local static server.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('/tmp/tectonic-visual-review',{recursive:true});
import fixture from './expedition-replay-catalog14.mjs';
import {newExpedition,checkpoint,validExpedition,EXPEDITION_KEY,rewardOptions,CURRENT_CATALOG} from '../expedition.mjs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const page=await browser.newPage({viewport,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/tactical-gym/?view=2d');
  await page.locator('#title-screen[open]').waitFor();
  assert.equal(await page.locator('#game-title').textContent(),'Tectonic Tactics');
  await page.locator('#title-practice').click();
  await page.locator('#flat-board button').first().waitFor();
  await page.locator('#expedition').click();
  const start=page.locator('[data-expedition-start]');
  assert.ok(await start.isVisible());
  assert.ok(await page.evaluate(()=>Boolean(document.querySelector('[data-expedition-start]').compareDocumentPosition(document.querySelector('.expedition-tools'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  const help=page.locator('details.expedition-help');
  assert.equal(await help.getAttribute('open'),null);
  await help.locator('summary').click();
  await page.getByText('Recovery: surviving heroes regain up to 3 HP',{exact:false}).waitFor();
  await help.locator('summary').click();
  await page.getByRole('button',{name:'Playtest recorder',exact:true}).click();
  await page.getByRole('button',{name:'Start recording',exact:true}).click();
  await page.getByRole('button',{name:'Stop recording',exact:true}).waitFor();
  await page.getByRole('button',{name:'Session summary',exact:true}).click();
  await page.getByText('Observed behavior only.',{exact:false}).waitFor();
  await page.getByRole('button',{name:'Back to recorder',exact:true}).click();
  const download=page.waitForEvent('download');
  await page.getByRole('button',{name:'Export JSON',exact:true}).click();
  const file=await download;assert.equal(file.suggestedFilename(),'tactical-playtest.json');
  const stream=await file.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);
  const report=JSON.parse(Buffer.concat(chunks).toString());assert.ok(report.active);assert.ok(report.events.some(e=>e.type==='session-start'));
  await page.getByRole('button',{name:'Stop recording',exact:true}).click();
  await page.getByRole('button',{name:'Clear recording',exact:true}).click();
  await page.getByRole('button',{name:'Clear and stop',exact:true}).click();
  await page.getByText('Stopped · 0/2500 observations · 0 dropped',{exact:true}).waitFor();
  await page.getByRole('button',{name:'Back to expedition',exact:true}).click();
  await page.getByRole('button',{name:'Tactical accomplishments',exact:true}).click();
  await page.getByText('No tactical accomplishments recorded yet.',{exact:true}).waitFor();
  await page.locator('#close').click();
  await page.locator('#end').click();
  // Wait for enemy animation to complete, not just the first action.
  await page.waitForFunction(()=>!document.querySelector('#end').disabled||!document.querySelector('#result').hidden,{},{timeout:20000});
  assert.deepEqual(errors,[]);
  await page.close();console.log('SMOKE PASS '+viewport.width+'x'+viewport.height);
 }
 // Seed only the initial legitimate checkpoint. All actions and transitions use UI controls.
 for(const touch of [false,true]){
  const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:800},hasTouch:touch,acceptDownloads:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const initial=checkpoint(newExpedition(fixture.seed,fixture.catalog,fixture.job));
  await page.addInitScript(({key,value})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(value));},{key:EXPEDITION_KEY,value:initial});
  await page.goto('http://127.0.0.1:8765/tactical-gym/?view=2d');
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),EXPEDITION_KEY);
  await page.locator('#title-screen[open]').waitFor();
  assert.equal(await page.locator('#game-title').textContent(),'Tectonic Tactics');
  await page.locator('#title-practice').click();
  await page.locator('#flat-board button').first().waitFor();
  await page.locator('#expedition').click();
  await page.getByRole('button',{name:'Playtest recorder',exact:true}).click();
  await page.getByRole('button',{name:'Start recording',exact:true}).click();
  await page.getByRole('button',{name:'Back to expedition',exact:true}).click();
  assert.ok(await page.locator('.run-summary').textContent().then(t=>t.includes('Act 1')&&t.includes('Battle 1 of 12')));
  assert.equal(await page.locator('details').filter({has:page.getByText('Inspect squad build',{exact:true})}).getAttribute('open'),null);
  assert.ok(await page.evaluate(()=>Boolean(document.querySelector('[data-expedition-resume]').compareDocumentPosition(document.querySelector('.expedition-tools'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  await page.locator('[data-expedition-resume]').click();
  for(let index=0;index<2;index++){
   const battle=fixture.battles[index];
   assert.equal((await saved()).node,battle.node);
   for(const [hero,action,target] of battle.trace){
    if(hero==='end'){
     await page.locator('#end').click();
     await page.waitForFunction(()=>!document.querySelector('#end').disabled||!document.querySelector('#result').hidden,{},{timeout:20000});
     continue;
    }
    await page.locator('[data-unit="'+hero+'"]').click();
    await page.locator('[data-action="'+action+'"]').click();
    const tile=page.locator('#flat-board [data-tile="'+target+'"]');
    if(touch){
     const before=await saved();
     await tile.tap();
     await page.locator('#commit-action').waitFor({state:'visible'});
     assert.deepEqual(await saved(),before,'Preview must not persist a committed action');
     if(index===0&&hero==='r'&&before.battle.stats.actions===0){
      await page.locator('#cancel').click();
      await page.locator('#commit-action').waitFor({state:'hidden'});
      assert.deepEqual(await saved(),before,'Cancellation must leave the checkpoint unchanged');
      await page.locator('[data-action="'+action+'"]').click();
      await tile.tap();
     }
     await page.locator('#commit-action').click();
    }else await tile.click();
   }
   await page.locator('#result').waitFor({state:'visible'});
   const victory=await saved();
   assert.equal(victory.status,'reward');assert.ok(validExpedition(victory));
   assert.equal(victory.history.at(-1).round,battle.round);
   assert.equal(Object.values(victory.hp).reduce((a,b)=>a+b,0),battle.hp);
   assert.deepEqual(rewardOptions(victory),battle.offers);
   await page.locator('#retry').click();
   assert.equal(await page.locator('.exp-step').count(),12);
   assert.equal(await page.locator('.exp-hero').count(),6); // battle result and expedition roster
   assert.ok(await page.locator('[data-reward] .choice-emblem svg').count()>0);
   await page.screenshot({path:'/tmp/tectonic-visual-review/rewards-'+(touch?'touch':'mouse')+'-'+index+'.png'});
   await page.locator('[data-reward="'+battle.choice+'"]').click();
   const rewarded=await saved();assert.equal(rewarded.status,'route');assert.ok(validExpedition(rewarded));
   assert.equal(rewarded.rewards.at(-1),battle.choice);
   assert.ok(await page.locator('.reward-acquired').isVisible());
   assert.equal(await page.locator('.run-node.available').count(),await page.locator('[data-route]').count());
   await page.screenshot({path:'/tmp/tectonic-visual-review/route-'+(touch?'touch':'mouse')+'-'+index+'.png'});
   await page.locator('[data-route="'+fixture.battles[index+1].node+'"]').click();
   const next=await saved();assert.equal(next.stage,index+1);assert.equal(next.node,fixture.battles[index+1].node);assert.ok(validExpedition(next));
  }
  await page.locator('#expedition').click();
  await page.getByRole('button',{name:'Playtest recorder',exact:true}).click();
  await page.getByRole('button',{name:'Stop recording',exact:true}).click();
  const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export JSON',exact:true}).click();
  const file=await download,stream=await file.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);
  const report=JSON.parse(Buffer.concat(chunks).toString());
  assert.equal(report.dropped,0);assert.equal(report.events.filter(e=>e.type==='outcome').length,2);
  assert.deepEqual(report.events.filter(e=>e.type==='reward').map(e=>e.data.choice),['closeaim','aegis']);
  assert.deepEqual(report.events.filter(e=>e.type==='route').map(e=>e.data.choice),['escort','spillway']);
  assert.equal(report.events.filter(e=>e.type==='action').length,fixture.battles.slice(0,2).flatMap(b=>b.trace).filter(a=>a[0]!=='end').length);
  await page.reload();await page.locator('#title-screen[open]').waitFor();
  assert.equal(await page.locator('#game-title').textContent(),'Tectonic Tactics');
  await page.locator('#title-practice').click();
  await page.locator('#flat-board button').first().waitFor();
  await page.locator('#expedition').click();await page.locator('[data-expedition-resume]').click();
  const resumed=await saved();assert.equal(resumed.stage,2);assert.equal(resumed.node,'spillway');assert.ok(validExpedition(resumed));
  assert.deepEqual(errors,[]);await page.close();console.log('EXPEDITION PASS '+(touch?'touch':'mouse'));
 }
 // Verify title navigation and capture actual 2D/3D presentation at representative aspect ratios.
 for(const viewport of [{width:1280,height:800},{width:390,height:844},{width:844,height:390}]){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/tactical-gym/');await page.locator('#title-screen[open]').waitFor();
  const tag=viewport.width+'x'+viewport.height;await page.screenshot({path:'/tmp/tectonic-visual-review/title-'+tag+'.png'});
  await page.locator('#title-expedition').click();await page.locator('#title-screen').waitFor({state:'hidden'});assert.ok(await page.locator('#encounter-intro').isVisible());
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),EXPEDITION_KEY);assert.ok(validExpedition(await saved()));
  await page.locator('#game-menu').click();await page.getByRole('button',{name:'Title screen',exact:true}).click();await page.getByRole('button',{name:'Continue expedition',exact:true}).click();assert.equal((await saved()).stage,0);
  await page.screenshot({path:'/tmp/tectonic-visual-review/battle-'+tag+'.png'});
  if(await page.locator('#view-mode').isEnabled()&&await page.locator('#view-mode').textContent()==='2D')await page.locator('#view-mode').click();
  assert.equal(await page.locator('#squad [data-unit]').count(),3);assert.ok(await page.locator('#actions [data-action]').count()>0);await page.locator('#flat-board').waitFor({state:'visible'});await page.locator('#flat-board [data-tile]').first().waitFor();await page.screenshot({path:'/tmp/tectonic-visual-review/flat-'+tag+'.png'});
  assert.deepEqual(errors,[]);await page.close();console.log('TITLE FLOW PASS '+tag);
 }
 // Missing optional presentation nodes must not prevent a cold start or reset.
 {
  const page=await browser.newPage({viewport:{width:1280,height:800}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/tactical-gym/?view=2d',async route=>{const response=await route.fetch();let body=await response.text();for(const id of ['encounter-intro','result-emblem','result-stats','result-survivors'])body=body.replace(new RegExp('<div id="'+id+'"[^>]*></div>'),'');await route.fulfill({response,body});});
  await page.goto('http://127.0.0.1:8765/tactical-gym/?view=2d');await page.locator('#title-screen[open]').waitFor();await page.locator('#title-practice').click();
  assert.equal(await page.locator('#squad [data-unit]').count(),3);assert.ok(await page.locator('#actions [data-action]').count()>0);await page.locator('#flat-board [data-tile]').first().waitFor();
  await page.locator('#title-screen').waitFor({state:'hidden'});await page.locator('#expedition').click();await page.locator('[data-expedition-start]').click();assert.equal(await page.locator('#squad [data-unit]').count(),3);assert.ok(await page.locator('#actions [data-action]').count()>0);assert.deepEqual(errors,[]);await page.close();console.log('OPTIONAL PRESENTATION COLD LOAD PASS');
 }
 // Verify fresh creation separately from deterministic checkpoint replay.
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/tactical-gym/?view=2d');
  await page.locator('#title-screen[open]').waitFor();
  assert.equal(await page.locator('#game-title').textContent(),'Tectonic Tactics');
  await page.locator('#title-practice').click();
  await page.locator('#flat-board button').first().waitFor();
  await page.locator('#expedition').click();
  await page.locator('[data-expedition-start]').click();
  const initial=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),EXPEDITION_KEY);
  assert.ok(validExpedition(initial));assert.equal(initial.catalog,CURRENT_CATALOG);assert.equal(initial.stage,0);assert.equal(initial.node,'ridge');assert.equal(initial.status,'battle');
  assert.deepEqual(errors,[]);await page.close();console.log('FRESH EXPEDITION PASS '+viewport.width+'x'+viewport.height);
 }
}finally{await browser.close();}
