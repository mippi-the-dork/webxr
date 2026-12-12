// Gate finishes are based on authored roles, never on route hue.
// Geometry, colors and clearance remain authoritative.
export function gateFinishRole(nodeName='',materialName=''){
 const n=nodeName.toLowerCase().replaceAll('_',' '),m=materialName.toLowerCase().replaceAll('_',' ');
 if(n==='flag'||m==='flag')return 'cloth';
 if(n==='pathaccent'||n==='path accent'||m==='pathaccent'||m==='path accent')return 'accent';
 if(n==='arch'||m==='arch')return 'structure';
 return null;
}
export const GATE_FINISH=Object.freeze({cloth:{roughness:.95,metalness:0},accent:{roughness:.61,metalness:0},structure:{roughness:.82,metalness:0}});
export function applyGateFinish(material,role){
 const spec=GATE_FINISH[role];if(!spec||!material.isMeshStandardMaterial)return material;
 if(!material.roughnessMap)material.roughness=spec.roughness;
 if(!material.metalnessMap)material.metalness=spec.metalness;
 return material;
}
