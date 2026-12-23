import {test,expect} from '@playwright/test';
const url='http://127.0.0.1:8765/car-survivors/';
function monitor(page){const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url)&&!r.url().endsWith('favicon.ico'))errors.push(r.status()+' '+r.url())});return errors}
test('desktop: startup, render modes, driving, pause, resume, restart',async({page})=>{const errors=monitor(page);await page.setViewportSize({width:1280,height:720});await page.goto(url);await expect(page.locator('#title')).toBeVisible();await expect(page.locator('#view')).toHaveText('2D');await page.locator('#start').click();await expect(page.locator('html')).toHaveAttribute('data-road-mode','authored');await expect(page.locator('#hud-stage')).toHaveText('Dead End Drive');await expect(page.locator('#title')).toBeHidden();await expect(page.locator('#world canvas')).toBeVisible();await expect(page.locator('#hud-hp')).not.toBeEmpty();await page.locator('#view').click();await expect(page.locator('#flat')).toBeVisible();await page.keyboard.down('d');await page.keyboard.down('Shift');await expect(page.locator('#nitro-button')).toHaveClass(/boosting/);await page.keyboard.up('Shift');await page.keyboard.up('d');await page.locator('#pause').click();await expect(page.locator('#resume-overlay')).toBeVisible();const time=await page.locator('#hud-time').textContent();await page.waitForTimeout(1100);expect(await page.locator('#hud-time').textContent()).toBe(time);await page.locator('#resume-overlay').click();await expect(page.locator('#pause-overlay')).toBeHidden();await page.keyboard.press('Escape');await expect(page.locator('#resume-overlay')).toBeVisible();await page.locator('#view').click();await expect(page.locator('#world canvas')).toBeVisible();await page.locator('#menu').click();await expect(page.locator('#resume')).toBeVisible();await page.locator('#resume').click();await expect(page.locator('#title')).toBeHidden();page.once('dialog',d=>d.accept());await page.locator('#restart').click();await expect(page.locator('#hud-kills')).toHaveAttribute('aria-label','0');await page.screenshot({path:'browser-artifacts/desktop.png'});expect(errors).toEqual([])});
test('audio settings survive reload and open from gameplay',async({page})=>{const errors=monitor(page);await page.goto(url);await page.locator('#audio-menu').click();await expect(page.locator('#audio-settings')).toBeVisible();await page.locator('#volume-engine').fill('21');await page.locator('#audio-muted').check();await page.locator('#audio-close').click();await page.reload();await page.locator('#audio-menu').click();await expect(page.locator('#volume-engine')).toHaveValue('21');await expect(page.locator('#audio-muted')).toBeChecked();await page.locator('#audio-close').click();await page.locator('#start').click();await page.locator('#audio-open').click();await expect(page.locator('#pause')).toHaveText('Resume');await page.locator('#audio-close').click();expect(errors).toEqual([])});
for(const viewport of [{width:390,height:844},{width:844,height:390},{width:320,height:568}])test('dashboard fits '+viewport.width+'x'+viewport.height,async({page})=>{const errors=monitor(page);await page.setViewportSize(viewport);await page.goto(url);await page.locator('#start').click();await expect(page.locator('#build')).toBeVisible();for(const id of ['#build','#dial-hp','#dial-xp','#dial-nitro','#nitro-button','#audio-open']){const b=await page.locator(id).boundingBox();expect(b).not.toBeNull();expect(b.x).toBeGreaterThanOrEqual(-1);expect(b.y).toBeGreaterThanOrEqual(-1);expect(b.x+b.width).toBeLessThanOrEqual(viewport.width+1);expect(b.y+b.height).toBeLessThanOrEqual(viewport.height+1)}await page.screenshot({path:'browser-artifacts/'+viewport.width+'x'+viewport.height+'.png'});expect(errors).toEqual([])});

test('home navigation and training entry',async({page})=>{const errors=monitor(page);await page.goto(url);await expect(page.locator('.home-summary')).toBeVisible();await page.locator('#select-vehicle').click();await expect(page.locator('.portrait-grid')).toBeVisible();await page.locator('#home').click();await expect(page.locator('.home-summary')).toBeVisible();await page.locator('#how-to').click();await expect(page.locator('.help-grid')).toBeVisible();await page.getByRole('button',{name:'Start Training Circuit'}).click();await expect(page.locator('#title')).toBeHidden();await expect(page.locator('#hud-stage')).toHaveText('Training Circuit');expect(errors).toEqual([])});

test('tutorial starts, advances through movement, and dismissal persists',async({page})=>{const errors=monitor(page);await page.goto(url);await page.locator('#start').click();await expect(page.locator('#tutorial-title')).toHaveText('Get moving');await page.locator('#view').click();await expect(page.locator('#flat')).toBeVisible();await page.keyboard.down('d');await expect(page.locator('#tutorial-title')).toHaveText('Give it some Nitro',{timeout:8000});await page.keyboard.up('d');await page.locator('#tutorial-skip').click();await expect(page.locator('#tutorial')).toBeHidden();await page.reload();await page.locator('#start').click();await expect(page.locator('#tutorial')).toBeHidden();expect(errors).toEqual([])});

