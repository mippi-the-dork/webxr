import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.SCOOP_LOOP_URL||'http://127.0.0.1:8765/ice-cream-park/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 for(const [name,viewport,query] of [
  ['desktop 3D',{width:1440,height:900},''],
  ['ultrawide 3D',{width:2560,height:976},''],
  ['mobile 2D',{width:390,height:844},'?view=2d'],
  ['short landscape 2D',{width:844,height:390},'?view=2d']
 ]){
  const context=await browser.newContext({viewport});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('startup failed'))errors.push(m.text());});
  try{
   // Delay the entry module to inspect the initial HTML before game initialization.
   let releaseBoot;const bootGate=new Promise(resolve=>{releaseBoot=resolve;});
   await page.route('**/main.mjs?*',async route=>{await bootGate;await route.continue();});
   try{
    await page.goto(base+query,{waitUntil:'commit'});
    await page.locator('#top-hud').waitFor({state:'attached'});
    assert.ok(await page.locator('body').evaluate(el=>el.classList.contains('booting')));
    assert.equal(await page.locator('#top-hud').isVisible(),false,'no initial gameplay HUD flash');
    assert.equal(await page.locator('#view').isVisible(),false,'no initial gameplay canvas flash');
   }finally{releaseBoot();}

   await page.locator('#title-screen').waitFor({state:'visible',timeout:20000});
   if(name==='desktop 3D'){
    const lifetime=await page.evaluate(async()=>{
     const T=await import('three');
     const {ModelBank,releaseModelNode}=await import('./asset-models.mjs?v=resource-repair-20261214');
     const geometry=new T.BoxGeometry(1,2,1),material=new T.MeshStandardMaterial();
     const template=new T.Group(),mesh=new T.Mesh(geometry,material);
     mesh.name='Fruit signage and details';template.add(mesh);
     const parent=new T.Group();let loads=0,sharedDisposed=0,ownedDisposed=0,ownedCreated=0,errors=0;
     geometry.addEventListener('dispose',()=>sharedDisposed++);
     material.addEventListener('dispose',()=>sharedDisposed++);
     const bank=new ModelBank({files:{'cart/mango':'test.glb'},loader:{async loadAsync(){loads++;return {scene:template};}},onError:()=>errors++});
     function watch(copy){copy.traverse(o=>{if(o.userData.parkOwnedGeometry){ownedCreated++;o.geometry.addEventListener('dispose',()=>ownedDisposed++);}if(o.isMesh&&o.material.userData.parkOwnedMaterial){ownedCreated++;o.material.addEventListener('dispose',()=>ownedDisposed++);}});}
     function release(slot){const seen=new Set();slot.group.traverse(o=>releaseModelNode(o,seen));slot.group.removeFromParent();}
     for(let i=0;i<100;i++){
      const fail=i%2===0;
      const slot=bank.mount('cart/mango',parent,()=>new T.Group(),{mutable:true,onAttach:copy=>{watch(copy);if(fail)throw Error('intentional attachment failure');}});
      const ready=await slot.ready;
      if(ready===fail)throw Error('unexpected attachment outcome');
      release(slot);
     }
     // Cancel a pending load before it resolves; it must not mount afterward.
     let finish;
     const lateBank=new ModelBank({files:{'cart/mango':'test.glb'},loader:{loadAsync(){return new Promise(resolve=>{finish=resolve;});}}});
     const late=lateBank.mount('cart/mango',parent,()=>new T.Group());
     await Promise.resolve();release(late);finish({scene:template});
     const lateReady=await late.ready;
     const result={loads,ownedCreated,ownedDisposed,sharedDisposed,errors,remaining:parent.children.length,lateReady,lateChildren:late.group.children.length};
     geometry.dispose();material.dispose();return result;
    });
    assert.deepEqual(lifetime,{loads:1,ownedCreated:200,ownedDisposed:200,sharedDisposed:0,errors:50,remaining:0,lateReady:false,lateChildren:0});
    console.log('Model lifetime audit:',JSON.stringify(lifetime));
   }
   if(name==='desktop 3D'){
    // Decode actual deployed-format recordings, one at a time, rather than
    // retaining seven large PCM buffers. OfflineAudioContext needs no gesture.
    const decoded=await page.evaluate(async()=>{
     const {usableSoundtrackDuration}=await import('./soundtrack-duration.mjs?v=1');
     const ctx=new OfflineAudioContext(1,1,44100),results=[];
     for(let track=1;track<=7;track++){
      const stem='./assets/music/Scoop_Loop_Arrangement_'+String(track).padStart(2,'0');
      let accepted=null;const failures=[];
      for(const ext of ['ogg','mp3']){
       try{
        const response=await fetch(stem+'.'+ext);
        if(!response.ok)throw Error('HTTP '+response.status);
        const audio=await ctx.decodeAudioData(await response.arrayBuffer());
        if(!usableSoundtrackDuration(audio.duration,128))throw Error('duration '+audio.duration);
        accepted={track,ext,duration:audio.duration,channels:audio.numberOfChannels};break;
       }catch(error){failures.push(ext+': '+error.message);}
      }
      results.push(accepted||{track,failures});
     }
     return results;
    });
    console.log('Decoded soundtrack audit:',JSON.stringify(decoded));
    assert.equal(decoded.length,7);
    assert.ok(decoded.every(r=>r.ext&&r.channels>0),'every soundtrack has a decodable normal-speed recording');
   }

   await page.locator('#title-play').waitFor({state:'visible'});
   assert.equal(await page.locator('#title-play').evaluate(el=>el===document.activeElement),false,'Continue is not automatically focused');
   assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('booting')),false,'startup concealment released');
   assert.ok(await page.locator('#palette [data-type]').count()>0,'palette initialized');
   assert.ok(await page.locator('#wave').textContent(),'order ticket initialized');
   assert.ok(await page.locator('.title-brand img').evaluate(i=>i.complete&&i.naturalWidth>0),'logo loaded');
   await page.locator('#title-park[data-ready="true"]').waitFor({timeout:15000});
   assert.equal(await page.locator('#title-park').getAttribute('data-renderer'),'3d','WebGL title presentation');
   assert.equal(await page.locator('#title-park').getAttribute('data-fit'),'true','complete park volume inside camera frame');
   assert.ok(await page.locator('#title-meter').isVisible(),'campaign meter visible');
   assert.match(await page.locator('#title-creator-note').textContent(),/Complete the campaign/);
   const layout=await page.evaluate(()=>{const a=document.querySelector('.title-card').getBoundingClientRect(),b=document.querySelector('.title-showcase').getBoundingClientRect();return {overlap:a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top,game:getComputedStyle(document.querySelector('#view')).visibility};});
   assert.equal(layout.overlap,false,'menu and park do not overlap');assert.equal(layout.game,'hidden','campaign canvas hidden');
   // Opening or closing title submenus must not replace the animated title park.
   await page.locator('#title-park').evaluate(el=>window.__titleCanvas=el);
   for(const [id,heading] of [['title-orders','Choose Order'],['title-practice','Practice parks'],['title-community','Community parks']]){
    await page.locator('#'+id).click();
    await page.locator('#dialog').waitFor({state:'visible'});
    assert.equal(await page.locator('#dialog-title').textContent(),heading);
    assert.ok(await page.locator('#title-screen').isVisible(),'title remains visible');
    assert.equal(await page.locator('#top-hud').isVisible(),false,'game HUD stays hidden');
    assert.equal(await page.locator('#view').isVisible(),false,'game canvas stays hidden');
    assert.ok(await page.locator('#title-park').evaluate(el=>el===window.__titleCanvas),'presentation is not remounted');
    // Exercise the real modal focus trap on every supported viewport.
    const modal=page.locator('#dialog');
    const focusables=modal.locator('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),a[href]').filter({visible:true});
    assert.ok(await focusables.count()>0,'modal has reachable controls');
    await focusables.last().focus();
    await page.keyboard.press('Tab');
    assert.ok(await focusables.first().evaluate(el=>el===document.activeElement),'Tab wraps inside modal');
    await page.keyboard.press('Shift+Tab');
    assert.ok(await focusables.last().evaluate(el=>el===document.activeElement),'Shift+Tab wraps inside modal');
    const bounds=await modal.boundingBox();
    assert.ok(bounds&&bounds.x>=-1&&bounds.y>=-1&&bounds.x+bounds.width<=viewport.width+1&&bounds.y+bounds.height<=viewport.height+1,'modal fits viewport');
    await page.locator('#closeHelp').click();
    await page.locator('#dialog').waitFor({state:'hidden'});
    assert.ok(await page.locator('#title-screen').isVisible());
    assert.ok(await page.locator('#title-park').evaluate(el=>el===window.__titleCanvas));
    assert.ok(await page.locator('#'+id).evaluate(el=>el===document.activeElement),'modal restores focus to invoking control');
   }
   await page.locator('#title-play').click();
   await page.locator('#guided-overlay').waitFor({state:'visible',timeout:10000});
   assert.match(await page.locator('#guided-title').textContent(),/Read the order/);
   await page.locator('#guided-next').click();
   await page.locator('#palette [data-type="mango"]').focus();
   await page.keyboard.press('Enter');
   await page.waitForFunction(()=>document.querySelector('#guided-title')?.textContent==='Build here');
   // Repeated Enter must not commit a placement, even when the correct tile is selected.
   const view=page.locator('#view');
   await view.focus();
   await view.dispatchEvent('keydown',{key:'Enter',code:'Enter',repeat:true,bubbles:true,cancelable:true});
   assert.equal(await page.locator('#guided-title').textContent(),'Build here','repeated Enter does not place a stand');
   // Use an actual browser pointer gesture; fake pointer IDs cannot own capture.
   const bounds=await view.boundingBox();
   await page.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2);
   await page.mouse.down();
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
   await page.mouse.up();
   assert.equal(await page.locator('#guided-title').textContent(),'Build here','interrupted gesture cannot advance placement');
   // Complete the first guided lesson through the public UI, not a simulation shortcut.
   await view.press('Enter');
   await page.waitForFunction(()=>document.querySelector('#guided-title')?.textContent==='Watch the four beats');
   await page.locator('#guided-next').click();
   await page.waitForFunction(()=>document.querySelector('#guided-title')?.textContent==='This is the stand’s reach');
   await page.locator('#guided-next').click();
   await page.waitForFunction(()=>document.querySelector('#guided-title')?.textContent==='Start the order');
   await page.locator('#start').click();
   await page.waitForFunction(()=>document.querySelector('#guided-title')?.textContent==='One scoop!'&&!document.querySelector('#guided-next').disabled,{},{timeout:45000});
   await page.locator('#guided-next').click();
   await page.waitForFunction(()=>document.querySelector('#guided-title')?.textContent==='Great work!',{},{timeout:60000});
   assert.equal(await page.locator('#good').textContent(),'2','both practice cones accepted');
   assert.equal(await page.locator('#bad').textContent(),'0','no rejected cones');
   await page.locator('#start').click();
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('scoop-loop-guided-v1')||'{}').done?.includes('timing'));
   if(name==='desktop 3D'||name==='mobile 2D'){
    // Seed only the existing workshop access flag; all editing is through UI.
    await page.evaluate(()=>sessionStorage.setItem('ice-cream-park-creative-access','1'));
    await page.goto(new URL('creative.html',base).href);
    await page.locator('#editor').waitFor({state:'visible'});
    const original=await page.locator('#name').inputValue();
    const renamed='QA Workshop Park';
    await page.locator('#name').fill(renamed);
    await page.locator('#name').press('Tab');
    await page.waitForFunction(name=>JSON.parse(localStorage.getItem('ice-cream-park-creations-v1')||'[]').some(d=>d.park.name===name),renamed);
    await page.locator('#undo').click();
    assert.equal(await page.locator('#name').inputValue(),original);
    await page.locator('#redo').click();
    assert.equal(await page.locator('#name').inputValue(),renamed);
    await page.locator('[data-stage="rules"]').click();
    const money=await page.locator('#money').inputValue();
    await page.locator('#money').fill('9');
    await page.locator('#money').press('Tab');
    assert.equal(await page.locator('#money').inputValue(),'9');
    await page.locator('#undo').click();
    assert.equal(await page.locator('#money').inputValue(),money);
    await page.locator('#redo').click();
    await page.locator('[data-stage="orders"]').click();
    await page.locator('#add-order').click();
    assert.equal(await page.locator('#order-tabs button').count(),2);
    await page.locator('#undo').click();
    assert.equal(await page.locator('#order-tabs button').count(),1);
    await page.locator('#redo').click();
    assert.equal(await page.locator('#order-tabs button').count(),2);
    await page.reload();
    await page.locator('#editor').waitFor({state:'visible'});
    assert.equal(await page.locator('#name').inputValue(),renamed);
    await page.locator('[data-stage="rules"]').click();
    assert.equal(await page.locator('#money').inputValue(),'9');
    await page.locator('[data-stage="orders"]').click();
    assert.equal(await page.locator('#order-tabs button').count(),2);
    await page.locator('[data-stage="share"]').click();
    assert.ok(await page.locator('#verified-link').isDisabled(),'unplayed draft cannot be shared as verified');
    // Start and stop in the same browser task to make cancellation deterministic,
    // even when the worker can complete a small park very quickly.
    for(let attempt=0;attempt<2;attempt++){
     await page.evaluate(()=>{
      const solve=document.querySelector('#solve'),stop=document.querySelector('#cancel-solve');
      solve.click();
      if(!solve.disabled||stop.hidden)throw Error('Analysis controls did not enter running state');
      stop.click();
     });
     await page.waitForFunction(()=>!document.querySelector('#solve').disabled&&document.querySelector('#cancel-solve').hidden);
     assert.match(await page.locator('#solver-result').textContent(),/Analysis stopped/);
     assert.ok(await page.locator('#verified-link').isDisabled(),'analysis cancellation does not grant verification');
    }
    console.log('PASS '+name+' Creator analysis start, cancellation and restart');

    await page.locator('#draft-link').click();
    assert.match(await page.locator('#share-output').inputValue(),/#level=/);
    assert.equal(await page.locator('#undo').isDisabled(),true,'reload starts fresh history');
    // Use the actual generated draft link in a fresh player session, without Creator access.
    const shared=await page.locator('#share-output').inputValue();
    const player=await browser.newContext({viewport});
    try{
     const guest=await player.newPage();
     guest.on('pageerror',e=>errors.push(String(e)));
     await guest.goto(shared);
     await guest.locator('#dialog').waitFor({state:'visible',timeout:20000});
     assert.equal(await guest.locator('#dialog-title').textContent(),renamed);
     assert.match(await guest.locator('#dialog-kicker').textContent(),/UNVERIFIED PARK/);
     await guest.getByRole('button',{name:'Park passport',exact:true}).click();
     await guest.getByRole('searchbox',{name:'Filter community parks'}).fill(renamed);
     const card=guest.locator('.passport-card').filter({hasText:renamed});
     assert.equal(await card.count(),1);
     assert.ok(await card.isVisible());
     await guest.getByRole('searchbox',{name:'Filter community parks'}).fill('no matching QA park 123456');
     assert.equal(await card.isVisible(),false);
     await guest.reload();
     await guest.getByRole('button',{name:'Park passport',exact:true}).click();
     assert.ok(await guest.locator('.passport-card').filter({hasText:renamed}).isVisible(),'visited park survives reload');
     await guest.getByRole('button',{name:'Return to this park',exact:true}).click();
     await guest.getByRole('button',{name:'Remix park',exact:true}).click();
     await guest.locator('#editor').waitFor({state:'visible',timeout:20000});
     assert.equal(await guest.locator('#name').inputValue(),renamed+' Remix');
     assert.match(await guest.locator('#remix-credit').textContent(),new RegExp('Remix of '+renamed));
     await guest.locator('[data-stage="share"]').click();
     assert.ok(await guest.locator('#verified-link').isDisabled(),'remix must be independently verified');
     console.log('PASS '+name+' community link, passport and remix');
    }finally{await player.close();}

    console.log('PASS '+name+' Creator editing, history, persistence and draft sharing');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS '+name+' (startup and first guided order)');
  }catch(e){
   await page.screenshot({path:'startup-'+name.replaceAll(' ','-')+'.png'}).catch(()=>{});
   console.error('Browser errors:',errors);
   throw e;
  }finally{await context.close();}
 }
}finally{await browser.close();}
