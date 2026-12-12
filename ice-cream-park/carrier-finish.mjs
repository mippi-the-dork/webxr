// Preserve the authored albedo and UVs: the original waffle and ice cream
// textures provide the height signal, without a second texture or extra meshes.
export const CARRIER_FINISH=Object.freeze({
 waffle:Object.freeze({roughness:.91,bumpScale:.018}),
 rim:Object.freeze({roughness:.55,bumpScale:0}),
 scoop:Object.freeze({roughness:.83,bumpScale:.009}),
 cherry:Object.freeze({roughness:.32,bumpScale:0}),
 stem:Object.freeze({roughness:.79,bumpScale:0})
});
export function carrierFinishRole(key,name=''){
 const label=name.toLowerCase().replaceAll('_',' ');
 if(key.startsWith('cone/'))return label.includes('waffle cone')?'waffle':label.includes('rim band')?'rim':null;
 if(key==='scoop/cherry')return label.includes('stem')?'stem':label==='cherry'?'cherry':null;
 if(key.startsWith('scoop/')&&label===key.slice(6))return 'scoop';
 return null;
}
export function applyCarrierFinish(material,role){
 const spec=CARRIER_FINISH[role];if(!spec||!material.isMeshStandardMaterial)return material;
 if(!material.roughnessMap)material.roughness=spec.roughness;
 if(!material.metalnessMap)material.metalness=0;
 // Existing authored normal/height maps have priority. Do not change the shared texture.
 if(spec.bumpScale&&material.map&&!material.bumpMap&&!material.normalMap){
  material.bumpMap=material.map;material.bumpScale=spec.bumpScale;
 }
 return material;
}