test('unlock board filters and purchases',async({page})=>{const errors=monitor(page);await page.goto(url);await page.evaluate(()=>localStorage.setItem('wreckoning.profile.v1',JSON.stringify({version:1,vehicleEconomy:1,owned:[],unlocked:['taxi'],scrap:500,selected:'outlaw',vehicleRecords:{outlaw:{level:15,best:0,wins:0}}})));await page.reload();await page.locator('#unlocks').click();await expect(page.locator('.unlock-board')).toBeVisible();await page.getByLabel('Unlock category').selectOption('vehicle');await page.getByLabel('Unlock status').selectOption('ready');await expect(page.locator('.unlock-card')).toHaveCount(1);await expect(page.locator('.unlock-card h3')).toHaveText('Taxi');page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Buy · 300 Scrap'}).click();await expect(page.locator('.unlock-empty')).toBeVisible();await page.getByLabel('Unlock status').selectOption('complete');await expect(page.locator('.unlock-card h3')).toHaveText('Taxi');await page.reload();await page.locator('#unlocks').click();await page.getByLabel('Search unlocks').fill('Taxi');await expect(page.locator('.unlock-card.complete h3')).toHaveText('Taxi');expect(errors).toEqual([])});

test('run report responsive sections and sorting',async({page})=>{const errors=monitor(page);await page.setViewportSize({width:390,height:844});await page.goto(url);await page.evaluate(async()=>{const {renderRunReport}=await import('./run-report.mjs');const p=document.querySelector('#performance');renderRunReport(p,{victory:true,stage:'Dead End Drive',mode:'Standard',vehicle:'Outlaw',time:1800,elapsed:1800,level:65,kills:10000,scrap:2200,totalScrap:5500,driveFraction:.8,driveSeconds:1440,stallSeconds:40,distance:15000,rams:12,ramKills:5,damageTaken:60,xp:45000,props:12,pickups:4,damage:100,ramDamage:20,unattributedKills:9994,rows:[{id:'weapon-machine-gun',name:'Machine Gun',damage:100,dps:5,kills:1,activeSeconds:20,share:1,finalRank:8,healed:0,absorbed:0,freezeSeconds:0}],weapons:[{name:'Machine Gun',rank:8}],equipment:[],evolutions:[],newVehicles:['Taxi'],newWeapons:[],newEvolutions:[]},()=>p.hidden=true,()=>p.hidden=true)});await expect(page.locator('#performance')).toBeVisible();await page.getByRole('button',{name:'Combat',exact:true}).click();await expect(page.locator('.report-weapon')).toHaveCount(1);await page.getByLabel('Sort weapon performance').selectOption('kills');await page.getByRole('button',{name:'Build',exact:true}).click();await expect(page.locator('.report-chip')).toHaveCount(1);await page.getByRole('button',{name:'Rewards',exact:true}).click();await expect(page.locator('.report-unlock')).toHaveText('Taxi');await page.getByRole('button',{name:'Continue to menu'}).click();await expect(page.locator('#performance')).toBeHidden();expect(errors).toEqual([])});

test('full profile reset confirms and preserves other games',async({page})=>{await page.goto(url);await page.evaluate(()=>{localStorage.setItem('wreckoning.profile.v1',JSON.stringify({version:1,scrap:999,runs:8,best:1800}));localStorage.setItem('wreckoning-tutorial-v1','{"complete":true}');localStorage.setItem('wreckoning-audio-v1','{"muted":true}');localStorage.setItem('other-game.save','keep')});await page.reload();await page.locator('#how-to').click();page.once('dialog',d=>d.dismiss());await page.locator('#reset-progress').click();await expect(page.locator('#profile-info')).toContainText('Scrap 999');page.once('dialog',d=>d.accept());await page.locator('#reset-progress').click();await expect(page.locator('#profile-info')).toContainText('Scrap 0 · Runs 0');expect(await page.evaluate(()=>[localStorage.getItem('wreckoning.profile.v1'),localStorage.getItem('wreckoning-tutorial-v1'),localStorage.getItem('wreckoning-audio-v1'),localStorage.getItem('other-game.save')])).toEqual([null,null,null,'keep'])});

test('outcome presentation displays both results and supports report skip',async({page})=>{const errors=monitor(page);await page.goto(url);await page.evaluate(async()=>{const {renderOutcome,outcomeData}=await import('./outcome.mjs');const panel=document.querySelector('#outcome');renderOutcome(panel,outcomeData({victory:true}),{level:40,kills:500});panel.querySelector('button').onclick=()=>panel.hidden=true});await expect(page.locator('#outcome h2')).toHaveText('CIRCUIT SURVIVED');await page.getByRole('button',{name:'View run report'}).click();await expect(page.locator('#outcome')).toBeHidden();await page.evaluate(async()=>{const {renderOutcome,outcomeData}=await import('./outcome.mjs');renderOutcome(document.querySelector('#outcome'),outcomeData({victory:false}),{level:4,kills:10})});await expect(page.locator('#outcome h2')).toHaveText('WRECKED');expect(errors).toEqual([])});

test('performance diagnostics are opt-in and can be toggled',async({page})=>{const errors=monitor(page);await page.goto(url);await page.locator('#start').click();await expect(page.locator('#diagnostics')).toBeHidden();await page.locator('#diagnostics-toggle').click();await expect(page.locator('#diagnostics')).toContainText('FPS');await page.keyboard.press('F3');await expect(page.locator('#diagnostics')).toBeHidden();expect(errors).toEqual([])});

test('expanded audio settings persist and restore defaults',async({page})=>{await page.goto(url);await page.locator('#audio-menu').click();await page.locator('#volume-environment').fill('17');await page.locator('#volume-interface').fill('23');await page.locator('#audio-announcements').check();await page.locator('#audio-close').click();await page.reload();await page.locator('#audio-menu').click();await expect(page.locator('#volume-environment')).toHaveValue('17');await expect(page.locator('#volume-interface')).toHaveValue('23');await expect(page.locator('#audio-announcements')).toBeChecked();await page.locator('#audio-reset').click();await expect(page.locator('#volume-music')).toHaveValue('40');await expect(page.locator('#volume-environment')).toHaveValue('55');await expect(page.locator('#audio-announcements')).not.toBeChecked()});

test('authored campaign preview: training, shared camera, combat and view switching',async({page})=>{
 test.setTimeout(180000);
 const errors=monitor(page);await page.setViewportSize({width:1280,height:720});await page.goto(url+'?authored=1');
 await expect(page.locator('#view')).toHaveText('2D');
 await page.locator('#how-to').click();await page.getByRole('button',{name:'Start Training Circuit'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-road-mode','authored');await expect(page.locator('#hud-stage')).toHaveText('Training Circuit');
 await expect(page.locator('#world canvas')).toBeVisible();
 const state=()=>page.evaluate(()=>JSON.parse(document.documentElement.dataset.roadState||'{}'));
 await expect.poll(async()=>(await state()).contained).toBe(true);
 const start=await state();
 await page.locator('#view').click();await expect(page.locator('#flat')).toBeVisible();
 // Follow the actual starting road heading using the same screen-space
 // steering convention as the player. Do not repeatedly reverse steering
 // before the acceleration/turning model can leave the six-unit start gate.
 const dx=Math.sin(start.yaw),dz=Math.cos(start.yaw);
 const length=120,px=640+dx*length,py=360+dz*length;
 await page.mouse.move(px,py);await page.mouse.down();
 try{await expect.poll(async()=>{const q=await state();return q.started},{timeout:15000,message:'Drive beyond the starting area using the road-aligned heading'}).toBe(true)}finally{await page.mouse.up()}
 expect((await state()).contained).toBe(true);
 await expect.poll(async()=>(await state()).time,{timeout:10000}).toBeGreaterThan(0);
 await expect.poll(async()=>(await state()).enemies,{timeout:10000}).toBeGreaterThan(0);
 await expect.poll(async()=>(await state()).fields,{timeout:10000}).toBeGreaterThan(0);
 const moved=await state();expect(Math.hypot(moved.cameraX-moved.x,moved.cameraZ-moved.z)).toBeLessThan(15);
 // Use the existing opt-in CPU diagnostics; reset samples on each mode switch.
 const sample=async mode=>{
  await page.locator('#diagnostics-toggle').click();
  try{
   const panel=page.locator('#diagnostics');
   await expect.poll(async()=>{const text=await panel.textContent(),match=text.match(/CPU timings only · (\d+) frames/);return text.startsWith(mode.toUpperCase()+' ·')&&match?Number(match[1]):0},{timeout:45000}).toBeGreaterThanOrEqual(12);
   const text=await panel.textContent();
   for(const label of ['Frame','Simulation','Render CPU','HUD / audio / weather'])expect(text).toContain(label);
   expect(text).not.toMatch(/NaN|Infinity/);
   if(mode==='3d')expect(text).toContain('Draw calls');
   console.log('FF15.7i browser rendering '+JSON.stringify({mode,state:await state(),diagnostics:text}));
  }finally{await page.locator('#diagnostics-toggle').click()}
 };
 await sample('2d');
 await page.screenshot({path:'browser-artifacts/authored-training-2d.png'});
 await page.locator('#view').click();await expect(page.locator('#world canvas')).toBeVisible();
 await expect.poll(async()=>(await state()).mode).toBe('3d');expect((await state()).contained).toBe(true);
 await sample('3d');
 await page.screenshot({path:'browser-artifacts/authored-training-3d.png'});
 await page.locator('#pause').click();const time=(await state()).time;await page.waitForTimeout(350);expect((await state()).time).toBe(time);
 await page.locator('#resume-overlay').click();await page.locator('#pause').click();await page.locator('#menu').click();
 await expect(page.locator('#title')).toBeVisible();await page.locator('#resume').click();
 await expect(page.locator('html')).toHaveAttribute('data-road-mode','authored');expect(errors).toEqual([]);
});

for(const [suffix,expected] of [['','authored'],['?authored=0','authored'],['?authored=1','authored']])test('training campaign authored road compatibility: '+(suffix||'default'),async({page})=>{const errors=monitor(page);await page.goto(url+suffix);await page.locator('#how-to').click();await page.getByRole('button',{name:'Start Training Circuit'}).click();await expect(page.locator('html')).toHaveAttribute('data-road-mode',expected);await expect(page.locator('#hud-stage')).toHaveText('Training Circuit');expect(errors).toEqual([])});

test('authored rendering scales across fixed population tiers without progression',async({page})=>{
 test.setTimeout(process.env.WRECKONING_RENDER_ACCEPTANCE==='1'?1080000:420000);
 const errors=monitor(page);await page.setViewportSize({width:1280,height:720});
 // Inject only into the test browser's module response. Nothing is exposed in the published game.
 let injected=false;
 await page.route(u=>u.pathname.endsWith('/car-survivors/main.mjs'),async route=>{
  const response=await route.fetch(),source=await response.text();
  await route.fulfill({response,body:source+'\n'+fixtureHook});injected=true;
 });
 await page.goto(url+'?authored=1');
 await expect(page.locator('#view')).toHaveText('2D');
 await page.locator('#how-to').click();await page.getByRole('button',{name:'Start Training Circuit'}).click();
 expect(injected,'Versioned main module intercepted').toBe(true);
 await expect.poll(()=>page.evaluate(()=>typeof window.__wreckoningRenderFixture)).toBe('function');
 for(const mode of ['3d','2d']){
  if(mode==='2d'){await page.locator('#view').click();await expect(page.locator('#flat')).toBeVisible()}
  for(const count of [25,100,200,350,362]){
   const fixture=await page.evaluate(n=>window.__wreckoningRenderFixture(n),count);
   expect(fixture.total).toBe(count);expect(fixture.visible).toBeGreaterThan(0);
   await expect.poll(async()=>page.evaluate(()=>window.__wreckoningRenderSample()?.samples||0),{timeout:25000}).toBeGreaterThanOrEqual(8);
   const q=await page.evaluate(()=>window.__wreckoningRenderSample());
   expect(q.mode).toBe(mode);expect(q.samples).toBeGreaterThanOrEqual(8);
   for(const key of ['frame','render','simulation','interface'])expect(Number.isFinite(q[key])).toBe(true);
   expect(q.graphics.vehicleInstances).toBeGreaterThan(0);expect(q.graphics.vehicleInstances).toBeLessThanOrEqual(count);if(count>=200)expect(q.graphics.vehicleInstances).toBeLessThan(count);
   if(count===25)expect(q.graphics.vehicleInstances).toBe(count);
   if(mode==='3d'){expect(q.graphics.calls).toBeGreaterThan(0);expect(q.graphics.triangles).toBeGreaterThan(0)}
   console.log('FF15.7k fixed population rendering '+JSON.stringify({...fixture,...q}));
  }
  const roster=await page.evaluate(()=>window.__wreckoningRenderFixture(65,"gridlock",true));
  expect(roster.total).toBe(65);
  await expect.poll(async()=>await page.evaluate(()=>window.__wreckoningRenderSample()?.graphics?.enemySignalInstances||0),{timeout:45000}).toBeGreaterThan(0);
  expect(await page.evaluate(()=>window.__wreckoningRenderSample().graphics.enemySignalInstances)).toBeLessThanOrEqual(362*4);
  await page.screenshot({path:'browser-artifacts/enemy-roster-'+mode+'.png'});
  await page.evaluate(()=>window.__wreckoningRenderFixture(362));
  const effects=await page.evaluate(()=>window.__wreckoningRenderEffects());
  expect(effects.shots).toBe(600);expect(effects.drops).toBe(400);expect(effects.fuel).toBe(640);expect(effects.pyro).toBe(384);expect(effects.combat).toBe(128);
  await expect.poll(()=>page.evaluate(()=>window.__wreckoningRenderSample()?.samples||0),{timeout:30000}).toBeGreaterThanOrEqual(8);
  const q=await page.evaluate(()=>window.__wreckoningRenderSample());
  expect(q.mode).toBe(mode);expect(q.steps).toBe(0);expect(Number.isFinite(q.render)).toBe(true);
  for(const [key,limit] of [['shotInstances',effects.shots],['xpInstances',effects.drops],['pyroInstances',effects.pyro]]){expect(q.graphics[key]).toBeGreaterThan(0);expect(q.graphics[key]).toBeLessThan(limit)}
  expect(q.graphics.combatSegments).toBeGreaterThan(0);
  console.log('FF15.7o fixed combat rendering '+JSON.stringify({...effects,...q}));
  const priority=await page.evaluate(()=>window.__wreckoningPriorityEffects());
  expect(priority.events).toBe(256);expect(priority.kinds).toContain('siege-target');expect(priority.kinds).toContain('road-hammer');
  await expect.poll(()=>page.evaluate(()=>window.__wreckoningRenderSample()?.samples||0),{timeout:30000}).toBeGreaterThanOrEqual(3);
  const priorityGraphics=await page.evaluate(()=>window.__wreckoningRenderSample().graphics);
  expect(priorityGraphics.combatSegments).toBeGreaterThan(0);expect(priorityGraphics.combatSegments).toBeLessThanOrEqual(4096);
  for(const edge of ['left','right']){
   const fixture=await page.evaluate(edge=>window.__wreckoningRenderEdge(edge),edge);
   expect(fixture.originOutside).toBe(true);expect(fixture.endInside).toBe(true);
   await expect.poll(()=>page.evaluate(()=>window.__wreckoningRenderSample()?.samples||0),{timeout:30000}).toBeGreaterThanOrEqual(3);
   const graphics=await page.evaluate(()=>window.__wreckoningRenderSample().graphics);
   expect(graphics.shotInstances).toBe(1);expect(graphics.xpInstances).toBe(1);expect(graphics.pyroInstances).toBe(1);expect(graphics.combatSegments).toBeGreaterThan(0);
   console.log('FF15.7q viewport edge '+JSON.stringify({mode,edge,...fixture,...graphics}));
  }
 }

 if(process.env.WRECKONING_RENDER_ACCEPTANCE==='1'){
 // Final acceptance: same dense combat scene on every authored map and viewport.
 // Keep the frame count small; this is a submission/resource contract, not a hardware FPS gate.
 for(const viewport of [{width:1280,height:720},{width:390,height:844}]){
  await page.setViewportSize(viewport);
  for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
   for(const mode of ['2d','3d']){
    const fixture=await page.evaluate(async ({stage,mode})=>{await window.__wreckoningFixtureMode(mode);return window.__wreckoningRenderFixture(362,stage)}, {stage,mode});
    expect(fixture.total).toBe(362);
    const effects=await page.evaluate(()=>window.__wreckoningRenderEffects());
    await expect.poll(()=>page.evaluate(()=>window.__wreckoningRenderSample()?.samples||0),{timeout:30000}).toBeGreaterThanOrEqual(3);
    const q=await page.evaluate(()=>window.__wreckoningRenderSample());
    expect(q.mode).toBe(mode);expect(q.steps).toBe(0);expect(q.graphics.vehicleInstances).toBeGreaterThan(0);expect(q.graphics.vehicleInstances).toBeLessThanOrEqual(362);
    for(const [key,limit] of [['shotInstances',effects.shots],['xpInstances',effects.drops],['pyroInstances',effects.pyro]]){expect(q.graphics[key]).toBeGreaterThan(0);expect(q.graphics[key]).toBeLessThanOrEqual(limit)}
    for(const key of ['frame','render','simulation','interface'])expect(Number.isFinite(q[key])).toBe(true);
    if(mode==='3d'){expect(q.graphics.calls).toBeGreaterThan(0);expect(q.graphics.triangles).toBeGreaterThan(0)}
    console.log('FF15.8h.5 all-map rendering '+JSON.stringify({stage,viewport,...fixture,...effects,...q}));
   }
  }
 }
 await page.setViewportSize({width:1280,height:720});
 }
 await page.evaluate(()=>window.__wreckoningResourceProbe());
 const baselines=new Map();
 for(let cycle=0;cycle<3;cycle++){
  for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final','title']){
   await page.evaluate(stage=>window.__wreckoningResourceStage(stage),stage);
   await expect.poll(()=>page.evaluate(()=>window.__wreckoningRenderSample()?.samples||0),{timeout:30000}).toBeGreaterThanOrEqual(3);
   const q=await page.evaluate(()=>window.__wreckoningResourceSnapshot());
   expect(q.canvases).toBe(1);expect(q.mode).toBe('3d');if(stage==='title')expect(q.titleAuthored).toBe(true);expect(q.geometries).toBeGreaterThan(0);expect(q.textures).toBeGreaterThan(0);
   if(cycle===1)baselines.set(stage,q);
   if(cycle===2){expect(q.geometries).toBeLessThanOrEqual(baselines.get(stage).geometries);expect(q.textures).toBeLessThanOrEqual(baselines.get(stage).textures)}
   console.log('FF15.7s resource lifecycle '+JSON.stringify({cycle,stage,...q}));
  }
 }
 // Capture each environment in both views, with the real authored scenery and HUD.
 if(process.env.WRECKONING_RENDER_ACCEPTANCE==='1'){
  for(const stage of ['dead-end','scrap-city','terminal','gridlock','training','final']){
   await page.evaluate(stage=>window.__wreckoningResourceStage(stage),stage);
   for(const mode of ['3d','2d']){
    await page.evaluate(mode=>window.__wreckoningFixtureMode(mode),mode);
    await expect.poll(()=>page.evaluate(()=>window.__wreckoningRenderSample()?.samples||0),{timeout:30000}).toBeGreaterThanOrEqual(3);
    const q=await page.evaluate(()=>window.__wreckoningPresentationSnapshot());
    expect(q.stage).toBe(stage);expect(q.mode).toBe(mode);expect(q.contained).toBe(true);
    expect(q.buildings).toBeGreaterThan(0);expect(q.lamps).toBeGreaterThan(0);expect(q.patches).toBeGreaterThan(0);
    expect(q.hazards).toBeGreaterThanOrEqual(0);expect(q.visibleMist).toBeGreaterThan(0);expect(q.visibleMist).toBeLessThanOrEqual(96);
    await page.screenshot({path:'browser-artifacts/acceptance-'+stage+'-'+mode+'.png'});
    console.log('FF15.8h.6 presentation '+JSON.stringify(q));
   }
  }
 }
 const resources=await page.evaluate(()=>window.__wreckoningResourceSnapshot());
 expect(resources.disposedInstances).toBeGreaterThanOrEqual(15*7);
 expect(errors).toEqual([]);
});
const fixtureHook = [
 'window.__wreckoningFixtureMode=async requested=>{await setMode(requested);sampler.reset();diagnosticsLast=0};',
 'window.__wreckoningRenderFixture=async (count,stage="gridlock",specialists=false)=>{',
 ' const {createRoadSpawnCandidates,roadSpawnView,roadSpawnVisible}=await import("./road-spawn.mjs");',
 ' const {vehicleClearance}=await import("./vehicle-drive.mjs");',
 ' const {enemyTypes}=await import("./director.mjs");',
 ' const {VEHICLE_SCALE}=await import("./driving.mjs");',
 ' s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true,environment:true});',
 ' activeRun=false;paused=true;tutorial=null;s.started=true;s.time=1440;',
 ' authoredCamera=campaignCamera(s);authoredCameraRun=s;',
 ' const road=s.roadSession.road,p=s.p,points=createRoadSpawnCandidates(road),kinds=specialists?Object.keys(enemyTypes):["car","bike","truck","interceptor"];',
 ' points.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));',
 ' for(let i=0;i<count;i++){const kind=kinds[i%kinds.length],d=enemyTypes[kind],size=d.size*VEHICLE_SCALE,margin=vehicleClearance({kind,size});',
 ' const q=points.find(q=>Math.hypot(q.x-p.x,q.z-p.z)>margin+vehicleClearance(p)+2&&road.contains(q,margin)&&s.enemies.every(e=>Math.hypot(q.x-e.x,q.z-e.z)>margin+vehicleClearance(e)));',
 ' if(!q)throw Error("Fixture capacity "+i);',
 ' s.enemies.push({kind,x:q.x,z:q.z,size,hp:d.hp,maxHP:d.hp,velocity:0,yaw:Math.atan2(p.x-q.x,p.z-q.z),speed:d.speed,trafficId:i+1});}',
 ' const view=roadSpawnView(authoredCamera,w,h,mode);',
 ' diagnosticsOn=true;sampler.reset();diagnosticsLast=0;',
 ' return {total:s.enemies.length,visible:s.enemies.filter(e=>roadSpawnVisible(view,e,vehicleClearance(e),0)).length};',
 '};',
 'window.__wreckoningRenderEffects=async()=>{',
 ' const {burstParticles}=await import("./pyro.mjs");',
 ' const {emitFX}=await import("./combat-vfx.mjs");',
 ' const points=s.enemies;const point=i=>points[(i*37)%points.length];',
 ' s.shots=Array.from({length:600},(_,i)=>{const p=point(i),a=i*2.399;return {x:p.x,z:p.z,vx:Math.cos(a)*18,vz:Math.sin(a)*18,kind:["gun","rocket","ricochet","saw"][i%4],life:1,totalLife:2}});',
 ' s.drops=Array.from({length:400},(_,i)=>{const p=point(i);return {x:p.x+.25,z:p.z+.25,value:[1,5,20][i%3]}});',
 ' s.fuelTrails=Array.from({length:640},(_,i)=>{const p=point(i);return {x:p.x,z:p.z,source:"fuel",life:3,total:6,radius:1.5,damage:2,burnDamage:1,burnDuration:2}});',
 ' s.pyro=[];for(let i=0;i<22;i++){const p=point(i*11);burstParticles(s,p.x,p.z,3,"wreck")};for(const p of s.pyro)p.life=p.total*.6;',
 ' s.combatFX=[];for(let i=0;i<128;i++){const p=point(i);emitFX(s,"tesla",p.x,p.z,{shape:"beam",angle:i*2.399,radius:6,life:.22,width:.2})};for(const p of s.combatFX)p.life=p.total*.6;',
 ' s.zones=Array.from({length:24},(_,i)=>{const p=point(i*7);return {x:p.x,z:p.z,kind:"oil",radius:3,life:3,total:6}});',
 ' s.sentries=Array.from({length:12},(_,i)=>{const p=point(i*13);return {x:p.x,z:p.z,source:"sentry",life:4,radius:13,yaw:i, deployedAt:s.time-1}});',
 ' sampler.reset();diagnosticsLast=0;',
 ' return {shots:s.shots.length,drops:s.drops.length,fuel:s.fuelTrails.length,pyro:s.pyro.length,combat:s.combatFX.length,zones:s.zones.length,sentries:s.sentries.length,total:s.enemies.length};',
 '};',
 'window.__wreckoningPriorityEffects=async()=>{',
 ' const {emitFX,COMBAT_FX_CAP,combatRenderSegments}=await import("./combat-vfx.mjs");',
 ' s.combatFX=[];for(let i=0;i<COMBAT_FX_CAP;i++)emitFX(s,"tesla",s.p.x+Math.cos(i)*8,s.p.z+Math.sin(i)*8,{shape:"burst",radius:3,life:1});',
 ' emitFX(s,"siege-target",s.p.x+3,s.p.z,{shape:"burst",radius:4,life:1});emitFX(s,"road-hammer",s.p.x-2,s.p.z+3,{shape:"line",radius:4,life:1});',
 ' sampler.reset();diagnosticsLast=0;return {events:s.combatFX.length,kinds:[...new Set(combatRenderSegments(s).map(q=>q.kind))]};',
 '};',
 'window.__wreckoningRenderEdge=async edge=>{',
 ' const {roadCameraWorld}=await import("./road-camera.mjs");',
 ' const {roadSpawnView,roadSpawnVisible}=await import("./road-spawn.mjs");',
 ' const {emitFX}=await import("./combat-vfx.mjs");',
 ' const view=roadSpawnView(authoredCamera,w,h,mode),sign=edge==="left"?-1:1;',
 ' const at=u=>roadCameraWorld(authoredCamera,sign*u,0);',
 ' const visible=u=>roadSpawnVisible(view,at(u),0,0);',
 ' let lo=0,hi=200;for(let i=0;i<30;i++){const mid=(lo+hi)/2;if(visible(mid))lo=mid;else hi=mid}',
 ' const origin=at(hi+3),end=at(0),far=at(hi+100),center=at(0);',
 ' s.shots=[{...center,vx:10,vz:0,kind:"rocket",life:1,totalLife:2},{...far,vx:10,vz:0,kind:"rocket",life:1,totalLife:2}];',
 ' s.drops=[{...center,value:20},{...far,value:20}];',
 ' s.pyro=[{...center,y:.5,type:"smoke",size:1,life:1,total:2,yaw:0},{...far,y:.5,type:"smoke",size:1,life:1,total:2,yaw:0}];',
 ' s.combatFX=[];emitFX(s,"tesla",origin.x,origin.z,{shape:"beam",angle:Math.atan2(end.z-origin.z,end.x-origin.x),radius:Math.hypot(end.x-origin.x,end.z-origin.z),life:.22,width:.2});',
 ' s.fuelTrails=[];s.zones=[];s.sentries=[];sampler.reset();diagnosticsLast=0;',
 ' return {originOutside:!visible(hi+3),endInside:visible(0),beamLength:Math.hypot(end.x-origin.x,end.z-origin.z)};',
 '};',
 'window.__wreckoningResourceProbe=async()=>{',
 ' const T=await import("three");const dispose=T.InstancedMesh.prototype.dispose;window.__wreckoningDisposedInstances=0;',
 ' T.InstancedMesh.prototype.dispose=function(){window.__wreckoningDisposedInstances++;return dispose.call(this)};',
 ' await setMode("3d");',
 '};',
 'window.__wreckoningResourceStage=async stage=>{',
 ' if(stage==="title"){showMenu()}else{',
 ' s=create(123,null,{},rulesFor(stage),{authoredRoad:true,manualEncounters:true,environment:true});activeRun=false;tutorial=null;hideMenu();paused=true;s.started=true;authoredCamera=campaignCamera(s);authoredCameraRun=s;',
 ' }',
 ' await setMode("2d");await setMode("3d");sampler.reset();diagnosticsLast=0;',
 '};',
 'window.__wreckoningResourceSnapshot=()=>({...three.diagnostics(),mode,canvases:world.querySelectorAll("canvas").length,disposedInstances:window.__wreckoningDisposedInstances,titleAuthored:!!titleDemo?.roadSession});',
 'window.__wreckoningPresentationSnapshot=async()=>{',
 ' const {authoredScenery}=await import("./road-scenery.mjs");const {groundMist}=await import("./night.mjs");const {vehicleClearance}=await import("./vehicle-drive.mjs");',
 ' const road=s.roadSession.road,q=authoredScenery(road),p=s.p;',
 ' return {stage:s.rules.stage,mode,contained:road.contains(p,vehicleClearance(p)),buildings:q.buildings.length,trees:q.trees.length,lamps:q.lamps.length,benches:q.benches.length,patches:q.patches.length,hazards:s.hazards.length,potholes:s.roadObstacles.length,props:s.props.length,visibleMist:groundMist(s.rules.stage,s.time,p.x,p.z).filter(q=>q.alpha>=.03).length};',
 '};',
 'window.__wreckoningRenderSample=()=>{const q=sampler.summary();return q?{...q,mode,graphics:mode==="3d"?three.diagnostics():{vehicleInstances:flatVehicleInstances,enemySignalInstances:flatEnemySignals,shotInstances:flatShotInstances,xpInstances:flatXPInstances,pyroInstances:flatPyroInstances,combatSegments:flatCombatSegments}}:null};'
].join('\n');

for(const [width,height,count,touch,columns] of [[1280,720,3,false,3],[1280,720,4,false,2],[1024,600,4,false,2],[390,844,4,true,1],[320,568,3,true,1],[844,390,4,true,2]]){
 test('upgrade selection '+width+'x'+height+' '+count+' cards',async({browser})=>{
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
  try{
   const page=await context.newPage(),errors=monitor(page);
   await page.route(url+'upgrade-fixture.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="style.css"><section id="upgrades" role="dialog" hidden></section>'}));
   await page.goto(url+'upgrade-fixture.html');
   await page.evaluate(async count=>{
    const {renderUpgradePanel}=await import('./upgrade-panel.mjs'),{createCampaignFixture}=await import('./test-campaign-fixture.mjs'),{choose,reroll,skip,banish}=await import('./upgrades.mjs');
    const s=createCampaignFixture();s.level=30;s.tokens={reroll:2,skip:2,banish:2};s.weapons=[{id:'weapon-machine-gun',rank:8},{id:'weapon-tesla-strike',rank:8},{id:'weapon-crossfire',rank:8},{id:'road-hammer',rank:6}];s.ranks={'weapon-machine-gun':8,'equipment-velocity-kit':4,'weapon-tesla-strike':8,'weapon-crossfire':8,amount:4,'road-hammer':6};s.pending=count===4?['amount','road-hammer','velocity','repair']:['amount','road-hammer','velocity'];window.upgradeFixture=s;
    const render=()=>renderUpgradePanel(document.querySelector('#upgrades'),s,(action,id)=>{({choose,reroll,skip,banish}[action])(s,id);render()});window.renderUpgradeFixture=render;render()
   },count);
   await expect(page.locator('.upgrade-option')).toHaveCount(count);
   const g=await page.evaluate(()=>{const p=document.querySelector('#upgrades'),grid=document.querySelector('.upgrade-choices'),a=document.querySelector('.upgrade-actions');return {top:p.getBoundingClientRect().top,bottom:p.getBoundingClientRect().bottom,columns:getComputedStyle(grid).gridTemplateColumns.split(' ').length,width:grid.clientWidth,scrollWidth:grid.scrollWidth,height:grid.clientHeight,scrollHeight:grid.scrollHeight,actionBottom:a.getBoundingClientRect().bottom,windowHeight:innerHeight,bodyWidth:document.documentElement.scrollWidth,windowWidth:innerWidth}});
   expect(g.columns).toBe(columns);expect(g.top).toBeGreaterThanOrEqual(0);expect(g.bottom).toBeLessThanOrEqual(g.windowHeight+1);expect(g.actionBottom).toBeLessThanOrEqual(g.windowHeight+1);expect(g.scrollWidth).toBeLessThanOrEqual(g.width+1);expect(g.bodyWidth).toBeLessThanOrEqual(g.windowWidth+1);
   if(width===1280)expect(g.scrollHeight).toBeLessThanOrEqual(g.height+1);
   const info=page.locator('.upgrade-info').first(),card=page.locator('.upgrade-card').first(),tip=page.locator('#game-tooltip');
   await expect(card.locator('.upgrade-rank-badge')).toHaveText('5');await expect(info).toBeVisible();
   if(!touch){
    await card.hover({position:{x:20,y:22}});await expect(tip).toBeVisible();
    const first=await tip.boundingBox(),box=await card.boundingBox();await page.mouse.move(box.x+30,box.y+35);expect(await tip.boundingBox()).toEqual(first);
    await page.mouse.move(0,0);await expect(tip).toBeHidden();
    await info.focus();await expect(tip).toBeVisible();await page.keyboard.press('Enter')
   }else await info.tap();
   await expect(tip).toHaveClass(/pinned/);expect(await tip.locator('.tooltip-recipe').count()).toBeGreaterThanOrEqual(2);
   expect(await tip.locator('.result-icon svg').count()).toBeGreaterThanOrEqual(2);expect(await tip.locator('.recipe-ingredient .ingredient-icon svg').count()).toBeGreaterThanOrEqual(4);
   const bounds=await tip.boundingBox();expect(bounds.x).toBeGreaterThanOrEqual(7);expect(bounds.y).toBeGreaterThanOrEqual(7);expect(bounds.x+bounds.width).toBeLessThanOrEqual(g.windowWidth-7);expect(bounds.y+bounds.height).toBeLessThanOrEqual(g.windowHeight-7);
   await tip.getByRole('button',{name:'Close details'}).click();await expect(tip).toBeHidden();
   const banish=page.getByRole('button',{name:'Banish (2)',exact:true});await banish.click();await expect(page.getByRole('button',{name:'Cancel banish'})).toHaveAttribute('aria-pressed','true');
   if(count===4)await expect(page.getByRole('button',{name:'Banish Repair Kit',exact:true})).toBeDisabled();
   await page.getByRole('button',{name:'Cancel banish'}).click();expect(await page.evaluate(()=>upgradeFixture.tokens.banish)).toBe(2);
   await banish.click();await page.locator('.banish-mode .upgrade-card').first().click();
   expect(await page.evaluate(()=>[upgradeFixture.tokens.banish,upgradeFixture.banned.includes('amount')])).toEqual([1,true]);await expect(page.locator('#upgrades')).toBeHidden();expect(errors).toEqual([])
  }finally{await context.close()}
 })
}

