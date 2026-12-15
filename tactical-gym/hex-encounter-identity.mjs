// Structural encounter identity, derived from authored hex state, not difficulty ratings.
import {ENCOUNTERS,encounterState} from './hex-encounters.mjs';
import {alive,targets,unitActions,actionSpec,previewAction,copy,act,unit} from './hex-combat.mjs';
export const OBJECTIVE_TYPES={combat:['Combat','battle'],defend:['Defense','shield'],capture:['Control','capture'],dominion:['Control all sites','capture'],escort:['Escort','escort'],survive:['Survival','survive'],assassinate:['Priority target','target'],rallypoint:['Extraction','escort'],demolish:['Demolition','demolish'],construct:['Construction','construct'],rescue:['Rescue','heal'],patrol:['Patrol','expedition']};
export function encounterIdentity(s){
 const enemies=alive(s).filter(u=>u.team==='enemy'),kind=s.objective?.kind??'combat', [label,icon]=OBJECTIVE_TYPES[kind]??OBJECTIVE_TYPES.combat;
 const heights=s.tiles.filter(t=>!t.wall).map(t=>t.h),walls=s.tiles.filter(t=>t.wall).length,mud=s.tiles.filter(t=>t.surface==='mud').length;
 const deployment=enemies.map(u=>s.coordinates[u.pos].join(',')).sort().join('|');const composition=enemies.map(u=>u.kind).sort().join('+'),roles=enemies.map(u=>u.role??u.kind).sort().join('+');
 const tags=[];if(Math.max(...heights)-Math.min(...heights)>=3)tags.push('Steep elevation');if(walls>=3)tags.push('Obstructed lanes');if(mud>=3)tags.push('Mud');if(enemies.some(u=>u.kind==='medic'))tags.push('Enemy healing');if(enemies.some(u=>u.kind==='bombardier'))tags.push('Area attacks');if(enemies.some(u=>u.kind==='assassin'))tags.push('Leaping enemies');if(enemies.some(u=>u.kind==='pikeman'))tags.push('Extended reach');if(enemies.some(u=>u.kind==='shaper'||u.kind==='geomguard'))tags.push('Terrain manipulation');
 return {id:s.encounter,kind,label,icon,composition,roles,deployment,tags,walls,mud,tiles:s.tiles.length,heightSpan:Math.max(...heights)-Math.min(...heights),enemyHP:enemies.reduce((n,u)=>n+u.hp,0),enemyCount:enemies.length,limit:s.objective?.limit??null,sites:s.objective?.zone.length??0};
}
export function encounterCatalog(){return Object.keys(ENCOUNTERS).map(id=>encounterIdentity(encounterState(id)));}
function attackOptions(s){const out=[];for(const u of alive(s).filter(u=>u.team==='player'))for(const a of unitActions(s,u.id)){if(!['enemy','unit'].includes(actionSpec(s,u.id,a)?.target))continue;for(const pos of targets(s,u.id,a)){const p=previewAction(s,u.id,a,pos);if(p.ok){const damage=(p.damageDetails??[]).filter(d=>unit(s,d.id)?.team==='enemy').reduce((n,d)=>n+d.amount,0);if(damage>0)out.push({id:u.id,action:a,pos,damage});}}}return out;}
export function openingProbe(s){
 const base=attackOptions(s),lookup=new Map(base.map(a=>[a.id+':'+a.action+':'+a.pos,a.damage])),examples=[];let terrainActions=0,improvedSetups=0;
 for(const u of alive(s).filter(u=>u.team==='player'))for(const a of unitActions(s,u.id).filter(a=>['raise','lower'].includes(a)))for(const pos of targets(s,u.id,a)){
  terrainActions++;const next=copy(s);if(!act(next,u.id,a,pos).ok)continue;
  const gains=attackOptions(next).filter(x=>x.id!==u.id&&x.damage>(lookup.get(x.id+':'+x.action+':'+x.pos)??0));
  if(gains.length){improvedSetups++;if(examples.length<3)examples.push({setup:[u.id,a,pos],follow:gains[0]});}
 }
 return {id:s.encounter,directAttacks:base.length,terrainActions,improvedSetups,examples};
}


// S05-D: distinguish structural pressure from a theme or difficulty rating.
// Counts are deterministic and cheap; they do not simulate an enemy turn.
export function encounterPressure(s){
 const enemies=alive(s).filter(u=>u.team==='enemy'),heroes=alive(s).filter(u=>u.team==='player');
 const at=u=>s.tiles[u.pos];
 const pressure={objective:s.objective?.kind??'combat',deadline:s.objective?.limit??null,sites:s.objective?.zone.length??0,
  ranged:enemies.filter(u=>['marksman','saboteur','bombardier','medic'].includes(u.kind)).length,
  displacement:enemies.filter(u=>unitActions(s,u.id).includes('shove')).length,
  terrain:enemies.filter(u=>unitActions(s,u.id).some(a=>['raise','lower','bog','pinning'].includes(a))).length,
  elevated:enemies.filter(u=>heroes.some(h=>at(u).h-at(h).h>=2)).length,
  healing:enemies.filter(u=>u.kind==='medic').length,
  area:enemies.filter(u=>u.kind==='bombardier').length,
  leap:enemies.filter(u=>unitActions(s,u.id).includes('leap')).length};
 return pressure;
}
