// Hex-native campaign layouts. The square reference is a design source, not a runtime dependency.
import {PRODUCTION_LAYOUTS_V15,ELIMINATION_CANDIDATE_IDS_V15,FORMATION_CANDIDATES_V15} from './hex-production-layouts-v15.mjs';
import {GEOMETRY_CANDIDATES_A5,DEPLOYMENT_DRAFTS_A5,ENEMY_DEPLOYMENT_DRAFTS_A5,MISSION_DRAFTS_A5} from './hex-geometry-candidates-a5.mjs';
const V15_BY_ID=new Map(PRODUCTION_LAYOUTS_V15.map(row=>['v15-'+row.id,row]));
for(const id of ELIMINATION_CANDIDATE_IDS_V15){
 const source=V15_BY_ID.get('v15-'+id);
 if(!source||source.objective==='elimination')throw Error('Invalid elimination adaptation '+id);
 V15_BY_ID.set('v15-'+id+'-elimination',{...source,id:id+'-elimination',objective:'elimination',layout:{...structuredClone(source.layout),objective:null}});
}
// Screened formations use the same encounter registry, route and save contracts.
for(const row of [...FORMATION_CANDIDATES_V15,...GEOMETRY_CANDIDATES_A5,...DEPLOYMENT_DRAFTS_A5,...ENEMY_DEPLOYMENT_DRAFTS_A5,...MISSION_DRAFTS_A5]){
 const id='v15-'+row.id;
 if(V15_BY_ID.has(id))throw Error('Duplicate formation encounter '+id);
 V15_BY_ID.set(id,row);
}
export const V15_ENCOUNTER_IDS=Object.freeze([...V15_BY_ID.keys()]);
import {SPATIAL_LAYOUTS_V11} from './hex-layout-v11.mjs';
// V12 changes only Refuge. Earlier expedition layouts remain frozen.
const SPATIAL_LAYOUTS_V12={refuge:{...structuredClone(SPATIAL_LAYOUTS_V11.refuge),players:[['v',-1,-1,0],['r',-1,1,0],['g',-2,2,0]],walls:[[2,-1]]}};
import {hexDisk} from './hex.mjs';
import {authoredFootprint,DEFAULT_HERO_DEPLOYMENT} from './hex-layout-authoring.mjs';
import {createState,CLASSES,MAX_AP,practice,occupant} from './hex-combat.mjs';
import {EXPANSION_LAYOUTS} from './hex-expansion.mjs';
import {REVISED_LAYOUTS,VARIETY_LAYOUTS} from './hex-layout-revisions.mjs';
export const ENCOUNTERS={
 ridge:{name:'Ridge Crossing',goal:'Defeat the enemy squad',brief:'Coordinate the squad. Use elevation to open a shot or create a downhill shove.'},
 defend:{name:'Gate Watch',goal:'Protect the gate for 3 rounds',brief:'Keep enemies off the gold gate until three enemy phases are completed. A breach loses the battle.'},
 capture:{name:'Twin Stones',goal:'Control the stones for 2 consecutive rounds',brief:'Occupy at least one gold stone and keep enemies off both at the end of each enemy phase. You have five rounds.'},
 escort:{name:'Courier Crossing',goal:'Deliver the Geomancer to the exit',brief:'Reach the gold exit with the living Geomancer within four rounds.'},
 survive:{name:'Last Light',goal:'Survive 3 enemy phases',brief:'Keep at least one squad member alive. Eliminating every enemy is not required.'},
 ford:{name:'Shallow Ford',goal:'Defeat the enemy squad',brief:'Split lanes around the muddy crossing. Reposition ignores mud.'},
 watchtower:{name:'Watchtower',goal:'Defeat the enemy squad',brief:'Challenge the high firing platform with terrain manipulation and alternate approaches.'},
 orchard:{name:'Ruined Orchard',goal:'Defeat the enemy squad',brief:'Use cover and multiple approach lanes to break the scattered patrol.'},
 spillway:{name:'Spillway',goal:'Defeat the enemy squad',brief:'Create downhill shove opportunities and avoid exposed ledges.'},
 warden:{name:'Iron Warden',goal:'Break the Warden’s shield formation',brief:'Adjacent allies strengthen the Warden’s frontal protection. Separate or flank the formation.'},
quarry:{"name":"Abandoned Quarry","goal":"Defeat the enemy squad","brief":"A low central basin is exposed to firing positions on both sides."},
causeway:{"name":"Sunken Causeway","goal":"Defeat the enemy squad","brief":"A narrow elevated route crosses slow terrain."},
switchback:{"name":"Switchback","goal":"Defeat the enemy squad","brief":"A zigzag ascent rewards repositioning and terrain manipulation."},
terraces:{"name":"Broken Terraces","goal":"Defeat the enemy squad","brief":"Separated elevated platforms create crossfire and displacement opportunities."},
redoubt:{"name":"Redoubt","goal":"Defeat the enemy squad","brief":"Two defenders protect a marksman behind a broken wall."},
ravine:{"name":"Ravine","goal":"Defeat the enemy squad","brief":"Shove threats from opposing ledges make positioning critical."},
citadel:{"name":"Citadel Approach","goal":"Defeat the enemy squad","brief":"High defenders and obstructed lanes demand coordinated elevation control."},
crownpath:{"name":"Crown Approach","goal":"Defeat the enemy squad","brief":"A mobile assault force threatens the squad from two elevation bands."},
oracle:{"name":"Storm Oracle","goal":"Defeat the enemy squad","brief":"The Oracle shoots for 2 extra damage from higher ground. Raise your squad or lower the Oracle."},
titan:{"name":"Stone Titan","goal":"Defeat the enemy squad","brief":"The Titan deals 2 extra damage when shoving. Stay away from ledges and blocked landing tiles."}
};
for(const [id,l] of Object.entries({...EXPANSION_LAYOUTS,...REVISED_LAYOUTS,...VARIETY_LAYOUTS})){const o=l.objective;ENCOUNTERS[id]={name:l.name,brief:l.brief,goal:!o?'Defeat the enemy squad':o[0]==='defend'?'Protect the gate for '+o[2]+' rounds':o[0]==='capture'?'Control the stones for 2 consecutive rounds':o[0]==='escort'?'Deliver the Geomancer to the exit':o[0]==='assassinate'?'Eliminate the priority target':o[0]==='rallypoint'?'Extract all surviving heroes':o[0]==='dominion'?'Control every site for 2 consecutive rounds':o[0]==='demolish'?'Lower all marked foundations to height '+o[3]:o[0]==='construct'?'Raise all marked earthworks to height '+o[3]:o[0]==='rescue'?'Extract the Geomancer and defeat all enemies':o[0]==='patrol'?'Visit every marked site at the end of an enemy phase':'Survive '+o[2]+' enemy phases'};}
const kinds={v:'vanguard',r:'ranger',g:'geomancer',b:'bulwark',m:'marksman',b2:'bulwark',sh:'shaper',me:'medic',as:'assassin',pk:'pikeman',sb:'saboteur',bo:'bombardier',sg:'geomguard'};
// Version 4 increases objective resistance without changing existing expedition layouts.
const OBJECTIVE_LAYOUTS={
 escort:{name:'Courier Crossing',brief:'Guide the Geomancer around the raised central ridge while the squad contests the crossing.',radius:4,enemies:[['b',1,-1,5],['m',2,0,4]],h:[[0,-1,2],[0,0,2],[1,0,1],[2,-1,1]],walls:[[0,-2],[0,2]],mud:[...Array.from({length:9},(_,i)=>[0,i-4]),...Array.from({length:8},(_,i)=>[1,i-4]),[2,1],[3,0]],objective:['escort',[[4,-2]],4,null]},
 stoneworks:{...EXPANSION_LAYOUTS.stoneworks,brief:'Lower both reinforced foundations while the squad protects the Geomancer.',h:[[0,-1,2],[1,0,2],[1,1,1]]},
 hillfort:{...EXPANSION_LAYOUTS.hillfort,brief:'Raise both earthworks from ground level while the squad holds off the approaching defenders.',h:[[1,-1,0],[1,0,0],[1,1,1]]}
};
for(const [id,l] of Object.entries(OBJECTIVE_LAYOUTS))ENCOUNTERS[id]={...ENCOUNTERS[id],brief:l.brief};
// Version 5 differentiates selected conventional encounters without changing
// deployment, total enemy HP, objective rules or earlier expedition layouts.
const COMPOSITION_LAYOUTS={
 quarry:{name:'Abandoned Quarry',brief:'A Bombardier overlooks the basin. Spread out across the quarry and displace defenders from their ledges.',radius:3,enemies:[['b',0,-1,6,'breaker'],['bo',2,-1,6],['b2',1,1,5,'sentinel']],h:[[0,0,-2],[0,1,-1],[1,0,-1],[2,-1,2],[0,-1,1],[1,1,1]],walls:[[1,-2]],mud:[],objective:null},
 causeway:{name:'Sunken Causeway',brief:'A Saboteur contests the muddy crossing while the defenders threaten the elevated route.',radius:3,enemies:[['b',0,-1,6,'breaker'],['sb',2,-1,5],['b2',1,1,5,'sentinel']],h:[[-1,0,1],[0,0,1],[1,0,1],[2,-1,1]],walls:[],mud:[[0,-1],[0,1],[1,-1],[1,1]],objective:null},
 terraces:{name:'Broken Terraces',brief:'A Shade crosses separated platforms without using their narrow approaches. Control the landing spaces.',radius:3,enemies:[['b',0,-1,6,'breaker'],['m',2,-1,6,'hunter'],['as',1,1,6]],h:[[-1,-1,1],[0,-1,2],[0,0,-1],[1,0,-2],[2,-1,2],[1,1,1]],walls:[[0,2]],mud:[],objective:null},
 redoubt:{name:'Redoubt',brief:'A Pikeman threatens the narrow approaches while the Sentinel protects the firing position.',radius:3,enemies:[['b',0,-1,8,'sentinel'],['m',2,-1,6,'hunter'],['pk',1,1,7]],h:[[0,-1,1],[2,-1,2],[1,1,1]],walls:[[0,0],[1,-1],[0,2]],mud:[],objective:null},
 citadel:{name:'Citadel Approach',brief:'A Stone Sentinel fortifies the high approach. Alter its elevation or attack from another position.',radius:3,enemies:[['b',0,-1,8,'sentinel'],['m',2,-1,6,'hunter'],['sg',1,1,8]],h:[[0,-1,2],[1,-1,1],[2,-1,2],[1,1,2],[0,1,1]],walls:[[0,0],[1,0]],mud:[],objective:null}
};
for(const [id,l] of Object.entries(COMPOSITION_LAYOUTS))ENCOUNTERS[id]={...ENCOUNTERS[id],brief:l.brief};
// Version 6: require more than the base Geomancer's opening two AP.
// Preserve sites, enemy deployments, deadlines and historical layouts.
const TERRAIN_WORK_LAYOUTS=Object.fromEntries([
 ['foundation',[2,1]],['sunkenaltar',[1,1]],['faultmonument',[2,2]],
 ['brokenobelisk',[2,2]],['riftfoundation',[1,2]],
 ['earthenwall',[-1,0]],['raisedroad',[-1,-1]],['stonecauseway',[-1,-1]],
 ['watchplatform',[0,0]],['riftbridge',[-2,-1]]
].map(([id,levels])=>{
 const l=EXPANSION_LAYOUTS[id],zone=l.objective[1];
 const h=l.h.filter(([q,r])=>!zone.some(([x,y])=>x===q&&y===r));
 return [id,{...l,h:[...h,...zone.map(([q,r],i)=>[q,r,levels[i]])]}];
}));
// Version 7: separate traversal objectives from immediate opening shortcuts.
// Keep alternate routes open; do not impose minimum-turn victory rules.
const TRAVERSAL_LAYOUTS={
 pilgrim:{...EXPANSION_LAYOUTS.pilgrim,mud:[[0,-3],[0,-2],[0,-1],[0,0],[0,1],[0,2],[0,3],[1,-3],[1,-2],[1,-1],[1,0],[1,1],[1,2]],objective:['escort',[[3,-2]],5]},
 extraction:{...EXPANSION_LAYOUTS.extraction,mud:[[0,-3],[0,-2],[0,-1],[0,0],[0,1],[0,2],[0,3],[1,-3],[1,-2],[1,-1],[1,0],[1,1],[1,2]],objective:['rallypoint',[[3,-2],[3,-1],[3,0]],5]},
 lastbridge:{...EXPANSION_LAYOUTS.lastbridge,mud:[...Array.from({length:9},(_,i)=>[0,i-4]),...Array.from({length:8},(_,i)=>[1,i-4]),...Array.from({length:7},(_,i)=>[2,i-4])],objective:['rallypoint',[[4,-3],[4,-2],[4,-1]],6]},
 lostcourier:{...EXPANSION_LAYOUTS.lostcourier,mud:[[0,-3],[0,-2],[0,-1],[0,0],[0,1],[0,2],[0,3],[1,-3],[1,-2],[1,-1],[1,0],[1,1],[1,2]],objective:['rescue',[[3,-2]],7,null]},
 farstones:{...EXPANSION_LAYOUTS.farstones,objective:['patrol',[[-3,-1],[2,0],[4,-3]],5]},
 longroad:{...EXPANSION_LAYOUTS.longroad,h:[[0,0,2],[1,0,2],[2,0,1],[3,-1,1],[0,1,1]],walls:[[0,-1],[1,-2],[1,1]],mud:[[0,2],[1,2]],enemies:[['b',2,-2,7,'breaker'],['m',3,-1,6,'hunter'],['b2',2,1,6,'sentinel']]}
};
// Version 8: refine crossing resistance and provide conventional climbing
// approaches to elevated objectives without removing their height advantage.
const ACCESS_LAYOUTS={
 pilgrim:{...TRAVERSAL_LAYOUTS.pilgrim,mud:[[0,-3],[0,-2],[0,-1],[0,0],[0,1],[0,2],[0,3],[1,0],[1,1]],walls:[[1,-2],[0,-1]]},
 longroad:{...TRAVERSAL_LAYOUTS.longroad,mud:[...Array.from({length:9},(_,i)=>[0,i-4]),...Array.from({length:8},(_,i)=>[1,i-4])]},
 farhaven:{...EXPANSION_LAYOUTS.farhaven,h:[...EXPANSION_LAYOUTS.farhaven.h,[3,-2,1]]},
 threepaths:{...EXPANSION_LAYOUTS.threepaths,h:[...EXPANSION_LAYOUTS.threepaths.h,[-2,-1,1],[-1,2,1],[2,-2,1]]},
 riftpatrol:{...EXPANSION_LAYOUTS.riftpatrol,h:[...EXPANSION_LAYOUTS.riftpatrol.h,[-1,-1,1],[2,-2,1],[2,1,1]]}
};
// Version 9: create covered approach routes and reduce concentrated opening
// firing pressure without changing enemy statistics or objective deadlines.
const PRESSURE_LAYOUTS={
 citadelgate:{...EXPANSION_LAYOUTS.citadelgate,h:[[0,-1,1],[1,-1,1],[2,-1,1],[3,-1,2],[2,1,1]],walls:[[0,0],[1,0],[1,-2]],enemies:[['b',1,-1,8,'warden'],['m',3,-1,6,'hunter'],['b2',2,1,8,'breaker']]},
 oraclehunt:{...EXPANSION_LAYOUTS.oraclehunt,h:[[0,-1,1],[2,-1,1],[3,-1,2],[1,1,1]],walls:[[0,0],[1,0]],enemies:[['b',0,-1,8,'breaker'],['m',3,-1,6,'oracle'],['sh',2,1,7,null]]},
 triad:{...EXPANSION_LAYOUTS.triad,h:[[0,-1,1],[0,0,1],[0,1,1]],walls:[[1,0],[2,0]],enemies:[['b',1,-1,7,'breaker'],['m',3,-2,6,'hunter'],['me',1,1,6,null]]},
 threepaths:{...ACCESS_LAYOUTS.threepaths,enemies:[['pk',1,-2,6,null],['sb',2,-2,5,null]],walls:[[2,0],[1,0]]}
};
// Version 10 accepts only the demonstrated version-nine objectives.
// Boss ledges retain their drops, but gain intermediate escape steps.
const ACCEPTED_LAYOUTS={
 citadelgate:EXPANSION_LAYOUTS.citadelgate,
 oraclehunt:EXPANSION_LAYOUTS.oraclehunt,
 gravelord:{...EXPANSION_LAYOUTS.gravelord,h:[...EXPANSION_LAYOUTS.gravelord.h,[0,-1,-1],[0,1,-1]]},
 lasttitan:{...EXPANSION_LAYOUTS.lasttitan,h:[...EXPANSION_LAYOUTS.lasttitan.h,[-1,1,1],[1,0,-1],[1,-1,1]]},
 riftwarden:{...EXPANSION_LAYOUTS.riftwarden,h:[...EXPANSION_LAYOUTS.riftwarden.h,[-1,1,1],[1,0,-1],[0,-1,1]]},
 obsidian:{...EXPANSION_LAYOUTS.obsidian,h:[...EXPANSION_LAYOUTS.obsidian.h,[-1,-1,1],[0,-2,1],[1,-1,1]]},
 worldbreaker:{...EXPANSION_LAYOUTS.worldbreaker,h:[...EXPANSION_LAYOUTS.worldbreaker.h,[-1,1,1],[1,0,-1],[0,-1,1]]}
};
// V14 freezes the accepted Far Haven rescue corridor without importing experimental data.
const SPATIAL_LAYOUTS_V14={farhaven:{radius:4,players:[['v',-2,1,0],['r',-2,-1,0],['g',-1,3,5]],enemies:[['sg',0,-1,7,null,3],['b',2,0,5,'breaker',3],['me',3,-2,5,null,3]],h:[[4,-2,1],[3,-2,1],[0,3,1],[-3,1,1],[-1,3,1]],walls:[[1,0],[2,-1]],mud:[[1,1]],objective:['rescue',[[4,-2]],7,null]}};
export function encounterState(id,hp=null,mods=[],layoutVersion=10,layoutOverride=null){
 const variant=V15_BY_ID.get(id);
 if(variant){
  if(layoutVersion<15)throw Error('Encounter requires layout version 15');
  const state=encounterState(variant.base,hp,mods,layoutVersion,layoutOverride??variant.layout);
  state.encounter=id;return state;
 }
 if(!ENCOUNTERS[id])throw Error('Unknown encounter');
 let s;
 if(id==='ridge'&&!layoutOverride){s=practice();s.encounter=id;}else{
 const layout=layoutOverride??(layoutVersion>=14?SPATIAL_LAYOUTS_V14[id]:null)??(layoutVersion>=12?SPATIAL_LAYOUTS_V12[id]:null)??(layoutVersion>=11?SPATIAL_LAYOUTS_V11[id]:null)??(layoutVersion>=10?ACCEPTED_LAYOUTS[id]:null)??(layoutVersion>=9?PRESSURE_LAYOUTS[id]:null)??(layoutVersion>=8?ACCESS_LAYOUTS[id]:null)??(layoutVersion>=7?TRAVERSAL_LAYOUTS[id]:null)??(layoutVersion>=6?TERRAIN_WORK_LAYOUTS[id]:null)??(layoutVersion>=5?COMPOSITION_LAYOUTS[id]:null)??(layoutVersion>=4?OBJECTIVE_LAYOUTS[id]:null)??(layoutVersion>=3?VARIETY_LAYOUTS[id]:null)??(layoutVersion>=2?REVISED_LAYOUTS[id]:null)??EXPANSION_LAYOUTS[id];const custom=layout&&(layoutOverride||layout.omit||layout.players||layout.enemies?.some(e=>e.length>5));const cells=(custom?authoredFootprint(layout):hexDisk(layout?.radius??3)).map(coord=>({coord,h:0}));
 const at=(q,r)=>cells.findIndex(c=>c.coord[0]===q&&c.coord[1]===r);
 const set=(entries,fn)=>entries.forEach(([q,r,h])=>fn(cells[at(q,r)],h));
 const heights=e=>set(e,(c,h)=>c.h=h),walls=e=>set(e,c=>{c.wall=true;c.immutable=true;}),mud=e=>set(e,c=>c.surface='mud');
 const units=[];const add=(id,q,r,face,hp=CLASSES[kinds[id]].hp,role)=>units.push({id,kind:kinds[id],team:['v','r','g'].includes(id)?'player':'enemy',pos:at(q,r),hp,face,ap:MAX_AP,...(role?{role}:{})});
 for(const [id,q,r,face=0] of layout?.players??DEFAULT_HERO_DEPLOYMENT)add(id,q,r,face);
 let objective=null;
 if(layout){for(const [k,q,r,h,role,face=3] of layout.enemies)add(k,q,r,face,h,role);heights(layout.h);walls(layout.walls);mud(layout.mud);if(layout.objective){const [kind,zone,limit,target]=layout.objective;objective={kind,zone:zone.map(([q,r])=>at(q,r)),limit,held:0,...(kind==='assassinate'?{target}:{}),...(['construct','demolish'].includes(kind)?{height:target}:{}),...(['escort','rescue'].includes(kind)?{escort:'g'}:{}),...(kind==='patrol'?{visited:[]}: {})};if(kind==='defend')for(const i of objective.zone)cells[i].immutable=true;}}
 else if(id==='defend'){add('b',1,-1,3,5);add('m',2,-1,3,4);add('b2',1,1,3,3);heights([[-1,-1,1],[-1,0,1],[0,1,1]]);walls([[0,-2],[0,2]]);objective={kind:id,zone:[at(-3,1)],limit:3,held:0};cells[at(-3,1)].immutable=true;}
 else if(id==='capture'){add('b',1,0,3,5);add('m',2,-1,3,4);heights([[0,0,1],[0,-1,1],[1,0,1]]);walls([[1,-2],[-1,-1]]);objective={kind:id,zone:[at(0,0),at(0,-1)],limit:5,held:0};}
 else if(id==='escort'){add('b',1,-1,3,5);add('m',2,0,3,4);heights([[0,-1,2],[0,0,2],[1,0,1],[2,-1,1]]);walls([[0,-2],[0,2]]);objective={kind:id,zone:[at(3,-1)],limit:4,held:0,escort:'g'};}
 else if(id==='survive'){add('b',1,-1,3,6);add('m',2,-1,3,5);add('b2',1,1,3,4);walls([[0,-1],[0,1]]);heights([[-1,0,1],[1,0,1]]);objective={kind:id,zone:[],limit:3,held:0};}
 else if(id==='ford'){add('b',0,-1,3,5);add('m',2,-1,3,4);add('b2',1,1,3,3);mud([[0,0],[0,1],[0,2],[0,-1]]);walls([[1,-2],[-1,2]]);heights([[2,-1,1],[1,0,1]]);}
 else if(id==='watchtower'){add('b',0,-1,3,5,'sentinel');add('m',2,-1,3,4);add('b2',1,1,3,3);heights([[2,-1,2],[1,-1,1],[0,-1,1],[1,0,1]]);walls([[0,0],[2,-2]]);}
 else if(id==='orchard'){add('b',0,-2,3,5);add('m',2,-1,3,5);add('b2',1,2,3,4);walls([[-1,-1],[0,1],[1,0]]);heights([[0,-1,1],[1,-1,1]]);mud([[0,0]]);}
 else if(id==='spillway'){add('b',-1,0,3,6);add('m',2,-1,3,5);add('b2',1,1,3,4);heights([[-2,0,1],[-1,0,1],[0,0,-2],[1,0,-1],[2,-1,2],[1,1,1]]);walls([[0,-2]]);}
 else if(id==='warden'){add('b',0,0,3,9,'warden');add('m',2,-1,3,5);add('b2',0,-1,3,4,'sentinel');heights([[0,0,1],[0,-1,1],[2,-1,2],[1,-1,1]]);walls([[1,0],[1,-2]]);}
 else if(id==='quarry'){add('b',0,-1,3,6,'breaker');add('m',2,-1,3,6,'hunter');add('b2',1,1,3,5,'sentinel');heights([[0,0,-2],[0,1,-1],[1,0,-1],[2,-1,2],[0,-1,1],[1,1,1]]);walls([[1,-2]]);mud([]);}
 else if(id==='causeway'){add('b',0,-1,3,6,'breaker');add('m',2,-1,3,5,'hunter');add('b2',1,1,3,5,'sentinel');heights([[-1,0,1],[0,0,1],[1,0,1],[2,-1,1]]);walls([]);mud([[0,-1],[0,1],[1,-1],[1,1]]);}
 else if(id==='switchback'){add('b',0,-1,3,7,'breaker');add('m',2,-1,3,6,'hunter');add('b2',1,1,3,5,'sentinel');heights([[-1,0,1],[0,0,2],[0,-1,1],[1,-1,2],[2,-1,2],[1,1,1]]);walls([[0,1],[1,-2]]);mud([]);}
 else if(id==='terraces'){add('b',0,-1,3,6,'breaker');add('m',2,-1,3,6,'hunter');add('b2',1,1,3,6,'sentinel');heights([[-1,-1,1],[0,-1,2],[0,0,-1],[1,0,-2],[2,-1,2],[1,1,1]]);walls([[0,2]]);mud([]);}
 else if(id==='redoubt'){add('b',0,-1,3,8,'sentinel');add('m',2,-1,3,6,'hunter');add('b2',1,1,3,7,'breaker');heights([[0,-1,1],[2,-1,2],[1,1,1]]);walls([[0,0],[1,-1],[0,2]]);mud([]);}
 else if(id==='ravine'){add('b',-1,0,3,8,'breaker');add('m',2,-1,3,6,'hunter');add('b2',1,1,3,7,'breaker');heights([[-2,0,1],[-1,0,1],[0,0,-2],[0,1,-2],[1,0,1],[2,-1,2],[1,1,1]]);walls([]);mud([]);}
 else if(id==='citadel'){add('b',0,-1,3,8,'sentinel');add('m',2,-1,3,6,'hunter');add('b2',1,1,3,8,'breaker');heights([[0,-1,2],[1,-1,1],[2,-1,2],[1,1,2],[0,1,1]]);walls([[0,0],[1,0]]);mud([]);}
 else if(id==='crownpath'){add('b',-1,0,3,9,'breaker');add('m',2,-1,3,6,'skirmisher');add('b2',1,1,3,8,'breaker');heights([[-2,0,1],[-1,0,1],[0,0,1],[2,-1,2],[1,1,1],[0,1,-1]]);walls([[1,-2]]);mud([]);}
 else if(id==='oracle'){add('b',0,-1,3,7,'breaker');add('m',2,-1,3,6,'oracle');add('b2',1,1,3,5,'sentinel');heights([[0,-1,1],[2,-1,2],[1,-1,1],[1,1,1]]);walls([[0,0]]);mud([]);}
 else if(id==='titan'){add('b',-1,0,3,9,'titan');add('m',2,-1,3,6,'hunter');add('b2',1,1,3,5,'sentinel');heights([[-2,0,1],[-1,0,1],[0,0,-2],...(layoutVersion>=3?[[1,0,-1]]:[]),[2,-1,2],[1,1,1]]);walls([[0,-2]]);mud([]);}
 // V13 changes only the production Storm Court elevation; explicit experiments remain untouched.
 if(id==='stormcourt'&&layoutVersion>=13&&!layoutOverride)heights([[3,0,1]]);
 s=createState(cells,units,{encounter:id,objective});
 }
 if(hp)for(const u of s.units)if(u.team==='player')u.hp=hp[u.id];
 s.modifiers=[...mods];for(const u of s.units.filter(u=>u.team==='player')){if(mods.includes('tempo-'+u.id)){u.baseAP=3;u.ap=3;}if(mods.includes('reserve-'+u.id))u.reserveCapacity=2;}return s;
}

