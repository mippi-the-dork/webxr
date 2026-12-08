// Optional browser check against a local static HTTP server.
// GAME_BASE=http://127.0.0.1:8774 node tools/campaign-pacing-browser-check.mjs
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fresh,orderFor,coneSpec} from '../ice-cream-park/sim.mjs';
import {checkpoint,loadProgress} from '../ice-cream-park/progression.mjs';
const require=createRequire(import.meta.url),{chromium}=require('playwright'),base=process.env.GAME_BASE||'http://127.0.0.1:8774';
const browser=await chromium.launch({headless:true,...(process.env.AR_BROWSER_EXECUTABLE?{executablePath:process.env.AR_BROWSER_EXECUTABLE}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
function save(wave,complete=false){
 const p=loadProgress(null),g=fresh(Math.floor(wave/5));g.wave=wave;g.credits+=wave%5;p.unlocked=wave;
 if(complete){const w=orderFor(g);g.phase='complete';g.correct=w.count-1;g.failed=1;g.results=Array.from({length:w.count},(_,id)=>{const s=coneSpec(w,id);return {id,ok:id!==0,stack:id?s.recipe:[],expected:s.recipe,input:s.stack,route:s.route,history:[]};});g.earnedMastery={perfect:false,efficient:true,compact:true,steady:true};}
 checkpoint(p,g);return p;
}
async function open(wave,mode,viewport,complete=false){
 const page=await browser.newPage({viewport}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(p=>{localStorage.setItem('ice-cream-park-v3',JSON.stringify(p));localStorage.setItem('ice-cream-park-controls-v1',JSON.stringify({standard:true,ar:true}));},save(wave,complete));
 await page.goto(base+'/ice-cream-park/?view='+mode);
 await page.locator('#order-results .order-marker').first().waitFor();
 return {page,errors};
}
async function welcome(page){
 if(await page.locator('#dialog').isVisible())await page.locator('#closeHelp').click();
 await page.locator('#welcome').click();await page.locator('#dialog').waitFor();
}
try{
 const {page,errors}=await open(1,'2d',{width:390,height:844},true);
 const result=page.locator('#order-results');
 assert.equal(await result.locator('.order-marker-group').count(),1);
 assert.equal(await result.locator('.order-marker.spare').count(),0);
 assert.deepEqual(await result.locator('.order-marker').evaluateAll(els=>els.map(el=>el.classList.contains('fail')?'fail':'pass')),['fail','pass','pass']);
 assert.match(await result.getAttribute('aria-label'),/2 accepted, 1 rejected, 2 of 3 required/);
 await welcome(page);assert.match(await page.locator('.lesson-quota').innerText(),/NEED 2 \/ 3/);
 assert.equal(await page.locator('.lesson-quota i.rejected').count(),1);
 assert.match(await page.locator('#dialog-body').innerText(),/any 2 accepted cones pass the order/);
 assert.deepEqual(errors,[]);await page.close();
 const slow=await open(3,'2d',{width:844,height:390});
 await welcome(slow.page);await slow.page.locator('.lesson-speed-track').first().waitFor();
 assert.deepEqual(await slow.page.locator('.lesson-speed-track').evaluateAll(els=>els.map(e=>e.querySelectorAll('i').length)),[3,3,3]);
 assert.deepEqual(slow.errors,[]);await slow.page.close();
 const patterns=await open(30,'3d',{width:1000,height:700});
 await patterns.page.locator('#order-difficulty [data-difficulty="3"]').waitFor();
 await welcome(patterns.page);assert.match(await patterns.page.locator('#dialog-body').innerText(),/need a different pattern to pass without changing stands during production/);
 assert.deepEqual(patterns.errors,[]);await patterns.page.close();
 console.log('Browser: portrait quota/results, landscape speed diagram, 3D pattern introduction and calibrated difficulty passed.');
}finally{await browser.close();}
