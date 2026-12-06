import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { CONTROL_GUIDES, loadControlGuide, markControlGuide, CONTROLS_KEY } from '../controls-guide.mjs';
import { LEVELS, TYPES } from '../sim.mjs';
// Browser import-map equivalent for the vendored three.js module.
registerHooks({resolve(specifier, context, nextResolve){
 if(specifier==='three')return nextResolve(new URL('../vendor/three.module.js',import.meta.url).href,context);
 return nextResolve(specifier,context);
}});
const { artGeometry, cartDecorations, sharedArtGeometry, roundedTileGeometry, boardSkirt, parkDetails, flavorIcon }=await import('../park-art.mjs');
function checkGeometry(g,name){assert.ok(g.attributes.position.count>0,name);assert.equal(g.attributes.position.count,g.attributes.normal.count,name);assert.ok(g.attributes.position.array.every(Number.isFinite),name);assert.ok(g.attributes.normal.array.every(Number.isFinite),name);g.computeBoundingBox();assert.ok(g.boundingBox.min.toArray().every(Number.isFinite),name);assert.ok(g.boundingBox.max.toArray().every(Number.isFinite),name);}
for(const [name,g] of Object.entries(artGeometry)){checkGeometry(g,name);assert.ok(sharedArtGeometry.has(g));}
for(const [name,g] of Object.entries(cartDecorations)){checkGeometry(g,name);assert.ok(sharedArtGeometry.has(g));assert.ok(g.boundingBox.max.y<1.65);assert.ok(flavorIcon(name,TYPES[name].color).length>50);}
checkGeometry(roundedTileGeometry,'tile');assert.ok(Math.abs(roundedTileGeometry.boundingBox.max.y-.04)<.001);
for(const b of LEVELS){const skirt=boardSkirt(b),flowers=parkDetails(b.tiles);checkGeometry(skirt,'skirt');checkGeometry(flowers,'flowers');assert.ok(skirt.boundingBox.min.y>=-.24);skirt.dispose();flowers.dispose();}
const data=new Map(),store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
assert.deepEqual(loadControlGuide(store),{standard:false,ar:false});
let seen=markControlGuide(store,loadControlGuide(store),'standard');assert.deepEqual(seen,{standard:true,ar:false});
seen=markControlGuide(store,seen,'ar');assert.deepEqual(loadControlGuide(store),{standard:true,ar:true});
assert.equal(data.size,1);assert.ok(data.has(CONTROLS_KEY));assert.deepEqual(loadControlGuide(null),{standard:false,ar:false});
for(const mode of ['standard','ar']){const rows=CONTROL_GUIDES[mode].rows;assert.ok(['orbit','place','move','hold','double','play'].every(k=>rows.some(r=>r[0]===k)));assert.ok(rows.every(r=>r[1]&&r[2]));}
assert.ok(CONTROL_GUIDES.ar.rows.some(r=>r[0]==='scan'));assert.ok(CONTROL_GUIDES.ar.intro.includes('dot'));
console.log('Sundae Counter: all shared art geometry, level skirts, vegetation, flavor icons and independent 3D/AR onboarding flags validated.');
