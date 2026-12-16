import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
await mkdir('/tmp/tectonic-visual-review',{recursive:true});
// Category panels remain open after an action. Respect the actual UI state
// and retry through the short presentation lock rather than bypassing it.
async function openCategory(page,group){
 const root=page.locator('#actions'),category=page.locator('[data-category="'+group+'"]'),back=page.getByRole('button',{name:'Back to action categories'});
 for(let i=0;i<20;i++){
  const current=await root.getAttribute('data-category');
  if(current===group)return;
  if(current&&await back.isVisible())await back.click({timeout:5000});
  else if(await category.isVisible())await category.click({timeout:5000});
  else if(await root.locator('.ability-category[data-group="'+group+'"] [data-action]').count())return;
  await page.waitForTimeout(100);
 }
 throw new Error('Could not open action category '+group);
}
async function openMovement(page){await openCategory(page,'movement');}

try{for(const [width,height] of [[1280,800],[390,844],[844,390]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://localhost:8765/tactical-gym/');await page.locator('#title-screen .title-logo-image').waitFor({state:'visible'});await page.waitForFunction(()=>document.querySelector('.title-logo-image').naturalWidth>0);assert.equal(await page.locator('#title-screen h1').count(),0);assert.equal(await page.locator('.title-logo-image').getAttribute('alt'),'Tectonic Tactics');assert.equal(await page.locator('#title-screen .title-foot').count(),0);assert.ok(await page.locator('#title-screen').evaluate(n=>getComputedStyle(n,'::backdrop').backgroundImage.includes('title-honeycomb.svg')));assert.equal(await page.locator('#title-screen').evaluate(n=>getComputedStyle(n,'::backdrop').animationName),'title-gap-flow');assert.ok(await page.locator('#title-screen').evaluate(n=>getComputedStyle(n,'::backdrop').backgroundImage.startsWith('radial-gradient')));assert.equal(await page.locator('#title-screen').evaluate(n=>getComputedStyle(n,'::backdrop').animationDuration),'96s');await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('#title-screen').evaluate(n=>getComputedStyle(n,'::backdrop').animationName),'none');await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#title-screen').waitFor();assert.equal(await page.locator('#title-continue').isVisible(),false);assert.equal(await page.locator('#title-screen').evaluate(el=>el.scrollWidth<=el.clientWidth+2),true);await page.screenshot({path:'/tmp/tectonic-visual-review/title-'+width+'x'+height+'.png'});await page.locator('#title-practice').click();assert.equal(await page.locator('#encounter-intro').count(),1);assert.equal(await page.locator('#combat-feedback').isVisible(),false);await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled&&Number(document.querySelector('#view').dataset.renderTriangles)>0);assert.equal(await page.locator('#board').isVisible(),false);assert.equal(await page.locator('#view').isVisible(),true);assert.equal(await page.locator('.hex-world-unit').count(),5);assert.equal(await page.locator('.hex-world-unit[data-health=healthy]').count(),5);const weapons=JSON.parse(await page.locator('#view').getAttribute('data-weapon-groups'));assert.ok(weapons.v.includes('blade')&&weapons.v.includes('shield'));assert.ok(weapons.r.includes('bow'));assert.ok(weapons.g.includes('staff'));await page.screenshot({path:'/tmp/tectonic-visual-review/miniatures-'+width+'x'+height+'.png'});assert.equal(await page.locator('.hex-world-unit[data-team=enemy]').count(),2);assert.ok(Number(await page.locator('#view').getAttribute('data-visible-unit-labels'))>0);const labelOverlap=await page.locator('.hex-world-unit:not([hidden])').evaluateAll(nodes=>{const r=nodes.map(n=>n.getBoundingClientRect());return r.some((a,i)=>r.slice(i+1).some(b=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1));});assert.equal(labelOverlap,false);assert.ok(await page.locator('.hex-world-elevation').count()>0);console.log('HEX DEFAULT 3D PASS',width,height);await page.locator('#view-mode').click();await page.locator('.tile').first().waitFor();assert.equal(await page.locator('.tile').count(),37);assert.equal(await page.locator('.tile[tabindex="0"]').count(),1);const keyTile=page.locator('.tile[tabindex="0"]');await keyTile.focus();const keyBefore=await keyTile.getAttribute('data-tile');await page.keyboard.press('ArrowRight');assert.equal(await page.locator('.tile[tabindex="0"]').count(),1);assert.ok(await page.locator('.tile[tabindex="0"]').evaluate(n=>document.activeElement===n));await page.keyboard.press('ArrowLeft');await page.locator('#recenter').focus();assert.equal(await page.locator('.flat-portrait').count(),5);
 const flat=page.locator('#board'),initialBox=await flat.getAttribute('viewBox');const wheelPoint=await flat.evaluate(el=>{const r=el.getBoundingClientRect();for(const fy of [.35,.4,.3,.45,.25,.5,.2])for(const fx of [.5,.4,.6,.3,.7]){const x=r.left+r.width*fx,y=r.top+r.height*fy;if(el.contains(document.elementFromPoint(x,y)))return {x,y};}return null;});assert.ok(wheelPoint,'Unobstructed battlefield wheel area');await page.mouse.move(wheelPoint.x,wheelPoint.y);await page.mouse.wheel(0,-200);await page.waitForFunction(b=>document.querySelector('#board').getAttribute('viewBox')!==b,initialBox,{timeout:5000});await page.locator('#recenter').click();assert.equal(await flat.getAttribute('viewBox'),initialBox);const pan=await flat.evaluate(el=>{const r=el.getBoundingClientRect();for(const fy of [.35,.4,.3,.45,.25,.5])for(const fx of [.5,.4,.6,.3,.7]){const x=r.left+r.width*fx,y=r.top+r.height*fy;if(el.contains(document.elementFromPoint(x,y))&&el.contains(document.elementFromPoint(x+30,y+15)))return {x,y};}return null;});assert.ok(pan,'Unobstructed battlefield drag area');await page.mouse.move(pan.x,pan.y);await page.mouse.down();await page.mouse.move(pan.x+30,pan.y+15,{steps:5});await page.mouse.up();assert.notEqual(await flat.getAttribute('viewBox'),initialBox);await page.locator('#recenter').click();assert.equal(await flat.getAttribute('viewBox'),initialBox);
 await page.locator('#enemy-forecast').click();assert.equal(await page.locator('#enemy-forecast').getAttribute('aria-pressed'),'true');await page.locator('#forecast-summary').waitFor();await page.locator('#enemy-intel').click();assert.equal(await page.locator('.enemy-intel-card').count(),2);await page.screenshot({path:'/tmp/tectonic-visual-review/enemy-intel-'+width+'x'+height+'.png'});await page.locator('#close').click();await page.locator('#enemy-forecast').click();assert.equal(await page.locator('#forecast-summary').isVisible(),false);assert.equal(await page.locator('#squad .health-track').count(),3);assert.equal(await page.locator('#enemy-squad .health-track').count(),2);const uniform=await page.evaluate(()=>{const cards=[...document.querySelectorAll('#squad button,#enemy-squad button')];const controls=[...document.querySelectorAll('.stage-controls>button:not([hidden])')].filter(n=>n.getClientRects().length).map(n=>n.getBoundingClientRect());const headings=[...document.querySelectorAll('.roster-heading')];return {rosterAP:cards.every(n=>{const a=n.querySelector('.ap'),h=n.querySelector('.health-track');return a&&a.getBoundingClientRect().top>=h.getBoundingClientRect().bottom-1;}),squares:controls.every(r=>Math.abs(r.width-r.height)<1&&Math.abs(r.width-controls[0].width)<1),headers:headings.every(n=>getComputedStyle(n).justifyContent==='space-between'&&n.children[1].getBoundingClientRect().left>n.children[0].getBoundingClientRect().right),gaps:Math.abs(...[headings[0].nextElementSibling.getBoundingClientRect().top-headings[0].getBoundingClientRect().bottom-(headings[1].nextElementSibling.getBoundingClientRect().top-headings[1].getBoundingClientRect().bottom)])<1};});assert.deepEqual(uniform,{rosterAP:true,squares:true,headers:true,gaps:true});const widths=await page.locator('#squad,#enemy-squad').evaluateAll(ns=>ns.map(n=>n.getBoundingClientRect().width));assert.ok(Math.abs(widths[0]-widths[1])<=2,'Mirrored roster widths '+widths);assert.equal(await page.locator('.hex-world-labels').isVisible(),false);const bars=await page.locator('#squad .health-track').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().width));assert.ok(Math.max(...bars)-Math.min(...bars)<=1,'Equal health track widths: '+bars);assert.equal(await page.locator('#squad .ap-pip').count(),9);assert.match(await page.locator('#squad-ready').textContent(),/^3 ALIVE$/);assert.match(await page.locator('#enemy-ready').textContent(),/^2 ALIVE$/);assert.equal(await page.locator('#actions #end').count(),0);assert.equal(await page.locator('.turn-control #end').isVisible(),true);await openCategory(page,'rotate');const apBefore=await page.locator('.selected-economy').getAttribute('aria-label');for(const a of ['rotate-left','rotate-right']){assert.match(await page.locator('[data-action='+a+']').textContent(),/0 AP/);await page.locator('[data-action='+a+']').click();assert.equal(await page.locator('.selected-economy').getAttribute('aria-label'),apBefore);}await page.getByRole('button',{name:'Back to action categories'}).click();assert.equal(await page.locator('.selected-economy .selected-pip').count(),3);assert.equal(await page.locator('.selected-ap').count(),0);const dims=await page.locator('#actions button').evaluateAll(ns=>ns.map(n=>{const r=n.getBoundingClientRect();return [r.width,r.height];}));assert.ok(dims.every(d=>Math.abs(d[0]-dims[0][0])<1&&Math.abs(d[1]-dims[0][1])<1),'Uniform action tile dimensions');assert.deepEqual(await page.locator('#actions .ability-category').evaluateAll(ns=>ns.map(n=>n.dataset.group)),['movement','rotate','attack','terrain','support']);assert.ok(await page.locator('#actions [data-empty=true]').count()>0);assert.ok(await page.locator('#actions [data-empty=true]').evaluateAll(ns=>ns.every(n=>n.disabled&&n.textContent.includes('0 abilities'))));assert.match(await page.locator('#selected-info .selected-hp-value').textContent(),/\d+ \/ \d+ HP/);const header=await page.locator('#selected-info').evaluate(n=>{const rect=x=>x.getBoundingClientRect(),identity=n.querySelector('.selected-identity'),name=rect(identity.querySelector('strong')),hp=rect(identity.querySelector('.selected-hp-value')),track=rect(identity.querySelector('.selected-health-track')),ap=n.querySelector('.selected-economy'),stars=[...ap.children].map(rect),outer=rect(n),ir=rect(identity);return {horizontal:stars.every(r=>Math.abs(r.top-stars[0].top)<1),noWrap:getComputedStyle(ap).flexWrap==='nowrap',healthWidth:track.width>=ir.width-2,healthBelow:track.top>=Math.max(name.bottom,hp.bottom)-1,identitySeparated:name.right<=hp.left+1||name.bottom<=hp.top+1,contained:stars.every(r=>r.right<=outer.right+1&&r.left>=outer.left-1),usable:track.width>=45};});assert.deepEqual(header,{horizontal:true,noWrap:true,healthWidth:true,healthBelow:true,identitySeparated:true,contained:true,usable:true},'Selected hero header at '+width+'x'+height);await openMovement(page);assert.equal(await page.locator('[data-action=move]').evaluate(n=>getComputedStyle(n).borderTopColor),'rgb(110, 197, 255)');await page.locator('[data-action=move]').hover();assert.match(await page.locator('#ability-detail').textContent(),/Move\s*1 AP/);assert.ok(await page.locator('.ability-stat').count()>0);assert.equal(await page.locator('#turn-summary').textContent(),'');assert.equal(await page.locator('.turn-control').isVisible(),true);assert.equal(await page.locator('.roster-heading').count(),2);await page.screenshot({path:'/tmp/tectonic-visual-review/hud-'+width+'x'+height+'.png'});assert.equal(await page.locator('#squad .squad-portrait').count(),3);await page.locator('#game-menu').click();await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('checkbox',{name:'Sound effects',exact:true}).uncheck();await page.getByRole('checkbox',{name:'Music',exact:true}).check();await page.getByRole('slider',{name:'Music volume',exact:true}).fill('45');assert.equal(await page.evaluate(()=>localStorage.getItem('webxr-tactical-music-volume-v1')),'0.45');await page.getByRole('checkbox',{name:'Music',exact:true}).uncheck();await page.locator('#close').click();await openMovement(page);await page.getByRole('button',{name:'Move 1 AP',exact:true}).click();assert.equal(await page.locator('#end .turn-label').textContent(),'Cancel');assert.equal(await page.locator('#turn-summary').textContent(),'Choose a highlighted hex');await page.locator('#end').click();assert.equal(await page.locator('#end .turn-label').textContent(),'End turn');await openMovement(page);await page.getByRole('button',{name:'Move 1 AP',exact:true}).click();const moveTile=page.locator('.tile[data-valid=true]').first();await moveTile.hover();await page.locator('g.hex-ghost').first().waitFor();assert.ok(await page.locator('.hex-tactical-line').count()>0);assert.ok(await page.locator('.hex-tactical-ring').count()>0);const old=await page.locator('.tile:has(.unit-token[data-unit=v])').getAttribute('data-tile');await moveTile.click();assert.notEqual(await page.locator('.tile:has(.unit-token[data-unit=v])').getAttribute('data-tile'),old);await page.locator('#combat-feedback').waitFor({state:'visible',timeout:3000});assert.equal(await page.locator('#commit,#undo,#threats,#log-toggle,#details').count(),0);
 await openCategory(page,'rotate');await page.locator('[data-action=rotate-right]').click();await page.locator('#restart').click();assert.match(await page.locator('#round').textContent(),/Round 1/);assert.equal(await page.locator('.tile:has(.unit-token[data-unit=v])').getAttribute('data-tile'),old);await page.locator('#end').click();await page.waitForFunction(()=>document.querySelector('#round').textContent.includes('Round 2'),{},{timeout:15000});
 await page.reload();await page.locator('#title-practice').click();await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled&&Number(document.querySelector('#view').dataset.renderTriangles)>0);assert.equal(await page.locator('#board').isVisible(),false);assert.equal(await page.locator('#view').isVisible(),true);await page.locator('#view-mode').click();await page.locator('.tile').first().waitFor();assert.match(await page.locator('#round').textContent(),/Round 2/);
 await page.screenshot({path:'/tmp/tectonic-visual-review/hex-'+width+'x'+height+'.png'});
 await page.locator('#view-mode').click();
 await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled&&Number(document.querySelector('#view').dataset.renderTriangles)>0);
 assert.equal(await page.locator('#board').isVisible(),false,'SVG must disappear in 3D');
 assert.equal(await page.locator('#view').isVisible(),true,'Canvas must be visible in 3D');
 const frame=await page.locator('#view').evaluate(c=>({width:c.width,height:c.height,triangles:Number(c.dataset.renderTriangles),calls:Number(c.dataset.renderCalls)}));
 assert.ok(frame.width>0&&frame.height>0&&frame.triangles>0&&frame.calls>0);assert.equal(await page.locator('#view').getAttribute('data-shadow-mode'),'contact-texture');
 await page.screenshot({path:'/tmp/tectonic-visual-review/hex-3d-'+width+'x'+height+'.png'});
 await page.locator('#view-mode').click();assert.equal(await page.locator('#board').isVisible(),true);assert.equal(await page.locator('#view').isVisible(),false);
 await page.locator('#view-mode').click();await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&!document.querySelector('#view-mode').disabled);assert.equal(await page.locator('#board').isVisible(),false);
 await page.locator('#view-mode').click();assert.equal(await page.locator('#board').isVisible(),true);console.log('HEX EXCLUSIVE 3D PASS',width,height,frame);
 assert.deepEqual(errors,[]);await page.close();console.log('HEX SMOKE PASS',width,height);
}
 const live=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'no-preference'});const errors3d=[];live.on('pageerror',e=>errors3d.push(e.message));await live.goto('http://localhost:8765/tactical-gym/');await live.locator('#title-practice').click();await live.waitForFunction(()=>document.querySelector('#view').dataset.renderTriangles>0);await openMovement(live);await live.getByRole('button',{name:'Move 1 AP',exact:true}).click();const initial=await live.locator('#view').evaluate(c=>JSON.parse(c.dataset.unitPositions).v);const candidates=await live.evaluate(()=>{const c=document.querySelector('#view'),r=c.getBoundingClientRect(),centers=JSON.parse(c.dataset.tileCenters);return [...document.querySelectorAll('.tile[data-valid=true]')].map(n=>centers[n.dataset.tile]).filter(Boolean).map(([x,y])=>({x:x+r.left,y:y+r.top})).filter(p=>document.elementFromPoint(p.x,p.y)===c);});let hovered=false;for(const p of candidates){await live.mouse.move(p.x,p.y);if(await live.locator('#view').getAttribute('data-preview')==='move'){hovered=true;break;}}assert.ok(hovered,'A real canvas hover must show a move ghost');const ghostStart=await live.locator('#view').getAttribute('data-ghost-position');try{await live.waitForFunction(start=>{const d=document.querySelector('#view').dataset;return Number(d.ghostFrame)>=2&&d.ghostPosition!==start;},ghostStart,{timeout:10000});}catch(e){console.error('3D ghost diagnostics',await live.locator('#view').evaluate(c=>({...c.dataset})),errors3d);throw e;}await live.screenshot({path:'/tmp/tectonic-visual-review/hex-3d-preview.png'});await live.mouse.down();await live.mouse.up();await live.waitForFunction(()=>document.querySelector('#view').dataset.animating==='true');await live.waitForFunction(start=>JSON.stringify(JSON.parse(document.querySelector('#view').dataset.unitPositions).v)!==JSON.stringify(start),initial);await live.waitForFunction(()=>document.querySelector('#view').dataset.animating==='false');assert.notDeepEqual(await live.locator('#view').evaluate(c=>JSON.parse(c.dataset.unitPositions).v),initial);assert.equal(await live.locator('#view').getAttribute('data-preview'),'');assert.deepEqual(errors3d,[]);await live.locator('#restart').click();await live.waitForFunction(()=>document.querySelector('#view').dataset.animating==='false'&&!document.querySelector('#view').dataset.encounterMotion);assert.deepEqual(await live.locator('#view').evaluate(c=>JSON.parse(c.dataset.unitPositions).v),initial);console.log('HEX REAL 3D HOVER AND MOVE PASS');await live.close();
 const training=await browser.newPage({viewport:{width:1280,height:800}});await training.goto('http://localhost:8765/tactical-gym/');await training.locator('#title-training').click();await training.locator('[data-lesson=lesson-strike]').click();assert.match(await training.locator('#encounter-name').textContent(),/Move and strike/);await training.locator('#training-guide').waitFor();assert.match(await training.locator('#training-instruction').textContent(),/Move beside/);await openMovement(training);assert.equal(await training.locator('[data-action=move].tutorial-focus').count(),1);await training.locator('#training-toggle').click();assert.equal(await training.locator('#training-instruction').isVisible(),false);await training.locator('#training-toggle').click();await training.screenshot({path:'/tmp/tectonic-visual-review/training-guide.png'});await training.locator('#view-mode').click();assert.equal(await training.locator('.tile').count(),19);await training.locator('#game-menu').click();await training.getByRole('button',{name:'Return to saved encounter',exact:true}).click();assert.equal(await training.locator('.tile').count(),37);console.log('HEX TRAINING ISOLATION PASS');await training.close();
 const lab=await browser.newPage({viewport:{width:1280,height:800}});await lab.goto('http://localhost:8765/tactical-gym/');await lab.locator('#title-training').click();await lab.getByRole('button',{name:'Build Lab',exact:true}).click();await lab.locator('[data-modifier=whirlwind]').check();await lab.locator('[data-capacity=v-baseAP]').selectOption('3');await lab.getByRole('button',{name:'Launch test battle'}).click();assert.match(await lab.locator('#encounter-name').textContent(),/Build Lab/);await openCategory(lab,'attack');assert.equal(await lab.locator('[data-action=cleave]').count(),1);assert.match(await lab.locator('.selected-economy').getAttribute('aria-label'),/^3 AP available/);await lab.locator('#restart').click();await openCategory(lab,'attack');assert.equal(await lab.locator('[data-action=cleave]').count(),1);await lab.locator('#game-menu').click();await lab.getByRole('button',{name:'Return to saved encounter',exact:true}).click();await openCategory(lab,'attack');assert.equal(await lab.locator('[data-action=cleave]').count(),0);console.log('HEX BUILD LAB ISOLATION PASS');await lab.close();
 const campaign=await browser.newPage({viewport:{width:1280,height:800}});await campaign.goto('http://localhost:8765/tactical-gym/');await campaign.locator('#title-expedition').click();await campaign.getByRole('button',{name:'Begin new expedition',exact:true}).click();await campaign.waitForFunction(()=>document.querySelector('#encounter-name').textContent.includes('Expedition 1/36'));assert.match(await campaign.locator('#encounter-name').textContent(),/Expedition 1\/36/);await campaign.reload();await campaign.locator('#title-continue').waitFor();assert.equal(await campaign.locator('.title-save-hero').count(),3);assert.match(await campaign.locator('#title-continue-detail').textContent(),/Battle 1 \/ 36/);await campaign.screenshot({path:'/tmp/tectonic-visual-review/title-resume.png'});await campaign.locator('#title-expedition').click();await campaign.locator('[data-length="12"]').click();assert.equal(await campaign.locator('[data-length="12"]').getAttribute('aria-pressed'),'true');await campaign.locator('[data-length="36"]').click();await campaign.getByRole('button',{name:'Begin new expedition',exact:true}).click();await campaign.getByRole('button',{name:'Keep current expedition',exact:true}).click();await campaign.locator('#close').click();await campaign.locator('#title-continue').click();await campaign.waitForFunction(()=>document.querySelector('#encounter-name').textContent.includes('Expedition 1/36'));assert.match(await campaign.locator('#encounter-name').textContent(),/Expedition 1\/36/);await campaign.locator('#game-menu').click();await campaign.getByRole('button',{name:'Return to saved encounter',exact:true}).click();assert.match(await campaign.locator('#encounter-name').textContent(),/Ridge Practice/);console.log('HEX EXPEDITION SAVE PASS');await campaign.close();
 // Synthetic settled expedition tests actual reward rendering and single claim, not combat solvability.
 const rewardPage=await browser.newPage({viewport:{width:390,height:844}});const rewardErrors=[];rewardPage.on('pageerror',e=>rewardErrors.push(e.message));
 await rewardPage.goto('http://localhost:8765/tactical-gym/');
 await rewardPage.evaluate(async()=>{const {newExpedition,settleBattle,EXPEDITION_KEY,expeditionCheckpoint}=await import('/tactical-gym/hex-expedition.mjs');const r=newExpedition(7);r.battle.outcome='victory';settleBattle(r);localStorage.setItem(EXPEDITION_KEY,JSON.stringify(expeditionCheckpoint(r)));});
 await rewardPage.reload();await rewardPage.locator('#title-continue').click();await rewardPage.locator('.reward-collectible').first().waitFor();assert.equal(await rewardPage.locator('.expedition-overview').getAttribute('open'),null);assert.ok(await rewardPage.locator('.reward-collectible').first().evaluate(el=>el.getBoundingClientRect().top<innerHeight-80));assert.equal(await rewardPage.locator('.reward-heading').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');await rewardPage.locator('.expedition-overview summary').click();assert.equal(await rewardPage.locator('.expedition-overview').getAttribute('open'),'');await rewardPage.locator('.expedition-overview summary').click();
 assert.ok(await rewardPage.locator('.reward-collectible').count()>0);assert.equal(await rewardPage.locator('.reward-collectible .stone-art').count(),await rewardPage.locator('.reward-collectible').count());
 assert.equal(await rewardPage.locator('.reward-alternative').count(),1);assert.equal(await rewardPage.locator('[data-reward=recover]').count(),0);assert.equal(await rewardPage.locator('[data-reward=skip]').count(),1);
 await rewardPage.screenshot({path:'/tmp/tectonic-visual-review/rewards-mobile.png'});
 const picked=await rewardPage.locator('.reward-collectible').first().getAttribute('data-reward');await rewardPage.locator('.reward-collectible').first().click();
 await rewardPage.locator('.reward-acquired').waitFor();assert.equal(await rewardPage.locator('.reward-collectible').count(),0);
 const savedReward=await rewardPage.evaluate(async()=>{const {EXPEDITION_KEY}=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(EXPEDITION_KEY));});assert.equal(savedReward.rewards.filter(x=>x===picked).length,1);assert.equal(savedReward.status,'route');assert.deepEqual(savedReward.campHistory,[{stage:0,choice:'leave'}]);assert.equal(await rewardPage.locator('[data-camp]').count(),0);assert.ok(await rewardPage.locator('[data-route]').count()>0);await rewardPage.reload();await rewardPage.locator('#title-continue').click();await rewardPage.locator('[data-route]').first().waitFor();assert.equal(await rewardPage.locator('[data-camp]').count(),0);assert.deepEqual(await rewardPage.evaluate(async()=>{const {EXPEDITION_KEY}=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(EXPEDITION_KEY)).campHistory;}),savedReward.campHistory);assert.deepEqual(rewardErrors,[]);await rewardPage.close();
 // Camp rescue fixture verifies presentation and persistence through a real click.
 const campPage=await browser.newPage({viewport:{width:390,height:844}});const campErrors=[];campPage.on('pageerror',e=>campErrors.push(e.message));await campPage.goto('http://localhost:8765/tactical-gym/');
 await campPage.evaluate(async()=>{const {newExpedition,settleBattle,chooseReward,EXPEDITION_KEY,expeditionCheckpoint}=await import('/tactical-gym/hex-expedition.mjs');const r=newExpedition(8);r.battle.units.find(u=>u.id==='r').hp=0;r.battle.outcome='victory';settleBattle(r);chooseReward(r,'skip');localStorage.setItem(EXPEDITION_KEY,JSON.stringify(expeditionCheckpoint(r)));});
 await campPage.reload();await campPage.locator('#title-continue').click();await campPage.locator('[data-camp=rescue-r]').waitFor();assert.equal(await campPage.locator('.expedition-overview').getAttribute('open'),null);assert.equal(await campPage.locator('.camp-heading').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');assert.equal(await campPage.locator('[data-location=hearth] .camp-scene').count(),1);assert.match(await campPage.locator('[data-camp=rescue-r] .camp-health').textContent(),/0 → 4/);await campPage.screenshot({path:'/tmp/tectonic-visual-review/camp-mobile.png'});await campPage.locator('[data-camp=rescue-r]').click();await campPage.locator('.camp-receipt').waitFor();assert.equal(await campPage.locator('[data-camp]').count(),0);assert.ok(await campPage.locator('[data-route]').count()>0);const savedCamp=await campPage.evaluate(async()=>{const {EXPEDITION_KEY}=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(EXPEDITION_KEY));});assert.equal(savedCamp.hp.r,4);assert.equal(savedCamp.campHistory.length,1);assert.deepEqual(campErrors,[]);await campPage.close();
 // Production Classic recovery camp: new run, real rescue click, and reload.
 const classicPage=await browser.newPage({viewport:{width:390,height:844}});const classicErrors=[];classicPage.on('pageerror',e=>classicErrors.push(e.message));await classicPage.goto('http://localhost:8765/tactical-gym/');
 await classicPage.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');const r=e.newExpedition(8,null,12);if(r.classicRecoveryCamp!==1)throw Error('Classic recovery not active');r.battle.units.find(u=>u.id==='r').hp=0;r.battle.units.find(u=>u.id==='v').hp=1;r.battle.outcome='victory';if(!e.settleBattle(r)||!e.chooseReward(r,'skip'))throw Error('Classic fixture');localStorage.setItem(e.EXPEDITION_KEY,JSON.stringify(e.expeditionCheckpoint(r)));});
 await classicPage.reload();await classicPage.locator('#title-continue').click();await classicPage.locator('[data-camp=rescue-r]').waitFor();assert.equal(await classicPage.locator('.camp-location').count(),1);assert.equal(await classicPage.locator('[data-location=hearth]').count(),1);assert.equal(await classicPage.locator('[data-camp=rest-v]').count(),1);assert.equal(await classicPage.locator('[data-camp]').count(),3);assert.match(await classicPage.locator('[data-camp=rescue-r] .camp-health').textContent(),/0 → 4/);await classicPage.screenshot({path:'/tmp/tectonic-visual-review/classic-recovery-mobile.png'});await classicPage.locator('[data-camp=rescue-r]').click();await classicPage.locator('[data-route]').first().waitFor();await classicPage.reload();await classicPage.locator('#title-continue').click();await classicPage.locator('[data-route]').first().waitFor();assert.equal(await classicPage.locator('[data-camp]').count(),0);const classicSaved=await classicPage.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(e.EXPEDITION_KEY));});assert.equal(classicSaved.hp.r,4);assert.equal(classicSaved.hp.v,4);assert.deepEqual(classicSaved.campHistory,[{stage:0,choice:'rescue-r'}]);assert.deepEqual(classicSaved.modifiers,[]);assert.deepEqual(classicErrors,[]);await classicPage.close();console.log('HEX CLASSIC RECOVERY PASS');

 // Versioned Refuge route entry, both renderers and browser save restoration.
 for(const version of [11,12]){
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost:8765/tactical-gym/');
  await page.evaluate(async version=>{
   const e=await import('/tactical-gym/hex-expedition.mjs');
   // Match the seed and routing policy already verified by E6D3.
   for(const seed of [1,17,31,53,79,101]){
    const r=e.newExpedition(seed,null,36);r.layoutVersion=version;
    for(let i=0;i<35;i++){
     r.battle.outcome='victory';if(!e.settleBattle(r)||!e.chooseReward(r,'skip'))throw Error('Refuge route fixture');
     if(e.campOptions(r).length&&!e.chooseCamp(r,'leave'))throw Error('Refuge camp fixture');
     const options=e.routeOptions(r);
     if(options.includes('refuge')){localStorage.setItem(e.EXPEDITION_KEY,JSON.stringify(e.expeditionCheckpoint(r)));return;}
     if(!e.enterNode(r,options[seed%options.length]))throw Error('Refuge entry fixture');
    }
   }
   throw Error('Refuge not encountered');
  },version);
  await page.reload();await page.locator('#title-continue').click();
  await page.locator('[data-route=refuge]').waitFor();
  await page.screenshot({path:'/tmp/tectonic-visual-review/refuge-route-v'+version+'.png'});
  await page.locator('[data-route=refuge]').click();
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&Number(document.querySelector('#view').dataset.renderTriangles)>0);
  assert.equal(await page.locator('.hex-world-unit').count(),6);
  await page.screenshot({path:'/tmp/tectonic-visual-review/refuge-3d-v'+version+'.png'});
  await page.locator('#view-mode').click();await page.locator('.tile').first().waitFor();assert.equal(await page.locator('.tile').count(),19);
  await page.screenshot({path:'/tmp/tectonic-visual-review/refuge-2d-v'+version+'.png'});
  await page.reload();await page.locator('#title-continue').click();
  const saved=await page.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(e.EXPEDITION_KEY));});
  assert.equal(saved.layoutVersion,version);assert.equal(saved.node,'refuge');
  assert.deepEqual(saved.battle.coordinates[saved.battle.units.find(u=>u.id==='v').pos],version===12?[-1,-1]:[-1,0]);
  assert.equal(saved.battle.tiles[saved.battle.coordinates.findIndex(([q,r])=>q===0&&r===0)].wall,version===11);
  assert.deepEqual(errors,[]);await page.close();console.log('HEX REFUGE VERSION PASS',version);
 }
 
 // Versioned Storm Court route entry, both renderers and browser save restoration.
 for(const version of [12,13]){
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost:8765/tactical-gym/');
  await page.evaluate(async version=>{
   const e=await import('/tactical-gym/hex-expedition.mjs');
   // Match the seed and routing policy already verified by E6D19.
   for(const seed of [1,17,31,53,79,101]){
    const r=e.newExpedition(seed,null,36);r.layoutVersion=version;
    for(let i=0;i<35;i++){
     r.battle.outcome='victory';if(!e.settleBattle(r)||!e.chooseReward(r,'skip'))throw Error('Storm Court route fixture');
     if(e.campOptions(r).length&&!e.chooseCamp(r,'leave'))throw Error('Storm Court camp fixture');
     const options=e.routeOptions(r);
     if(options.includes('stormcourt')){localStorage.setItem(e.EXPEDITION_KEY,JSON.stringify(e.expeditionCheckpoint(r)));return;}
     if(!e.enterNode(r,options[seed%options.length]))throw Error('Storm Court entry fixture');
    }
   }
   throw Error('Storm Court not encountered');
  },version);
  await page.reload();await page.locator('#title-continue').click();
  await page.locator('[data-route=stormcourt]').waitFor();
  await page.screenshot({path:'/tmp/tectonic-visual-review/stormcourt-route-v'+version+'.png'});
  await page.locator('[data-route=stormcourt]').click();
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&Number(document.querySelector('#view').dataset.renderTriangles)>0);
  assert.equal(await page.locator('.hex-world-unit').count(),6);
  await page.screenshot({path:'/tmp/tectonic-visual-review/stormcourt-3d-v'+version+'.png'});
  await page.locator('#view-mode').click();await page.locator('.tile').first().waitFor();assert.equal(await page.locator('.tile').count(),61);
  await page.screenshot({path:'/tmp/tectonic-visual-review/stormcourt-2d-v'+version+'.png'});
  await page.reload();await page.locator('#title-continue').click();
  const saved=await page.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(e.EXPEDITION_KEY));});
  assert.equal(saved.layoutVersion,version);assert.equal(saved.node,'stormcourt');
  const expected=await page.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return e.encounterEntry(JSON.parse(localStorage.getItem(e.EXPEDITION_KEY)));});
  assert.deepEqual(saved.battle.tiles,expected.tiles);
  assert.deepEqual(saved.battle.units,expected.units);
  const p=saved.battle.coordinates.findIndex(([q,r])=>q===3&&r===0);
  assert.ok(p>=0);assert.equal(saved.battle.tiles[p].h,expected.tiles[p].h);
  assert.deepEqual(errors,[]);await page.close();console.log('HEX STORM COURT VERSION PASS',version);
 }
 
 // Versioned Far Haven route entry, both renderers and browser save restoration.
 for(const version of [13,14]){
  const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://localhost:8765/tactical-gym/');
  await page.evaluate(async version=>{
   const e=await import('/tactical-gym/hex-expedition.mjs');
   // Match the seed and routing policy already verified by E6D28.
   for(const seed of [5]){
    const r=e.newExpedition(seed,null,36);r.layoutVersion=version;
    for(let i=0;i<35;i++){
     r.battle.outcome='victory';if(!e.settleBattle(r)||!e.chooseReward(r,'skip'))throw Error('Far Haven route fixture');
     if(e.campOptions(r).length&&!e.chooseCamp(r,'leave'))throw Error('Far Haven camp fixture');
     const options=e.routeOptions(r);
     if(options.includes('farhaven')){if(r.stage!==20)throw Error('Unexpected Far Haven fixture stage');localStorage.setItem(e.EXPEDITION_KEY,JSON.stringify(e.expeditionCheckpoint(r)));return;}
     if(!e.enterNode(r,options[seed%options.length]))throw Error('Far Haven entry fixture');
    }
   }
   throw Error('Far Haven not encountered');
  },version);
  await page.reload();await page.locator('#title-continue').click();
  await page.locator('[data-route=farhaven]').waitFor();
  await page.screenshot({path:'/tmp/tectonic-visual-review/farhaven-route-v'+version+'.png'});
  await page.locator('[data-route=farhaven]').click();
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&Number(document.querySelector('#view').dataset.renderTriangles)>0);
  assert.equal(await page.locator('.hex-world-unit').count(),6);
  await page.screenshot({path:'/tmp/tectonic-visual-review/farhaven-3d-v'+version+'.png'});
  await page.locator('#view-mode').click();await page.locator('.tile').first().waitFor();assert.equal(await page.locator('.tile').count(),61);
  await page.screenshot({path:'/tmp/tectonic-visual-review/farhaven-2d-v'+version+'.png'});
  await page.reload();await page.locator('#title-continue').click();
  const saved=await page.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(e.EXPEDITION_KEY));});
  assert.equal(saved.layoutVersion,version);assert.equal(saved.node,'farhaven');
  const expected=await page.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return e.encounterEntry(JSON.parse(localStorage.getItem(e.EXPEDITION_KEY)));});
  assert.deepEqual(saved.battle.tiles,expected.tiles);
  assert.deepEqual(saved.battle.units,expected.units);
  assert.deepEqual(saved.battle.objective,expected.objective);
  assert.equal(saved.battle.objective.kind,'rescue');
  assert.equal(saved.battle.objective.escort,'g');
  assert.equal(saved.battle.objective.limit,7);
  if(version===14)assert.deepEqual(saved.battle.objective.zone.map(p=>saved.battle.coordinates[p]),[[4,-2]]);
  assert.deepEqual(errors,[]);await page.close();console.log('HEX FAR HAVEN VERSION PASS',version);
 }
 
 const v15Page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'}),v15Errors=[];
 v15Page.on('pageerror',e=>v15Errors.push(e.message));
 await v15Page.goto('http://localhost:8765/tactical-gym/');
 const v15Fixture=await v15Page.evaluate(async()=>{
  const e=await import('/tactical-gym/hex-expedition.mjs');
  const {encounterMetadata}=await import('/tactical-gym/hex-encounters.mjs');
  const r=e.newExpedition(1,null,36);r.layoutVersion=15;
  for(let i=0;i<35;i++){
   r.battle.outcome='victory';if(!e.settleBattle(r)||!e.chooseReward(r,'skip'))throw Error('V15 fixture reward');
   if(e.campOptions(r).length&&!e.chooseCamp(r,'leave'))throw Error('V15 fixture camp');
   const options=e.routeOptions(r),id=options.find(x=>x.startsWith('v15-'));
   if(id){const p=e.routePreview(r,id);localStorage.setItem(e.EXPEDITION_KEY,JSON.stringify(e.expeditionCheckpoint(r)));return {id,name:encounterMetadata(id).name,count:p.battle.coordinates.length,battle:p.battle};}
   if(!e.enterNode(r,options[0]))throw Error('V15 fixture entry');
  }
  throw Error('No V15 offer');
 });
 await v15Page.reload();await v15Page.locator('#title-continue').click();
 const v15Card=v15Page.locator('[data-route="'+v15Fixture.id+'"]');
 await v15Card.waitFor();assert.ok((await v15Card.textContent()).includes(v15Fixture.name));
 assert.equal(await v15Card.locator('svg.route-miniature [data-coordinate]').count(),v15Fixture.count);
 await v15Page.locator('[data-inspect-route="'+v15Fixture.id+'"]').click();
 await v15Page.locator('.route-inspection').waitFor();
 assert.equal(await v15Page.locator('.route-inspection [data-coordinate]').count(),v15Fixture.count);
 await v15Page.getByRole('button',{name:'Back to routes',exact:true}).click();
 await v15Card.click();
 await v15Page.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&Number(document.querySelector('#view').dataset.renderTriangles)>0);
 assert.ok((await v15Page.locator('#encounter-name').textContent()).includes(v15Fixture.name));
 await v15Page.screenshot({path:'/tmp/tectonic-visual-review/v15-3d.png'});
 await v15Page.locator('#view-mode').click();await v15Page.locator('.tile').first().waitFor();
 assert.equal(await v15Page.locator('.tile').count(),v15Fixture.count);
 await v15Page.screenshot({path:'/tmp/tectonic-visual-review/v15-2d.png'});
 await v15Page.reload();await v15Page.locator('#title-continue').click();
 const v15Saved=await v15Page.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(e.EXPEDITION_KEY));});
 assert.equal(v15Saved.node,v15Fixture.id);assert.equal(v15Saved.layoutVersion,15);
 for(const key of ['tiles','units','objective','coordinates'])assert.deepEqual(v15Saved.battle[key],v15Fixture.battle[key]);
 // Settle the actual entered V15 encounter through the production save path.
 await v15Page.evaluate(async()=>{
  const e=await import('/tactical-gym/hex-expedition.mjs');
  const r=JSON.parse(localStorage.getItem(e.EXPEDITION_KEY));
  r.battle.outcome='victory';if(!e.settleBattle(r))throw Error('V15 settlement');
  localStorage.setItem(e.EXPEDITION_KEY,JSON.stringify(e.expeditionCheckpoint(r)));
 });
 await v15Page.reload();await v15Page.locator('#title-continue').click();
 await v15Page.locator('.reward-collectible').first().waitFor();
 const v15Reward=await v15Page.locator('.reward-collectible').first().getAttribute('data-reward');
 await v15Page.screenshot({path:'/tmp/tectonic-visual-review/v15-reward.png'});
 await v15Page.locator('.reward-collectible').first().click();
 await v15Page.waitForFunction(()=>document.querySelector('[data-camp],[data-route]'));
 const v15After=await v15Page.evaluate(async()=>{const e=await import('/tactical-gym/hex-expedition.mjs');return JSON.parse(localStorage.getItem(e.EXPEDITION_KEY));});
 assert.equal(v15After.layoutVersion,15);assert.equal(v15After.rewards.filter(x=>x===v15Reward).length,1);
 if(await v15Page.locator('[data-camp=leave]').count()){
  await v15Page.screenshot({path:'/tmp/tectonic-visual-review/v15-camp.png'});
  await v15Page.locator('[data-camp=leave]').click();
 }
 await v15Page.locator('[data-route]').first().waitFor();
 console.log('HEX V15 POST BATTLE PASS');
 assert.deepEqual(v15Errors,[]);await v15Page.close();console.log('HEX V15 ROUTE AND SAVE PASS');
 
 const journalPage=await browser.newPage({viewport:{width:390,height:844}});await journalPage.goto('http://localhost:8765/tactical-gym/');await journalPage.locator('#title-journal').click();await journalPage.locator('.journal-navigation').waitFor();assert.equal(await journalPage.locator('.journal-nav').count(),5);await journalPage.screenshot({path:'/tmp/tectonic-visual-review/journal-mobile.png'});await journalPage.locator('.journal-nav').filter({hasText:'Stone Compendium'}).click();await journalPage.locator('.collection-heroes [data-hero=v]').click();await journalPage.locator('.stone-tile[data-stone=edge]').click();assert.match(await journalPage.locator('.collection-inspect').textContent(),/Keen Edge/);await journalPage.getByRole('button',{name:'Back to Journal',exact:true}).click();await journalPage.locator('.journal-nav').filter({hasText:'Stone sets'}).click();assert.ok(await journalPage.locator('.journal-set').count()>0);await journalPage.getByRole('button',{name:'Back to Journal',exact:true}).click();await journalPage.locator('.journal-nav').filter({hasText:'Encounter mastery'}).click();await journalPage.getByLabel('Filter mastery').selectOption('Flawless');assert.equal(await journalPage.locator('.mastery-card').count(),0);await journalPage.close();




 for(const [width,height] of [[320,568],[390,844],[844,390],[1280,800]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://localhost:8765/tactical-gym/');
 const check=async(selector,label)=>{const box=p.locator(selector);await box.waitFor();assert.ok(await box.evaluate(el=>el.scrollWidth<=el.clientWidth+3),label+' horizontal overflow '+width+'x'+height);};
 await check('#title-screen','Title');await p.locator('#title-expedition').click();await check('#dialog','Expedition setup');await p.locator('[data-length="12"]').click();await p.getByRole('button',{name:'Choose starting Job Stone',exact:true}).click();await check('#dialog','Specialization');assert.equal(await p.locator('.setup-job-stones .stone-tile').count(),6);await p.locator('.setup-job-stones .stone-tile').first().click();assert.match(await p.locator('.setup-specialization').textContent(),/No starting specialization/);await p.getByRole('button',{name:'Confirm specialization',exact:true}).click();assert.equal(await p.locator('.setup-jobs').isVisible(),false);assert.doesNotMatch(await p.locator('.setup-specialization').textContent(),/No starting specialization/);await p.locator('#close').click();
 await p.locator('#title-journal').click();await check('#dialog','Journal');for(const name of ['Stone Compendium','Stone sets','Accomplishments','Encounter mastery','Successful builds']){await p.locator('.journal-nav').filter({hasText:name}).click();await check('#dialog',name);await p.getByRole('button',{name:'Back to Journal',exact:true}).click();}await p.locator('#close').click();
 await p.locator('#title-settings').click();await p.getByRole('button',{name:'Back to title',exact:true}).click();assert.equal(await p.locator('#title-screen').isVisible(),true);assert.equal(await p.locator('#dialog').isVisible(),false);
 await p.locator('#title-practice').click();await p.waitForFunction(()=>!document.querySelector('#title-screen').open);await p.locator('#view-mode').click();await openMovement(p);await p.locator('[data-action=move]').focus();await p.keyboard.press('Enter');assert.equal(await p.locator('[data-action=move]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('[data-action=move]').evaluate(el=>document.activeElement===el),true);await p.keyboard.press('Enter');assert.equal(await p.locator('[data-action=move]').getAttribute('aria-pressed'),'false');
 assert.deepEqual(errors,[]);await p.screenshot({path:'/tmp/tectonic-visual-review/audit-'+width+'x'+height+'.png'});await p.close();console.log('HEX RESPONSIVE AUDIT PASS',width,height);
 }

 // Load a real sparse battle through the existing save path; no production test hook.
 const sparse=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'}),sparseErrors=[];
 sparse.on('pageerror',e=>sparseErrors.push(e.message));
 await sparse.goto('http://localhost:8765/tactical-gym/');
 const fixture=await sparse.evaluate(async()=>{
  const {encounterState}=await import('/tactical-gym/hex-encounters.mjs');
  const {HEX_SAVE_KEY,checkpoint,targets}=await import('/tactical-gym/hex-combat.mjs');
  const s=encounterState('ridge',null,[],10,{radius:3,omit:[[0,0],[3,-3]],players:[['v',-1,0,0],['r',-2,1,1],['g',-1,1,5]],enemies:[['b',1,0,5,'breaker'],['m',2,-1,4,'hunter']],h:[[1,0,1]],walls:[],mud:[],objective:null});
  localStorage.setItem(HEX_SAVE_KEY,JSON.stringify(checkpoint(s)));
  return {coords:s.coordinates,valid:targets(s,'v','move'),key:HEX_SAVE_KEY};
 });
 await sparse.reload();await sparse.locator('#title-practice').click();
 await sparse.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d'&&Number(document.querySelector('#view').dataset.renderTriangles)>0);
 assert.equal(await sparse.locator('#view').getAttribute('data-tabletop-support'),'tile-columns');
 const centers=JSON.parse(await sparse.locator('#view').getAttribute('data-tile-centers'));
 assert.equal(Object.keys(centers).length,fixture.coords.length);
 assert.ok(Object.values(centers).every(p=>p.every(Number.isFinite)));
 await sparse.screenshot({path:'/tmp/tectonic-visual-review/sparse-3d.png'});
 await sparse.locator('#view-mode').click();await sparse.locator('.tile').first().waitFor();
 assert.equal(await sparse.locator('.tile').count(),35);
 const coords=await sparse.locator('.tile').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label').match(/^Hex (-?\d+), (-?\d+) elevation/).slice(1).map(Number)));
 assert.deepEqual(coords,fixture.coords);
 assert.ok(!coords.some(([q,r])=>q===0&&r===0||q===3&&r===-3));
 await openMovement(sparse);await sparse.locator('[data-action=move]').click();
 const legal=await sparse.locator('.tile[data-valid=true]').evaluateAll(ns=>ns.map(n=>Number(n.dataset.tile)));
 assert.deepEqual(legal.sort((a,b)=>a-b),fixture.valid.sort((a,b)=>a-b));
 await sparse.screenshot({path:'/tmp/tectonic-visual-review/sparse-2d.png'});
 const dest=legal[0];await sparse.locator('.tile[data-tile="'+dest+'"]').click();
 await sparse.waitForFunction(({key,dest})=>JSON.parse(localStorage.getItem(key)).units.find(u=>u.id==='v').pos===dest,{key:fixture.key,dest});
 await sparse.locator('#view-mode').click();await sparse.waitForFunction(()=>document.querySelector('#stage').dataset.view==='3d');
 assert.equal(Object.keys(JSON.parse(await sparse.locator('#view').getAttribute('data-tile-centers'))).length,35);
 assert.deepEqual(sparseErrors,[]);await sparse.close();console.log('HEX SPARSE PRESENTATION PASS');

 // M10: inspect real route cards, not merely isolated SVG fixtures.
 for(const width of [390,1280]){
  const routePage=await browser.newPage({viewport:{width,height:844}}),errors=[];
  routePage.on('pageerror',e=>errors.push(e.message));
  await routePage.goto('http://localhost:8765/tactical-gym/');
  async function fixture(boss){
   return routePage.evaluate(async boss=>{
    const e=await import('/tactical-gym/hex-expedition.mjs');
    const r=e.newExpedition(17,null,36);
    for(let i=0;i<=(boss?2:0);i++){
     r.battle.outcome='victory';if(!e.settleBattle(r)||!e.chooseReward(r,'skip'))throw Error('fixture reward');
     if(e.campOptions(r).length&&!e.chooseCamp(r,'leave'))throw Error('fixture camp');
     if(i<(boss?2:0)&&!e.enterNode(r,e.routeOptions(r)[0]))throw Error('fixture entry');
    }
    const saved=JSON.stringify(e.expeditionCheckpoint(r));localStorage.setItem(e.EXPEDITION_KEY,saved);
    return {key:e.EXPEDITION_KEY,saved,options:e.routeOptions(r),counts:Object.fromEntries(e.routeOptions(r).map(id=>[id,e.routePreview(r,id).battle.coordinates.length]))};
   },boss);
  }
  const scouted=await fixture(false);await routePage.reload();await routePage.locator('#title-continue').click();await routePage.locator('.route-choice').first().waitFor();
  assert.equal(await routePage.locator('[data-inspect-route]').count(),scouted.options.length);
  const id=scouted.options[0],card=routePage.locator('[data-route="'+id+'"]');
  assert.equal(await card.locator('svg.route-miniature [data-coordinate]').count(),scouted.counts[id]);
  assert.equal(await routePage.locator('.route-choice button button').count(),0);

  // S06 UI-B3: real route inspection must not commit or change persistence.
  const tip=routePage.locator('#hex-context-inspector');
  await card.hover();await tip.waitFor({state:'visible'});
  assert.match(await tip.innerText(),/Counterplay:/);
  const bounds=await tip.boundingBox();assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=845);
  await routePage.keyboard.press('Escape');await tip.waitFor({state:'hidden'});assert.equal(await routePage.locator('#dialog').isVisible(),true);
  await routePage.keyboard.press('Tab');await card.focus();await tip.waitFor({state:'visible'});await routePage.keyboard.press('Escape');
  // Synthetic touch pointer sequence tests the hold timer and release-click guard.
  await card.dispatchEvent('pointerdown',{pointerType:'touch',pointerId:7,clientX:50,clientY:50});
  await tip.waitFor({state:'visible'});await card.dispatchEvent('pointerup',{pointerType:'touch',pointerId:7});await card.dispatchEvent('click');
  assert.equal(await tip.isVisible(),true);assert.equal(await routePage.evaluate(key=>localStorage.getItem(key),scouted.key),scouted.saved);
  await routePage.keyboard.press('Escape');
  await card.dispatchEvent('pointerdown',{pointerType:'touch',pointerId:8,clientX:50,clientY:50});
  await card.dispatchEvent('pointermove',{pointerType:'touch',pointerId:8,clientX:80,clientY:50});
  await routePage.waitForTimeout(500);assert.equal(await tip.isVisible(),false);await card.dispatchEvent('pointerup',{pointerType:'touch',pointerId:8});
  console.log('HEX CONTEXT INSPECTION PASS',width);
  await routePage.screenshot({path:'/tmp/tectonic-visual-review/routes-'+width+'.png'});
  await routePage.locator('[data-inspect-route="'+id+'"]').click();await routePage.locator('.route-inspection').waitFor();
  assert.equal(await routePage.locator('.route-inspection [data-coordinate]').count(),scouted.counts[id]);
  assert.equal(await routePage.locator('.route-legend span').count(),6);
  assert.equal(await routePage.evaluate(key=>localStorage.getItem(key),scouted.key),scouted.saved);
  await routePage.screenshot({path:'/tmp/tectonic-visual-review/route-inspection-'+width+'.png'});
  await routePage.getByRole('button',{name:'Back to routes',exact:true}).click();
  assert.equal(await routePage.evaluate(()=>document.activeElement.dataset.inspectRoute),id);
  const hidden=await fixture(true);await routePage.reload();await routePage.locator('#title-continue').click();await routePage.locator('.journey-route').first().waitFor();
  assert.equal(await routePage.locator('.journey-route[data-concealed=true]').count(),hidden.options.length);
  assert.equal(await routePage.locator('[data-inspect-route],.journey-route .route-enemies,.journey-route .route-facts,.journey-route .route-keywords,.journey-route [data-coordinate],.journey-route [data-team],.journey-route [data-condition]').count(),0);
  const concealed=await routePage.locator('.journey-route .route-miniature').evaluateAll(ns=>ns.map(n=>n.outerHTML));
  assert.ok(concealed.length>0&&concealed.every(x=>x===concealed[0]));
  for(const b of await routePage.locator('.journey-route').all()){
   assert.doesNotMatch(await b.innerText(),/playable tiles|Enemy HP|Enemy AP|Counterplay:/i);
   assert.match(await b.innerText(),/Salvage on victory/);
   assert.equal(await b.locator('[title],img').count(),0);
  }
  await routePage.screenshot({path:'/tmp/tectonic-visual-review/routes-concealed-'+width+'.png'});
  assert.deepEqual(errors,[]);await routePage.close();
 }
 console.log('HEX ROUTE INTELLIGENCE PASS');
 const fallback=await browser.newPage({viewport:{width:390,height:844}});await fallback.route('**/hex-view.mjs*',route=>route.abort());await fallback.goto('http://localhost:8765/tactical-gym/');await fallback.locator('#title-practice').click();await fallback.waitForFunction(()=>document.querySelector('#stage').dataset.view==='2d'&&!document.querySelector('#view-mode').disabled&&document.querySelector('#stage').dataset.rendererError==='true');assert.equal(await fallback.locator('#board').isVisible(),true);assert.equal(await fallback.locator('#view').isVisible(),false);await openMovement(fallback);await fallback.getByRole('button',{name:'Move 1 AP',exact:true}).click();await fallback.locator('.tile[data-valid=true]').first().click();await fallback.locator('#combat-feedback').waitFor({state:'visible',timeout:3000});console.log('HEX STARTUP FALLBACK PASS');await fallback.close();
}finally{await browser.close();}
