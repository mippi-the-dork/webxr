// Shared preview classification: hypothetical coverage is not an actual activation.
export function previewConflicts(preview,machines,types,cover){
 const conflicts=new Set();
 if(!preview?.valid)return conflicts;
 const affected=new Set(preview.affected),beat=types[preview.type]?.beat;
 for(const [id,m] of machines.entries()){
  if(!m||id===preview.id||id===preview.moveFrom||types[m.type]?.beat!==beat)continue;
  for(const tile of cover(id,m))if(affected.has(tile.id))conflicts.add(tile.id);
 }
 return conflicts;
}
export function coverageBandWidth(progress,count,spacing,preview=false){
 return preview?.025:.012+progress*(count>1?Math.min(.065,spacing*.32):.15);
}
