import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('/tmp/tectonic-visual-review',{recursive:true});
try{for(const [width,height] of [[1280,800],[390,844],[844,390]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8765/tactical-gym/');await page.locator('.tile').first().waitFor();assert.equal(await page.locator('.tile').count(),37);
 await page.getByRole('button',{name:'Move 1 AP',exact:true}).click();const target=page.locator('.tile[data-valid=true]').first();await target.click();assert.equal(await page.locator('#commit').isEnabled(),true);
 await page.locator('#cancel').click();assert.equal(await page.locator('#commit').isEnabled(),false);
 await page.getByRole('button',{name:'Move 1 AP',exact:true}).click();await page.locator('.tile[data-valid=true]').first().click();await page.locator('#commit').click();assert.equal(await page.locator('#undo').isEnabled(),true);
 await page.locator('#undo').click();assert.equal(await page.locator('#undo').isEnabled(),false);
 await page.locator('#threats').click();assert.match(await page.locator('#threat-summary').textContent(),/If you end now:/);await page.locator('#threats').click();await page.locator('#right').click();await page.locator('#end').click();await page.waitForFunction(()=>document.querySelector('#round').textContent.includes('Round 2'),{},{timeout:15000});
 await page.reload();await page.locator('.tile').first().waitFor();assert.match(await page.locator('#round').textContent(),/Round 2/);
 await page.screenshot({path:'/tmp/tectonic-visual-review/hex-'+width+'x'+height+'.png'});
 await page.locator('#view-mode').click();await page.waitForFunction(()=>!document.querySelector('#view').hidden||document.querySelector('#details').textContent.includes('3D unavailable'));
 if(await page.locator('#view').isVisible()){await page.screenshot({path:'/tmp/tectonic-visual-review/hex-3d-'+width+'x'+height+'.png'});await page.locator('#view-mode').click();assert.equal(await page.locator('#board').isVisible(),true);console.log('HEX 3D PASS',width,height);}else console.log('HEX 3D FALLBACK',width,height);
 assert.deepEqual(errors,[]);await page.close();console.log('HEX SMOKE PASS',width,height);
}}finally{await browser.close();}
