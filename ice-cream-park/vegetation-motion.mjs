// Render-only vegetation finish. Vertex colors and existing maps are preserved.
export const VEGETATION_FINISH=Object.freeze({tree:{roughness:.94,amplitude:.035,height:1.35},shrub:{roughness:.93,amplitude:.018,height:.55},flowers:{roughness:.86,amplitude:.012,height:.30},tallgrass:{roughness:.94,amplitude:.014,height:.40}});
export function vegetationPose(type,clock,seed=0,reduced=false){
 const spec=VEGETATION_FINISH[type];if(!spec||reduced)return {x:0,z:0};
 const phase=clock*.83+seed*2.39996;
 return {x:spec.amplitude*(.72*Math.sin(phase)+.28*Math.sin(phase*1.71+.4)),z:spec.amplitude*.65*Math.sin(phase*.73+1.2)};
}
export function finishVegetation(material,type){
 const spec=VEGETATION_FINISH[type];if(!spec||!material.isMeshStandardMaterial)return material;
 if(!material.roughnessMap)material.roughness=spec.roughness;
 if(!material.metalnessMap)material.metalness=0;
 return material;
}
// A tiny whole-model lean about its ground origin, not an animated root translation.
// Applied only to decorative props; shadows and collision rules stay fixed.
export function animateVegetation(group,type,clock,seed,reduced){
 const q=vegetationPose(type,clock,seed,reduced);
 group.rotation.x=q.x;group.rotation.z=q.z;
}
