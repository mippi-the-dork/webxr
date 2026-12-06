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
for(const type of ['tick','tickEnd']){assert.equal(sfxVolume(type,.05,false),.05);assert.ok(Math.abs(sfxVolume(type,.05,true)-.07)<1e-8);}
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
for(const b of LEVELS){const details=parkDetails(b.tiles,!!b.lots);checkGeometry(details,'revised park detail');details.computeBoundingBox();assert.ok(details.boundingBox.min.y>=.04);assert.ok(details.boundingBox.max.y<.3);details.dispose();}
const lot=LEVELS.find(b=>b.lots),decor=parkDetails(lot.tiles,true),plain=parkDetails(lot.tiles,false);
assert.equal(decor.attributes.position.count-plain.attributes.position.count,lot.tiles.filter(t=>t.kind==='empty').length*8*36);
decor.dispose();plain.dispose();
console.log('Arrival-order markers, constrained lot markings, and revised ground detail validated.');
