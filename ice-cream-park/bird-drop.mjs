// One visual vocabulary for permanent bird hazards in 2D, 3D and the workshop.
export const BIRD_DROP_OFFSET=[.16,.24];
export const BIRD_DROP_INK=0x806b54;
export const BIRD_DROP_CREAM=0xfff8e6;
const rawShapes=[
 [[-.22,-.07],[-.14,-.09],[-.21,-.19],[-.16,-.22],[-.05,-.13],[.02,-.16],[.09,-.23],[.13,-.20],[.12,-.10],[.22,-.13],[.26,-.08],[.19,-.02],[.15,.05],[.23,.13],[.19,.17],[.07,.12],[.03,.18],[-.04,.16],[-.07,.10],[-.17,.17],[-.21,.12],[-.15,.04],[-.25,.02],[-.27,-.03]],
 [[.27,-.20],[.31,-.22],[.34,-.19],[.32,-.15],[.28,-.15]],
 [[-.24,.18],[-.20,.19],[-.19,.23],[-.24,.25],[-.28,.22]],
 [[.28,.06],[.33,.05],[.35,.09],[.31,.12],[.27,.10]]
];
// Round the splatter tips without introducing a texture or another draw call.
const smooth=points=>points.flatMap((a,i)=>{const b=points[(i+1)%points.length];return [[a[0]*.8+b[0]*.2,a[1]*.8+b[1]*.2],[a[0]*.2+b[0]*.8,a[1]*.2+b[1]*.8]];});
export const BIRD_DROP_SHAPES=rawShapes.map(pts=>smooth(smooth(pts)).map(([x,z])=>[x*.83,z*.83]));
export function dropContour(points,outline=false){
 const cx=points.reduce((a,p)=>a+p[0],0)/points.length,cz=points.reduce((a,p)=>a+p[1],0)/points.length;
 return points.map(([x,z])=>{const dx=x-cx,dz=z-cz,n=Math.hypot(dx,dz)||1;return outline?[x+.012*dx/n,z+.012*dz/n]:[x,z];});
}
// New workshop birds match the campaign cadence. Existing authored periods are retained.
export const DEFAULT_BIRD_PERIOD=4;
export function addBird(park,route=0){
 if(park.birds.length>=4)return -1;
 park.birds.push({route,phase:2,period:DEFAULT_BIRD_PERIOD,drops:[]});
 return park.birds.length-1;
}
// Painting creates a bird only when an actual drop is added. Existing birds
// retain their settings, and the selected bird wins when several share a path.
export function toggleBirdDrop(park,selected,route,s){
 let index=selected,b=park.birds[index],created=false;
 if(!b||b.route!==route){
  if(b&&!b.drops.length){b.route=route;}
  else {index=park.birds.findIndex(q=>q.route===route);b=park.birds[index];}
 }
 if(!b){index=addBird(park,route);if(index<0)return {index:selected,message:'Four birds maximum. Remove a bird before adding another.'};b=park.birds[index];created=true;}
 const at=b.drops.indexOf(s);
 if(at>=0){b.drops.splice(at,1);if(!b.drops.length){park.birds.splice(index,1);return {index:Math.max(0,Math.min(index,park.birds.length-1)),message:'Last drop removed. Bird removed too.'};}return {index,message:'Drop removed from Bird '+(index+1)+'.'};}
 if(b.drops.length>=12)return {index,message:'This bird already has 12 drop tiles.'};
 b.drops.push(s);b.drops.sort((a,b)=>a-b);
 return {index,message:created?'Bird '+(index+1)+' added on Path '+(route?'B':'A')+'. Tap more tiles to add drops.':'Drop added to Bird '+(index+1)+'.'};
}
export function filterBirdDrops(park,route,keep){
 park.birds=park.birds.flatMap(b=>{if(b.route!==route||!b.drops.length)return [b];const drops=b.drops.filter(keep);return drops.length?[{...b,drops}]:[];});
}
