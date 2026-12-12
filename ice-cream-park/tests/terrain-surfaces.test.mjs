import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {TERRAIN_SURFACES,surfaceProfile,surfaceMultiplier,detailTerrainMaterial} from '../terrain-surfaces.mjs';
test('terrain detail is neutral, bounded and does not target UI or props',()=>{
 for(const [name,p] of Object.entries(TERRAIN_SURFACES)){
  assert.ok(p.amplitude<=.045,name);assert.equal(surfaceMultiplier(.5,p.amplitude),1);
  assert.ok(surfaceMultiplier(0,p.amplitude)>=.955);assert.ok(surfaceMultiplier(1,p.amplitude)<=1.045);
 }
 assert.equal(surfaceProfile('Grass2'),TERRAIN_SURFACES.Grass);
 assert.equal(surfaceProfile('PathTrim'),TERRAIN_SURFACES.PathTrim);
 assert.equal(surfaceProfile('coverage'),null);assert.equal(surfaceProfile('cart/mango'),null);
});
test('terrain materials preserve authored color, textures and shared templates',()=>{
 const texture=new T.Texture(),source=new T.MeshStandardMaterial({color:0x82b945,map:texture,roughness:.65,vertexColors:true});
 const m=detailTerrainMaterial(source,'Tile');assert.notEqual(m,source);assert.equal(m.color.getHex(),source.color.getHex());assert.equal(m.map,texture);assert.equal(m.vertexColors,true);assert.equal(source.roughness,.65);assert.equal(m.userData.parkOwnedMaterial,true);assert.equal(detailTerrainMaterial(source,'coverage'),source);
 const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>'};m.onBeforeCompile(shader);assert.match(shader.fragmentShader,/fwidth/);assert.match(shader.fragmentShader,/diffuseColor.rgb\*=/);assert.match(shader.vertexShader,/vParkSurface=position/);m.dispose();source.dispose();texture.dispose();
});
