// Optional tactical accomplishment evidence. Never changes combat, profile unlocks or save rules.
import {copy,unit,occupant,previewAction,alive,distance} from './sim.mjs';
import {forecastPhase} from './presentation.mjs';
const terrainActions=new Set(['raise','lower','terraform','excavate','bog']);
const attackActions=new Set(['strike','shoot','shove','pebble','snipe','cleave','bulwark']);
export const ACCOMPLISHMENTS={
 combination:'Terrain-assisted allied attack',environment:'Environmental impact',protection:'Reduced predicted squad damage',
 formation:'Disrupted Warden formation',height:'Neutralized elevation advantage',objective:'Objective secured with squad intact'
};
export function createAccomplishments(){
 let phase=null,changes=new Map(),earned=new Set();
 return {
 reset(){phase=null;changes.clear();earned.clear();},
 boundary(){phase=null;changes.clear();},
 list(){return [...earned].map(id=>({id,label:ACCOMPLISHMENTS[id]}));},
 outcome(after){
  if(after.outcome!=='victory'||!after.objective||!['v','r','g'].every(k=>unit(after,k)?.hp>0)||earned.has('objective'))return [];
  earned.add('objective');return [{id:'objective',label:ACCOMPLISHMENTS.objective}];
 },
 action(before,after,id,action,target,events=[]){
  if(before.phase!=='player'||unit(before,id)?.team!=='player')return [];
  if(phase!==before.round){phase=before.round;changes.clear();}
  const found=new Set(),victim=occupant(before,target);
  if(terrainActions.has(action)){
   for(let i=0;i<before.tiles.length;i++)if(before.tiles[i].h!==after.tiles[i].h||before.tiles[i].surface!==after.tiles[i].surface){
    if(!changes.has(i))changes.set(i,{h:before.tiles[i].h,surface:before.tiles[i].surface,hero:id});
   }
   if(!after.outcome&&!earned.has('protection')){
    // Compare two deterministic forecasts once each; never reward a forecast defeat.
    const a=forecastPhase(before),b=forecastPhase(after);
    const damage=f=>f.damage.reduce((n,row)=>n+row.amount,0);
    if(a&&b&&b.outcome!=='defeat'&&damage(b)<damage(a))found.add('protection');
   }
   const enemy=alive(before).filter(u=>u.team==='enemy'&&u.role==='oracle');
   if(enemy.some(u=>alive(before).some(v=>v.team==='player'&&before.tiles[v.pos].h<before.tiles[u.pos].h&&after.tiles[v.pos].h>=after.tiles[u.pos].h)))found.add('height');
  }
  if(!earned.has('combination')&&attackActions.has(action)&&victim?.team==='enemy'&&changes.size){
   const baseline=copy(before);let restored=false;
   for(const [i,t] of changes)if(t.hero!==id){baseline.tiles[i].h=t.h;baseline.tiles[i].surface=t.surface;restored=true;}
   if(restored){const a=previewAction(baseline,id,action,target),b=previewAction(before,id,action,target);
    if(b.ok&&b.targetDamage>0&&(!a.ok||b.targetDamage>a.targetDamage))found.add('combination');}
  }
  if(action==='shove'&&victim?.team==='enemy'&&events.some(e=>['fall','edge','collision'].includes(e.type)))found.add('environment');
  const supported=s=>{const w=alive(s).find(u=>u.role==='warden');return w?alive(s).filter(u=>u.team==='enemy'&&u.id!==w.id&&distance(u.pos,w.pos)===1).length:null;};
  const a=supported(before),b=supported(after);if(a!==null&&b!==null&&b<a)found.add('formation');
  if(after.outcome==='victory'&&after.objective&&['v','r','g'].every(k=>unit(after,k)?.hp>0))found.add('objective');
  const newItems=[...found].filter(k=>!earned.has(k));for(const k of newItems)earned.add(k);
  return newItems.map(id=>({id,label:ACCOMPLISHMENTS[id]}));
 }
 };
}

// Encounter-specific emphasis, not required action lists or a new mastery gate.
// Earned evidence outside these suggestions is equally valid and remains visible.
const FOCUS={
 ridge:['combination','environment'],defend:['protection','objective'],capture:['objective','protection'],
 escort:['objective','protection'],survive:['protection','objective'],ford:['combination','protection'],
 watchtower:['combination','protection'],orchard:['combination','protection'],spillway:['environment','combination'],
 warden:['formation','environment','combination'],oracle:['height','protection','combination'],titan:['environment','combination']
};
export function encounterAccomplishments(node,earned=[]){
 const relevant=new Set(FOCUS[node]??[]);
 return {observed:earned.map(e=>({...e,relevant:relevant.has(e.id)})),opportunities:[...relevant].filter(id=>!earned.some(e=>e.id===id)).map(id=>({id,label:ACCOMPLISHMENTS[id]}))};
}
