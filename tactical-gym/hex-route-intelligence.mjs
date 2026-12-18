// Public route intelligence: never return hidden geometry or composition for concealed encounters.
import {encounterIdentity,OBJECTIVE_TYPES} from './hex-encounter-identity.mjs';
import {spatialProfile} from './hex-spatial-audit.mjs';
export function routeIntelligence(preview,{mystery=false}={}){
 const s=preview.battle,kind=s.objective?.kind??'combat',[label,icon]=OBJECTIVE_TYPES[kind]??OBJECTIVE_TYPES.combat;
 const publicInfo={kind,label,icon,salvage:preview.salvage,rewardIntel:structuredClone(preview.rewardIntel),boss:!!preview.boss};
 if(preview.boss||mystery)return {...publicInfo,concealed:true,classification:preview.boss?'Boss':'Mystery',map:null,tags:[]};
 const p=spatialProfile(s),identity=encounterIdentity(s),tags=[];
 tags.push(p.tiles<=24?'Compact':p.tiles>=49?'Large':'Standard');
 if(p.missing)tags.push('Irregular terrain');
 if(p.heroSpan>=4)tags.push('Split squad');
 if(p.objectiveSpan>=5)tags.push('Distributed objectives');
 if(identity.heightSpan>=3)tags.push('Steep elevation');
 if(identity.walls>=3)tags.push('Obstructed lanes');
 const intel=preview.battlefieldIntel;
 if(intel){
  tags.length=0;
  tags.push(intel.size+' battlefield',intel.shape,'Squad: '+intel.playerFormation,'Enemies: '+intel.enemyFormation);
  if(intel.advantage)tags.push(intel.advantage);
  if(intel.closeContact)tags.push('Close contact');
  if(intel.restrictedMovement)tags.push('Restricted movement');
  tags.push(...intel.terrain);
  if(p.objectiveSpan>=5)tags.push('Distributed objectives');
  const enemies=s.units.filter(u=>u.team==='enemy'&&u.hp>0);
  tags.push(`${enemies.length} ${enemies.length===1?'enemy':'enemies'}`);
  const ranged=enemies.filter(u=>u.kind==='marksman').length;
  if(ranged>=2)tags.push('Multiple marksmen');
  const fallen=s.units.filter(u=>u.team==='player'&&u.hp<=0).length;
  if(fallen)tags.push(`${fallen} ${fallen===1?'hero':'heroes'} unavailable`);
 }
 return {...publicInfo,concealed:false,classification:'Scouted',tileCount:p.tiles,tags:intel?tags:tags.slice(0,4),map:{
 encounter:s.encounter,
 tiles:s.coordinates.map(([q,r],i)=>({q,r,h:s.tiles[i].h,wall:!!s.tiles[i].wall,surface:s.tiles[i].surface,objective:(s.objective?.zone??[]).includes(i)})),
 units:s.units.filter(u=>u.hp>0).map(u=>({id:u.id,kind:u.kind,role:u.role??null,team:u.team,q:s.coordinates[u.pos][0],r:s.coordinates[u.pos][1],face:u.face,priorityTarget:s.objective?.kind==='assassinate'&&s.objective.target===u.id}))
 }};
}
