// Run with Playwright installed at repository root and a local static server.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const viewport of [{width:1280,height:800},{width:390,height:844}]){
  const page=await browser.newPage({viewport,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:8765/tactical-gym/?view=2d');
  await page.locator('#flat-board button').first().waitFor();
  await page.locator('#expedition').click();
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
}finally{await browser.close();}
