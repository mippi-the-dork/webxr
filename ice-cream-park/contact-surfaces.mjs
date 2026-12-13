// Grounding is presentation-only. Contact shadows never follow the hop.
export const GROUND_SHADOW_Y=.063;
export const PAVER_SHADOW_Y=.127; // paver top .124 + clearance
export function contactSurfaceY(x,z,pavers){
 for(const p of pavers)if(Math.abs(x-p.x)<=.485&&Math.abs(z-p.z)<=.485)return PAVER_SHADOW_Y;
 return GROUND_SHADOW_Y;
}
export function localContactY(x,z,scale,pavers){
 return contactSurfaceY(x,z,pavers)/Math.max(.001,scale);
}