test('enemy field guide shares all thirteen vehicle identities',async({page})=>{const errors=monitor(page);await page.goto(url);await page.locator('#how-to').click();await page.locator('.enemy-guide summary').click();await expect(page.locator('.enemy-guide-row')).toHaveCount(13);await expect(page.locator('.enemy-guide-row canvas')).toHaveCount(13);await expect(page.getByText('Purple radar rack.',{exact:false})).toBeVisible();expect(errors).toEqual([])});

test('QA menus: deliberate hold, normal clicks, apply, cancel and responsive bounds',async({page})=>{
 test.setTimeout(90000);const errors=monitor(page);
 await page.setViewportSize({width:1280,height:720});await page.goto(url);
 const dialog=page.locator('dialog.qa-dialog');
 async function hold(selector){const box=await page.locator(selector).boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.waitForTimeout(10200);await page.mouse.up();await expect(dialog).toBeVisible()}
 await page.locator('#home').click();await expect(dialog).toBeHidden();
 await hold('#home');await expect(dialog.getByRole('heading')).toHaveText('Progression cheat menu');
 await dialog.getByRole('button',{name:'Unlock all content and vehicles'}).click();
 await dialog.getByRole('button',{name:'Max garage'}).click();
 await dialog.getByRole('button',{name:'Add 100,000 Scrap'}).click();
 await dialog.getByRole('button',{name:'Apply changes'}).click();await expect(dialog).toBeHidden();
 const p=await page.evaluate(()=>JSON.parse(localStorage.getItem('wreckoning.profile.v1')));expect(p.scrap).toBe(100000);expect(p.best).toBe(1800);expect(p.owned.length).toBeGreaterThan(40);
 await page.locator('#start').click();await expect(page.locator('#title')).toBeHidden();
 await hold('#menu');await expect(dialog.getByRole('heading')).toHaveText('Run cheat menu');
 const number=label=>dialog.getByText(label,{exact:true}).locator('..').locator('input');
 await number('Elapsed level seconds').fill('299');await number('Player level').fill('30');
 await dialog.getByLabel('weapons slot 1',{exact:true}).selectOption('gun-nest');await dialog.getByLabel('weapons slot 1 rank',{exact:true}).fill('8');
 await dialog.getByRole('button',{name:'Apply changes'}).click();await expect(dialog).toBeHidden();
 await expect(page.locator('#hud-level')).toHaveText('LV 30');await expect(page.locator('#title')).toBeHidden();
 await expect(page.locator('#hud-weapons').getByLabel('War Convoy · Rank 8')).toBeVisible();
 await page.locator('#menu').click();await expect(page.locator('#title')).toBeVisible();
 await page.setViewportSize({width:390,height:844});await page.locator('#home').focus();await page.keyboard.down('Space');await page.waitForTimeout(10200);await page.keyboard.up('Space');
 await expect(dialog).toBeVisible();const box=await dialog.boundingBox();expect(box.x).toBeGreaterThanOrEqual(0);expect(box.y).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(391);expect(box.y+box.height).toBeLessThanOrEqual(845);
 await dialog.getByRole('button',{name:'Add 100,000 Scrap'}).click();await page.keyboard.press('Escape');await expect(dialog).toBeHidden();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('wreckoning.profile.v1')).scrap)).toBe(100000);expect(errors).toEqual([]);
});