// Separate metadata from the historical catalog so legacy enumeration stays stable.
const V15_NAMES=["Forked Watch","Broken Passage","Highland Hunt","Sheltered Stand","Crooked Crossing","Twin Rise","Narrow Retreat","Sunken Foundations","Terrace Works","Crossroad Guard","Hollow Stones","Basin Stand","Branching Gate","Split Watch","Broken Stones","Slanted Foundations","Lowland Stones","High Terrace","Last Stand","Upper Works","Central Stones","Lost Courier","Broken Foundations","Basin Ruins","Stone Shelter","Forked Patrol"];
const formationTitle=key=>key.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
const V15_SOURCE_NAMES=new Map(PRODUCTION_LAYOUTS_V15.map((row,i)=>[row.id,V15_NAMES[i]]));
export function encounterMetadata(id){
 const row=V15_BY_ID.get(id);
 if(!row)return ENCOUNTERS[id];
 const [kind,zone,limit,target]=row.layout.objective??['elimination',[],0,null];
 const goals={
 elimination:'Defeat the enemy squad',
 survive:'Survive '+limit+' enemy phases',
 defend:'Protect the gate for '+limit+' enemy phases',
 capture:'Control the stones for 2 consecutive rounds',
 escort:'Deliver the Geomancer to the exit within '+limit+' rounds',
 rescue:'Extract the Geomancer and defeat all enemies within '+limit+' rounds',
 patrol:'Visit all '+zone.length+' marked sites within '+limit+' rounds',
 rallypoint:'Extract all surviving heroes within '+limit+' rounds',
 construct:'Raise all marked earthworks to height '+target,
 demolish:'Lower all marked foundations to height '+target,
 assassinate:'Defeat the marked enemy within '+limit+' rounds'
 };
 const source=row.formation?PRODUCTION_LAYOUTS_V15.find(source=>row.id.startsWith(source.id+'-')):null;
 const name=row.name??(row.formation?(V15_SOURCE_NAMES.get(source?.id)??formationTitle(row.archetype))+' · '+formationTitle(row.formation)+(kind==='elimination'?'':' · '+formationTitle(kind)):id.endsWith('-elimination')?V15_SOURCE_NAMES.get(row.id.slice(0,-12))+' Skirmish':V15_SOURCE_NAMES.get(row.id));
 return {name,goal:goals[kind],brief:goals[kind]+(kind==='elimination'||kind==='survive'||kind==='defend'||kind==='escort'||kind==='rescue'||kind==='patrol'||kind==='rallypoint'||kind==='assassinate'?'.':'. Round limit: '+limit+'.'),archetype:row.archetype,opening:row.opening,...(row.formation?{formation:row.formation}:{})};
}

