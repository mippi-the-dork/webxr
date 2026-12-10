import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { CONTROL_GUIDES, loadControlGuide, markControlGuide, CONTROLS_KEY } from '../controls-guide.mjs';
import { LEVELS, TYPES } from '../sim.mjs';
import { segmentDisplay,sfxVolume } from '../presentation.mjs';
// Browser import-map equivalent for the vendored three.js module.
registerHooks({resolve(specifier, context, nextResolve){
 if(specifier==='three')return nextResolve(new URL('../vendor/three.module.js',import.meta.url).href,context);
 return nextResolve(specifier,context);
}});
const { artGeometry, cartDecorations, sharedArtGeometry, roundedTileGeometry, boardSkirt, boardGround, tileColor, parkDetails, flavorIcon }=await import('../park-art.mjs');
function checkGeometry(g,name){assert.ok(g.attributes.position.count>0,name);assert.equal(g.attributes.position.count,g.attributes.normal.count,name);assert.ok(g.attributes.position.array.every(Number.isFinite),name);assert.ok(g.attributes.normal.array.every(Number.isFinite),name);g.computeBoundingBox();assert.ok(g.boundingBox.min.toArray().every(Number.isFinite),name);assert.ok(g.boundingBox.max.toArray().every(Number.isFinite),name);}
for(const [name,g] of Object.entries(artGeometry)){checkGeometry(g,name);assert.ok(sharedArtGeometry.has(g));}
for(const [name,g] of Object.entries(cartDecorations)){checkGeometry(g,name);assert.ok(sharedArtGeometry.has(g));assert.ok(g.boundingBox.max.y<1.65);assert.ok(flavorIcon(name,TYPES[name].color).length>50);}
checkGeometry(roundedTileGeometry,'tile');assert.ok(Math.abs(roundedTileGeometry.boundingBox.max.y-.04)<.001);
for(const b of LEVELS){const ground=boardGround(b),skirt=boardSkirt(b),flowers=parkDetails(b.tiles);checkGeometry(ground,'ground');assert.equal(ground.attributes.position.count,b.tiles.length*roundedTileGeometry.attributes.position.count);assert.equal(ground.attributes.color.count,ground.attributes.position.count);assert.ok(b.tiles.every(t=>Number.isInteger(tileColor(t))));ground.dispose();checkGeometry(skirt,'skirt');checkGeometry(flowers,'flowers');assert.ok(skirt.boundingBox.min.y>=-.24);skirt.dispose();flowers.dispose();}
const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
assert.deepEqual(loadControlGuide(store),{standard:false,ar:false});
let seen=markControlGuide(store,loadControlGuide(store),'standard');assert.deepEqual(seen,{standard:true,ar:false});
seen=markControlGuide(store,seen,'ar');assert.deepEqual(loadControlGuide(store),{standard:true,ar:true});
assert.equal(data.size,1);assert.ok(data.has(CONTROLS_KEY));assert.deepEqual(loadControlGuide(null),{standard:false,ar:false});
for(const mode of ['standard','ar']){const rows=CONTROL_GUIDES[mode].rows;assert.ok(['orbit','place','move','hold','double','play'].every(k=>rows.some(r=>r[0]===k)));assert.ok(rows.every(r=>r[1]&&r[2]));}
assert.ok(CONTROL_GUIDES.ar.rows.some(r=>r[0]==='scan'));assert.ok(CONTROL_GUIDES.ar.intro.includes('dot'));
console.log('Sundae Counter: all shared art geometry, level skirts, vegetation, flavor icons and independent 3D/AR onboarding flags validated.');

// Beat four fills and flashes the entire track before resetting.
for(let p=1;p<16;p++){const d=segmentDisplay(p,0);assert.equal(d.complete,p%4===0);assert.equal(d.fill,p%4===0?1:(p%4)/4);assert.equal(segmentDisplay(p,.3).complete,false);}
assert.equal(segmentDisplay(0,0).complete,false);assert.equal(segmentDisplay(0,0).fill,0);
for(const type of ['tick','tickEnd']){assert.equal(sfxVolume(type,.05,false),.05);assert.ok(Math.abs(sfxVolume(type,.05,true)-.125)<1e-8);}
for(const type of Object.keys(TYPES))assert.equal(sfxVolume(type,.15,true),.15);
console.log('Beat bar full white flash, timing reset, and isolated +40% muted-music tick gain validated.');

