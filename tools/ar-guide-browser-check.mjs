import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';
const require=createRequire(import.meta.url),pw=require('playwright'),engine=process.env.AR_BROWSER||'chromium',base=process.env.AR_BASE||'http://127.0.0.1:8773';
const opts={headless:true,args:engine==='chromium'?['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-proxy-server','--no-zygote','--single-process']:[]};
if(process.env.AR_BROWSER_EXECUTABLE)opts.executablePath=process.env.AR_BROWSER_EXECUTABLE;
const browser=await pw[engine].launch(opts);
try{
 const p=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/ar-lab/validate.html');await p.selectOption('#mode','marker');
 await p.locator('input[name=check-placement][value=pass]').check();// Exercise the DOM value/input contract; physical keyboard and touch remain device tests.
 await p.locator('#widthMm').evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));},'197');await p.locator('#driftMm').evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));},'0');
 const fixture={schema:1,provider:'marker',durationMs:1000,frames:30,trackedFrames:25,capabilities:{camera:true},lastSample:{marker:{state:'marker'}},rawCamera:'must not include'};
 await p.locator('#report-file').setInputFiles({name:'lab.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
 await p.waitForFunction(()=>document.querySelector('#reports').children.length===1);
 await p.selectOption('#mode','native');await p.locator('input[name=check-permissions][value=skipped]').press('Space');await p.selectOption('#mode','marker');
 assert.ok(await p.locator('input[name=check-placement][value=pass]').isChecked());assert.equal(await p.locator('#widthMm').inputValue(),'197');
 const dl=p.waitForEvent('download');await p.locator('#download-validation').press('Enter');const result=JSON.parse(readFileSync(await (await dl).path(),'utf8'));
 const m=result.runs.find(r=>r.variant==='marker');assert.equal(m.measurements.widthMm,197);assert.equal(m.measurements.driftMm,0);assert.equal(m.diagnostics.length,1);assert.equal(m.diagnostics[0].rawCamera,undefined);assert.equal(m.observations.find(x=>x.id==='loss').outcome,'not tested');
 assert.equal(result.runs.length,2);assert.ok(result.capabilities);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
 console.log(engine+': guided validation mode switching, numeric input, report import, mobile width, data minimization and combined JSON export passed.');
}finally{await browser.close();}
