import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('/tmp/tectonic-visual-review',{recursive:true});
try{for(const [width,height] of [[1280,800],[390,844],[844,390]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8765/tactical-gym/');await page.locator('#title-screen').waitFor();await page.locator('#title-practice').click();await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled&&Number(document.querySelector('#view').dataset.renderTriangles)>0);assert.equal(await page.locator('#board').isVisible(),false);assert.equal(await page.locator('#view').isVisible(),true);console.log('HEX DEFAULT 3D PASS',width,height);await page.locator('#view-mode').click();await page.locator('.tile').first().waitFor();assert.equal(await page.locator('.tile').count(),37);
 assert.equal(await page.locator('.health-track').count(),3);assert.equal(await page.locator('.ap-pip').count(),6);assert.equal(await page.locator('.squad-portrait').count(),3);await page.locator('#game-menu').click();await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Sound effects: on',exact:true}).click();await page.getByRole('button',{name:'Music: off',exact:true}).click();await page.getByRole('button',{name:'Music: on',exact:true}).click();await page.locator('#close').click();await page.getByRole('button',{name:'Move 1 AP',exact:true}).click();const target=page.locator('.tile[data-valid=true]').first();await target.click();assert.equal(await page.locator('#commit').isEnabled(),true);
 await page.locator('#cancel').click();assert.equal(await page.locator('#commit').isEnabled(),false);
 await page.getByRole('button',{name:'Move 1 AP',exact:true}).click();await page.locator('.tile[data-valid=true]').first().click();await page.locator('#commit').click();assert.equal(await page.locator('#combat-feedback').isVisible(),true);assert.equal(await page.locator('#undo').isEnabled(),true);
 await page.locator('#undo').click();assert.equal(await page.locator('#undo').isEnabled(),false);
 await page.locator('#threats').click();assert.match(await page.locator('#threat-summary').textContent(),/If you end now:/);await page.locator('#threats').click();await page.locator('#right').click();await page.locator('#end').click();await page.waitForFunction(()=>document.querySelector('#round').textContent.includes('Round 2'),{},{timeout:15000});
 await page.reload();await page.locator('#title-practice').click();await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled&&Number(document.querySelector('#view').dataset.renderTriangles)>0);assert.equal(await page.locator('#board').isVisible(),false);assert.equal(await page.locator('#view').isVisible(),true);await page.locator('#view-mode').click();await page.locator('.tile').first().waitFor();assert.match(await page.locator('#round').textContent(),/Round 2/);
 await page.screenshot({path:'/tmp/tectonic-visual-review/hex-'+width+'x'+height+'.png'});
 await page.locator('#view-mode').click();
 await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled&&Number(document.querySelector('#view').dataset.renderTriangles)>0);
 assert.equal(await page.locator('#board').isVisible(),false,'SVG must disappear in 3D');
 assert.equal(await page.locator('#view').isVisible(),true,'Canvas must be visible in 3D');
 const frame=await page.locator('#view').evaluate(c=>({width:c.width,height:c.height,triangles:Number(c.dataset.renderTriangles),calls:Number(c.dataset.renderCalls)}));
 assert.ok(frame.width>0&&frame.height>0&&frame.triangles>0&&frame.calls>0);
 await page.screenshot({path:'/tmp/tectonic-visual-review/hex-3d-'+width+'x'+height+'.png'});
 await page.locator('#view-mode').click();assert.equal(await page.locator('#board').isVisible(),true);assert.equal(await page.locator('#view').isVisible(),false);
 await page.locator('#view-mode').click();await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled);assert.equal(await page.locator('#board').isVisible(),false);
 await page.locator('#view-mode').click();assert.equal(await page.locator('#board').isVisible(),true);console.log('HEX EXCLUSIVE 3D PASS',width,height,frame);
 assert.deepEqual(errors,[]);await page.close();console.log('HEX SMOKE PASS',width,height);
}
 const fallback=await browser.newPage({viewport:{width:390,height:844}});await fallback.route('**/hex-view.mjs*',route=>route.abort());await fallback.goto('http://localhost:8765/tactical-gym/');await fallback.locator('#title-practice').click();await fallback.waitForFunction(()=>document.querySelector('#stage').dataset.view==='2d'&&!document.querySelector('#view-mode').disabled&&document.querySelector('#details').textContent.includes('3D unavailable'));assert.equal(await fallback.locator('#board').isVisible(),true);assert.equal(await fallback.locator('#view').isVisible(),false);await fallback.getByRole('button',{name:'Move 1 AP',exact:true}).click();await fallback.locator('.tile[data-valid=true]').first().click();assert.equal(await fallback.locator('#commit').isEnabled(),true);console.log('HEX STARTUP FALLBACK PASS');await fallback.close();
}finally{await browser.close();}
