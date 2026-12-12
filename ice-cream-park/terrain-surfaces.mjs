// Neutral, low-amplitude material detail; no gameplay markings or hue changes.
// World-space sampling in object-local tile units keeps the grain consistent on instanced tiles.
export const TERRAIN_SURFACES=Object.freeze({
 Tile:Object.freeze({scale:24,amplitude:.035,roughness:.92}),
 Base:Object.freeze({scale:15,amplitude:.045,roughness:.96}),
 Skirt:Object.freeze({scale:19,amplitude:.045,roughness:.95}),
 Path:Object.freeze({scale:26,amplitude:.028,roughness:.92}),
 PathTrim:Object.freeze({scale:26,amplitude:.025,roughness:.92}),
 Grass:Object.freeze({scale:32,amplitude:.035,roughness:.96}),
 Lawn:Object.freeze({scale:32,amplitude:.035,roughness:.96}),
 Lot:Object.freeze({scale:32,amplitude:.025,roughness:.96}),
 Obstacle:Object.freeze({scale:32,amplitude:.035,roughness:.96})
});
export function surfaceProfile(name){return TERRAIN_SURFACES[name]||TERRAIN_SURFACES[name.replace(/\d+$/,'')]||null;}
export function surfaceMultiplier(noise,amplitude){return 1+(Math.max(0,Math.min(1,noise))-.5)*2*amplitude;}
// Material clones remain owned by the assembled board; never mutate shared GLB templates.
export function detailTerrainMaterial(source,name){
 const profile=surfaceProfile(name);if(!profile||!source?.isMeshStandardMaterial)return source;
 const material=source.clone();material.userData={...material.userData,parkOwnedMaterial:true};
 // Preserve authored albedo, vertex/instance color and texture. Only adjust roughness for
 // untextured non-metal terrain; authored PBR textures remain authoritative.
 if(!material.roughnessMap&&material.metalness<.15)material.roughness=profile.roughness;
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vParkSurface;').replace('#include <begin_vertex>','#include <begin_vertex>\nvParkSurface=position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vParkSurface;\nfloat parkHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}')
   .replace('#include <color_fragment>',`#include <color_fragment>
   vec3 parkGrid=vParkSurface*${profile.scale.toFixed(1)};
   vec3 parkCell=floor(parkGrid),parkF=fract(parkGrid);parkF=parkF*parkF*(3.0-2.0*parkF);
   float parkN=mix(mix(mix(parkHash(parkCell),parkHash(parkCell+vec3(1,0,0)),parkF.x),mix(parkHash(parkCell+vec3(0,1,0)),parkHash(parkCell+vec3(1,1,0)),parkF.x),parkF.y),mix(mix(parkHash(parkCell+vec3(0,0,1)),parkHash(parkCell+vec3(1,0,1)),parkF.x),mix(parkHash(parkCell+vec3(0,1,1)),parkHash(parkCell+vec3(1,1,1)),parkF.x),parkF.y),parkF.z);
   float parkFade=1.0-smoothstep(.35,1.2,length(fwidth(parkGrid)));
   diffuseColor.rgb*=1.0+(parkN-.5)*${(2*profile.amplitude).toFixed(3)}*parkFade;`);
 };
 material.customProgramCacheKey=()=>`park-surface-v1:${profile.scale}:${profile.amplitude}`;
 return material;
}
