// The legacy obstacle disc is the flat, green 16-sided cylinder baked
// into the three Obstacle variants. Restrict removal to its authored color
// and height/radius, never to arbitrary vegetation or replacement artwork.
export function legacyDiscTriangle(position,color,indices){
 return indices.every(i=>{
  const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
  return Math.abs(color.getX(i)-.17144)<.0002&&Math.abs(color.getY(i)-.34191)<.0002&&Math.abs(color.getZ(i)-.05951)<.0002&&y>=.0618&&y<=.0702&&x*x+z*z<=.4002*.4002;
 });
}
export function withoutLegacyDisc(geometry){
 const p=geometry.getAttribute('position'),c=geometry.getAttribute('color'),idx=geometry.index;
 if(!p||!c)return geometry;
 const keep=[],count=idx?idx.count:p.count;let removed=0;
 for(let i=0;i<count;i+=3){const ids=[0,1,2].map(k=>idx?idx.getX(i+k):i+k);
  if(legacyDiscTriangle(p,c,ids))removed++;else keep.push(...ids);
 }
 if(!removed)return geometry;
 const copy=geometry.clone();copy.setIndex(keep);copy.clearGroups();copy.setDrawRange(0,keep.length);copy.computeBoundingBox();copy.computeBoundingSphere();return copy;
}