const {speedStreakSample,rejectionReason}=await import('../presentation.mjs');
const {modifiersFor,lessonsThrough,loadModifiers,markModifiers}=await import('../modifier-guide.mjs');
const {WAVES}=await import('../sim.mjs');
for(let i=0;i<3;i++){const a=speedStreakSample(.02,i),b=speedStreakSample(.04,i);assert.ok(b.lag>a.lag);assert.ok(a.fade>=0&&a.fade<=1);assert.notEqual(a.length,b.length);}
assert.ok(speedStreakSample(0,0).fade<.001);
assert.match(rejectionReason({stack:['mango'],expected:['mango','apple']}),/Missing: Apple/);
assert.match(rejectionReason({stack:['mango','cherry'],expected:['mango']}),/Extra: Cherry/);
assert.match(rejectionReason({stack:['apple'],expected:['mango']}),/Scoop 1 should be Mango/);
assert.match(rejectionReason({stack:['dirty:apple'],expected:['apple']}),/Bird droppings spoiled the Apple/);
assert.deepEqual(modifiersFor(WAVES[0]),[]);assert.deepEqual(modifiersFor(WAVES[3]),['slow']);
assert.ok(modifiersFor(WAVES[5]).includes('loaded'));assert.ok(modifiersFor(WAVES[9]).includes('fast'));
assert.equal(lessonsThrough(49).length,6);assert.deepEqual(loadModifiers(store),[]);
assert.deepEqual(markModifiers(store,[],['slow','slow']),['slow']);assert.deepEqual(loadModifiers(store),['slow']);
console.log('Animated streaks, rejection explanations and contextual modifier lessons validated.');

// Arrival slots are chronological, not spawn IDs: no gaps on mixed speed/lanes.
const {arrivalMarkers}=await import('../presentation.mjs');
assert.deepEqual(arrivalMarkers([{id:1,ok:true},{id:3,ok:false},{id:0,ok:true}],4),[
 {state:'pass',id:1},{state:'fail',id:3},{state:'pass',id:0},{state:'pending',id:null}
]);
assert.deepEqual(arrivalMarkers([{id:2,ok:false}],4).map(r=>r.state),['fail','pending','pending','pending']);
assert.deepEqual(arrivalMarkers([],3).map(r=>r.state),['pending','pending','pending']);
assert.equal(arrivalMarkers([{id:8,ok:true}],1)[0].id,8);
for(const b of LEVELS){const details=parkDetails(b.tiles,!!b.lots);checkGeometry(details,'revised park detail');details.computeBoundingBox();assert.ok(details.boundingBox.min.y>=.04);assert.ok(details.boundingBox.max.y<.35);details.dispose();}
const lot=LEVELS.find(b=>b.lots),decor=parkDetails(lot.tiles,true),plain=parkDetails(lot.tiles,false);
assert.equal(decor.attributes.position.count-plain.attributes.position.count,lot.tiles.filter(t=>t.kind==='empty').length*8*36);
decor.dispose();plain.dispose();
console.log('Arrival-order markers, constrained lot markings, and revised ground detail validated.');

// All flavor-specific baked meshes retain bounded footprints and shared lifetime.
const {cartArt,awningPatterns,gatewayArt,gateStyle,GATE}=await import('../park-art.mjs');
assert.equal(new Set(Object.values(awningPatterns).map(a=>a.join(','))).size,Object.keys(TYPES).length);
let cartBytes=0;
for(const [type,parts] of Object.entries(cartArt))for(const [name,g] of Object.entries(parts)){
 checkGeometry(g,type+' '+name);assert.ok(sharedArtGeometry.has(g));
 assert.ok(g.boundingBox.min.x>=-.60&&g.boundingBox.max.x<=.60);
 assert.ok(g.boundingBox.min.z>=-.40&&g.boundingBox.max.z<=.40);
 assert.ok(g.boundingBox.max.y<=1.35);
 cartBytes+=Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0);
}
assert.ok(cartBytes<8*1024*1024,'cart mesh memory budget');
for(const gates of gatewayArt)for(const [kind,g] of Object.entries(gates)){
 checkGeometry(g,kind);assert.ok(sharedArtGeometry.has(g));assert.ok(g.boundingBox.max.y<=GATE.top);
 assert.ok(g.boundingBox.min.x>=-.86&&g.boundingBox.max.x<=.86);
}
assert.deepEqual(LEVELS.map(b=>gateStyle(b.index)),[0,0,0,0,1,1,1,1,2,2]);
assert.ok(GATE.spring+GATE.innerRadius>3.4);
assert.ok(artGeometry.fallenLog.boundingBox.max.y<.35);
console.log('Eight distinct awnings, three gateway families, one baked log and grass edge variation validated; shared cart geometry '+(cartBytes/1048576).toFixed(2)+' MiB.');

