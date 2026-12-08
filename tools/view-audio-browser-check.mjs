// Optional real-browser integration check. Serve the repo with a local HTTP server.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {webkit,chromium}=createRequire(import.meta.url)('playwright');
const engine=process.env.GAME_BROWSER==='chromium'?chromium:webkit;
const browser=await engine.launch({headless:true,...(process.env.AR_BROWSER_EXECUTABLE?{executablePath:process.env.AR_BROWSER_EXECUTABLE}:{}),...(engine===chromium?{args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']}: {})});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  const Audio=window.AudioContext||window.webkitAudioContext;
  const probe=window.audioProbe={contexts:[],notes:0,token:Math.random(),masters:[]};
  const oscillator=Audio.prototype.createOscillator,gain=Audio.prototype.createGain;
  Audio.prototype.createOscillator=function(){const o=oscillator.call(this),start=o.start;o.start=function(...a){probe.notes++;return start.apply(this,a);};return o;};
  Audio.prototype.createGain=function(){const g=gain.call(this);if(probe.masters.length<3)probe.masters.push(g);return g;};
  window.AudioContext=new Proxy(Audio,{construct(target,args){const c=new target(...args);probe.contexts.push(c);return c;}});
 });
 const read=()=>page.evaluate(()=>({token:audioProbe.token,states:audioProbe.contexts.map(c=>c.state),notes:audioProbe.notes,gains:audioProbe.masters.map(g=>g.gain.value),flags:['audio','metronome','music'].map(id=>document.getElementById(id).getAttribute('aria-pressed')),render:!!window.iceCreamArtStats().render,credits:document.getElementById('credits').textContent}));
 await page.goto((process.env.GAME_BASE||'http://127.0.0.1:8774')+'/ice-cream-park/?view=2d');
 await page.waitForSelector('#recipe .order-entry-beat');
 for(let i=0;i<5&&await page.locator('#closeHelp').isVisible();i++)await page.locator('#closeHelp').click();
 await page.locator('#music').click();
 await page.waitForFunction(()=>audioProbe.notes>0);
 const swap=async(mode,expectNotes)=>{
  const before=await read();await page.locator('#view-mode').click();await page.waitForURL('**/?view='+mode);
  await page.waitForTimeout(1300);const after=await read();
  assert.equal(after.token,before.token,'document was reloaded');assert.deepEqual(after.states,['running']);
  assert.deepEqual(after.flags,before.flags);assert.equal(after.credits,before.credits);assert.equal(after.render,mode==='3d');
  after.gains.forEach((g,i)=>assert.ok(Math.abs(g-before.gains[i])<.002,'audio gain changed'));
  if(expectNotes)assert.ok(after.notes>before.notes,'audio did not continue without another gesture');
  else assert.equal(after.notes,before.notes,'muted audio unexpectedly scheduled');
 };
 await swap('3d',true);await swap('2d',true); // metronome only
 await page.locator('#audio').click();await page.locator('#music').click();await page.locator('#metronome').click();
 await page.waitForTimeout(700);await swap('3d',true);await swap('2d',true); // music only
 await page.locator('#music').click();await page.waitForTimeout(700);await swap('3d',false);await swap('2d',false); // all muted
 await page.locator('#audio').click();await page.locator('#metronome').click();await page.locator('#music').click();
 await page.waitForTimeout(700);await swap('3d',true);await swap('2d',true); // all enabled
 await page.locator('#palette [data-type="mango"]').click();
 await page.locator('#view').press('Enter');
 const placed=await read();assert.notEqual(placed.credits,'$6','stand placement failed after canvas swap');
 await swap('3d',true);await swap('2d',true);
 await page.locator('#start').click();await page.locator('#stop').waitFor();assert.ok(await page.locator('#view-mode').isDisabled());await page.locator('#stop').click();
 assert.deepEqual(errors,[]);console.log('Live 2D/3D swaps: same running AudioContext, all three mute states and gains, audio events, layout, keyboard placement and simulation lockout passed.');
}finally{await browser.close();}