export function objectiveInfo(s){
 const e=encounterMetadata(s.encounter),o=s.objective;if(!o)return {goal:e?.goal??'Defeat the enemy squad',progress:''};
 const completed=s.phase==='player'?s.round-1:s.round-1;const progress=o.kind==='patrol'?'Visited '+(o.visited?.length??0)+'/'+o.zone.length+' · Round '+s.round+'/'+o.limit:['construct','demolish'].includes(o.kind)?'Completed '+o.zone.filter(p=>o.kind==='construct'?s.tiles[p].h>=o.height:s.tiles[p].h<=o.height).length+'/'+o.zone.length+' · Round '+s.round+'/'+o.limit:o.kind==='rescue'?'Round '+s.round+'/'+o.limit:['capture','dominion'].includes(o.kind)?'Held '+o.held+'/2 · Round '+s.round+'/'+o.limit:['escort','assassinate','rallypoint'].includes(o.kind)?'Round '+s.round+'/'+o.limit:o.kind==='defend'||o.kind==='survive'?'Enemy phases '+Math.min(o.limit,completed)+'/'+o.limit:'';
 return {goal:e?.goal??(o.kind==='construct'?'Raise all marked earthworks to height '+o.height:o.kind==='demolish'?'Lower all marked foundations to height '+o.height:o.kind==='escort'?'Deliver the Geomancer to the exit':o.kind==='rallypoint'?'Extract all surviving heroes':o.kind==='rescue'?'Extract the Geomancer and defeat all enemies':'Complete the marked objective'),progress:s.outcome?s.resultReason:progress};
}