// Flavor finials stay within the cart tile and below existing special crests.
for(const [type,g] of Object.entries(cartDecorations)){
 assert.ok(g.boundingBox.max.y<=1.66,type);assert.ok(g.boundingBox.min.x>=-.5&&g.boundingBox.max.x<=.5,type);
}
const fs=await import('node:fs');
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const source=fs.readFileSync(new URL('../main.mjs',import.meta.url),'utf8');
assert.match(html,/<button id="speed"[^>]*><svg[^>]*>.*?<\/svg><span id="speed-value">1×<\/span>/);
assert.doesNotMatch(source,/\$\('speed'\)\.textContent/);
assert.match(source,/\$\('speed-value'\)\.textContent/);
console.log('Flavor finials, persistent stopwatch icon and speed label validated.');

// The route's muted four-beat sequence is independent of world orientation,
 // entry, corners and lane. It never affects simulation or pulse timing.
const {pathBeatColors,tileBeat,coneGeometry,coneBandGeometry,coneProfile,paintWaffle}=await import('../park-art.mjs');
const {pathFlash}=await import('../sim.mjs');
const {orderSpeedMarkup,orderInputMarkup,orderEntryBeatMarkup}=await import('../modifier-guide.mjs');
assert.equal(new Set(pathBeatColors).size,4);
for(const b of LEVELS)for(const t of b.tiles){
 if(t.s===undefined){assert.equal(tileBeat(t),null);continue;}
 const phase=t.s%4+1;
 assert.equal(tileBeat(t),phase);assert.equal(tileColor(t),pathBeatColors[phase-1]);
 for(let p=1;p<=4;p++)assert.equal(pathFlash(t,p),p===phase?1:0);
}
for(const [n,g] of [['waffle cone',coneGeometry],['wafer stripe',coneBandGeometry]]){checkGeometry(g,n);assert.ok(g.boundingBox.max.x<=.257&&g.boundingBox.min.x>=-.257);assert.ok(g.boundingBox.max.y<=.286&&g.boundingBox.min.y>=-.286);}
assert.deepEqual(coneProfile[0],[0,-.285]);assert.equal(coneProfile.at(-1)[0],0);
assert.ok(coneProfile.at(-1)[1]>coneProfile[0][1],'solid tip with hollow bowl');
assert.ok(coneGeometry.index.count/3<=1300,'mobile geometry budget');
assert.ok(coneGeometry.attributes.uv.array.every(v=>v>=0&&v<=1));
const mock={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},stroke(){}};
paintWaffle(mock);
for(const [pace,value] of [[.5,'½×'],[1,'1×'],[2,'2×']]){
 const markup=orderSpeedMarkup(pace);assert.match(markup,/<svg viewBox="0 0 24 24"/);assert.ok(markup.includes(value));assert.match(markup,/aria-label="[^"]+ speed cone"/);
}
console.log('Four path shades follow route phase in all levels; hollow waffle cone, rim and all order stopwatch labels validated.');

// Restricted plots use true upright vegetation; short grass remains placeable.
const {vegetationFor,scoopBowlProfile}=await import('../park-art.mjs');
let lawnCount=0,shrubCount=0;
for(const board of LEVELS)for(const t of board.tiles){
 const vegetation=vegetationFor(t);assert.deepEqual(vegetation,vegetationFor(t));
 if(t.kind==='lawn'){lawnCount++;assert.equal(vegetation.filter(v=>v.kind==='tall').length,4);shrubCount+=vegetation.filter(v=>v.kind==='shrub').length;assert.ok(vegetation.filter(v=>v.kind==='tall').every(v=>v.height>=.19&&v.height<=.27));}
 else assert.ok(!vegetation.some(v=>v.kind==='tall'||v.kind==='shrub'));
}
assert.ok(lawnCount>0&&shrubCount>0);
assert.equal(scoopBowlProfile[0][0],0);assert.equal(scoopBowlProfile.at(-1)[0],0);assert.ok(scoopBowlProfile.at(-1)[1]>scoopBowlProfile[0][1]);
const crest=artGeometry.reclaimCrest;assert.ok(crest.boundingBox.max.y<=1.78&&crest.boundingBox.min.y>=1.20);assert.ok(crest.boundingBox.max.x<.4&&crest.boundingBox.min.x>-.4);
console.log('Tall grass on restricted terrain, clustered shrubs, and hollow scoop silhouette validated.');

