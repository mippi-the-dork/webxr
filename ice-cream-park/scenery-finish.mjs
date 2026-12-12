// Surface response only; retain the authored vertex colors and maps.
// Mixed-color baked props use their existing linear vertex color to distinguish
// water from stone and wood from the tabletop decorations, without extra meshes.
export const PROP_FINISH=Object.freeze({picnic:.76,fallenLog:.96,statue:.91,fixturePlinth:.92,fountain:.91});
export function sceneryFinish(material,type){
 const rough=PROP_FINISH[type];if(rough===undefined||!material.isMeshStandardMaterial)return material;
 if(!material.roughnessMap)material.roughness=rough;
 if(!material.metalnessMap)material.metalness=0;
 if(!material.vertexColors||material.roughnessMap||!['fountain','picnic'].includes(type))return material;
 const original=material.onBeforeCompile,cacheKey=material.customProgramCacheKey?.()??'';
 material.onBeforeCompile=function(shader,renderer){
  original?.call(this,shader,renderer);
  const marker='#include <roughnessmap_fragment>';
  if(!shader.fragmentShader.includes(marker))return;
  const code=type==='fountain'
   ?'float parkWater = smoothstep(0.035, 0.16, min(vColor.g-vColor.r,vColor.b-vColor.r)); roughnessFactor = mix(roughnessFactor, 0.30, parkWater);'
   :'float parkWood = smoothstep(0.07,0.21,vColor.r-vColor.b) * (1.0-smoothstep(0.42,0.72,vColor.g)); roughnessFactor = mix(0.87, roughnessFactor, parkWood);';
  shader.fragmentShader=shader.fragmentShader.replace(marker,marker+'\n#if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)\n'+code+'\n#endif');
 };
 material.customProgramCacheKey=()=>cacheKey+'|park-prop-finish-'+type+'-1';
 material.needsUpdate=true;return material;
}