// Every cabinet face has a high contrast, recessed metal scoop relief, including
// highlights, bowl, grip and plaque, within the original cart tile footprint.
const badge=cartDecorations.reclaim;
assert.ok(badge.boundingBox.min.z<-.34&&badge.boundingBox.max.z>.34);
assert.ok(badge.boundingBox.min.x<-.20&&badge.boundingBox.max.x>.20);
assert.ok(badge.boundingBox.max.y<.60&&badge.boundingBox.min.y>.26);
const badgeColors=new Set();for(let i=0;i<badge.attributes.color.count;i++){const a=badge.attributes.color;badgeColors.add([a.getX(i),a.getY(i),a.getZ(i)].join(','));}
assert.ok(badgeColors.size>=7);
assert.match(flavorIcon('reclaim',TYPES.reclaim.color),/#6c8992/);
const {interactionCue,cueStyles,cueSample,paintCue,orderSequence}=await import('../presentation.mjs');
const cases=[
 [{kind:'conflict'},'clash'],[{kind:'hazard',hazard:'log',changed:true},'log'],
 [{kind:'hazard',hazard:'bird',changed:true},'ruined'],
 [{kind:'process',type:'reclaim',changed:true},'removed'],
 [{kind:'process',type:'mango',changed:false,reason:'capped'},'capped'],
 [{kind:'process',type:'reclaim',changed:false,reason:'empty'},'empty'],
 [{kind:'process',type:'mango',changed:true},'add:mango'],
 [{kind:'process',type:'reclaim',changed:false,conflict:true},null],
 [{kind:'hazard',hazard:'log',changed:false},null]
];
for(const [e,k] of cases)assert.equal(interactionCue(e),k);
for(const [type,{color}] of Object.entries(TYPES))if(type!=='reclaim'){
 const k='add:'+type;assert.equal(interactionCue({kind:'process',type,changed:true,tile:17}),k);
 assert.equal(interactionCue({kind:'process',type,changed:true,conflict:true}),null);
 assert.equal(interactionCue({kind:'process',type,changed:false,reason:'capped'}),'capped');
 assert.equal(cueStyles[k].flavorColor,'#'+color.toString(16).padStart(6,'0'));
}
const canvasMock=new Proxy({},{get:()=>()=>{},set:()=>true});
for(const k of Object.keys(cueStyles)){
 assert.equal(cueSample(k,0).alpha,1);assert.equal(cueSample(k,cueStyles[k].life).alpha,0);
 assert.ok(cueSample(k,cueStyles[k].life/2).size>.4);paintCue(canvasMock,k);
}
const {coneSpec}=await import('../sim.mjs');
for(const w of WAVES){for(const choice of [0,1]){const specs=Array.from({length:w.count},(_,i)=>coneSpec(w,i,choice)),keys=[...new Set(specs.map(s=>JSON.stringify(s)))],seq=orderSequence(specs);assert.equal(seq.length,w.count);for(let i=0;i<specs.length;i++)assert.equal(seq[i],String.fromCharCode(65+keys.indexOf(JSON.stringify(specs[i]))));}}
console.log('Scoop relief on both cabinet faces, flavor-specific addition and existing bounded feedback cues and all mixed-order spawn sequences validated.');

// The pebble artwork is the actual upper face of a single closed slab:
// two top triangles, no additional nearly coplanar surface, two draw groups.
const {servicePaverGeometry}=await import('../park-art.mjs');
const paver=servicePaverGeometry(),paverPos=paver.attributes.position,paverIdx=paver.index.array;
assert.deepEqual(paver.groups.map(g=>[g.start,g.count,g.materialIndex]),[[0,30,0],[30,6,1]]);
assert.equal(paverIdx.length,36);
paver.computeBoundingBox();
assert.ok(Math.abs(paver.boundingBox.max.y-.124)<1e-6);
assert.ok(Math.abs(paver.boundingBox.min.y-.029)<1e-6);
let topTriangles=0;
for(let i=0;i<paverIdx.length;i+=3){
 const ids=Array.from(paverIdx.slice(i,i+3));
 const flat=ids.every(id=>Math.abs(paverPos.getY(id)-.124)<1e-6);
 if(flat){topTriangles++;assert.ok(i>=30);assert.ok(ids.every(id=>paver.attributes.normal.getY(id)===1));}
 else assert.ok(i<30);
}
assert.equal(topTriangles,2);
assert.ok(paver.boundingBox.max.y-(roundedTileGeometry.boundingBox.max.y+.02)>.06);
paver.dispose();
console.log('Pebble slab has only one physical top face and retains its two draw calls.');

// The persistent playback speed button occupies the same grid slot and width
// during both planning and production; Start spans the pause/auto slots.
const actions=html.match(/<div class="actions">(.*?)<\/div>/)[1];
assert.deepEqual([...actions.matchAll(/<button id="([^"]+)"/g)].map(m=>m[1]),['start','replay-order','stop','pause','auto','speed','fit']);
const actionCss=(await import('node:fs')).readFileSync(new URL('../style.css',import.meta.url),'utf8');
assert.match(actionCss,/grid-template-columns:minmax\(0,1fr\) var\(--playback-pause\) var\(--playback-auto\) var\(--playback-speed\) var\(--playback-camera\)/);
assert.match(actionCss,/\.actions #start\{grid-column:1\/4;grid-row:1\}/);
assert.match(actionCss,/\.actions #speed\{grid-column:4;grid-row:1;width:100%;height:var\(--playback-height\)/);

assert.match(actionCss,/\.actions #replay-order\{grid-column:2\/4;grid-row:1/);
assert.match(actionCss,/\.actions #stop\{grid-column:1;grid-row:1\}/);
assert.match(actionCss,/\.actions #pause\{grid-column:2;grid-row:1\}/);
assert.match(actionCss,/\.actions #auto\{grid-column:3;grid-row:1\}/);
assert.match(actionCss,/\.actions #fit\{grid-column:5;grid-row:1\}/);
assert.match(actionCss,/#recipe \.order-speed\{grid-column:2;grid-row:1\/span 2/);
assert.match(actionCss,/#hint\{color:var\(--sundae-ink\)\}/);
assert.match(actionCss,/#order-report-open,#order-report-close\{[^}]*color:var\(--sundae-ink\)/);

// Every ticket has an incoming cone icon, with preloaded scoops in their actual order.
const testShape=k=>'<i data-flavor="'+k+'"></i>';
assert.match(orderInputMarkup([],testShape),/IN <span class="order-cone"[^>]+title="Empty incoming cone"/);
assert.doesNotMatch(orderInputMarkup([],testShape),/data-flavor/);
assert.match(orderInputMarkup(['mango','cherry'],testShape),/IN <span class="order-cone"[^>]+title="Incoming cone"[^]*data-flavor="mango"[^]*data-flavor="cherry"/);
assert.equal((orderInputMarkup(['mango','cherry'],testShape).match(/class="order-cone"/g)||[]).length,1);
assert.match(source,/const modifier=s=>\[orderInputMarkup\(s.stack,shape\)/);
assert.match(source,/stackText\(s.recipe\)\+'<\/div><div class="order-modifiers">/);
assert.match(actionCss,/#recipe \.order-speed\{grid-column:2;[^}]*margin-inline-end:7px/);

for(const route of [0,1])for(const beat of [1,2,3,4]){
 const markup=orderEntryBeatMarkup(beat,route);
 assert.ok(markup.includes('class="order-entry-beat path-'+(route?'b':'a')+'"'));
 assert.ok(markup.includes('>Beat '+beat+' <svg'));
 assert.ok(markup.includes('title="Enters on beat '+beat+'"'));
}
assert.match(source,/orderEntryBeatMarkup\(s.phase,s.route\)/);
assert.match(actionCss,/\.order-entry-beat\{[^}]*color:var\(--path-color\)/);
