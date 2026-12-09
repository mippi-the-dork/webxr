// The renderer, input and AR providers consume this simulation; none own game state.
export const SIZE=7, MAX_HEIGHT=2, MAX_AP=2;
export const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
export const CLASSES={
 vanguard:{name:'Vanguard',hp:12,actions:['move','strike','shove'],description:'Controls space with strikes and displacements.'},
 ranger:{name:'Ranger',hp:8,actions:['move','shoot','reposition'],description:'Exploits firing lanes and elevation.'},
 geomancer:{name:'Geomancer',hp:9,actions:['move','raise','lower'],description:'Changes the battlefield for the whole squad.'},
 bulwark:{name:'Bulwark',hp:9,actions:['move','strike'],description:'Frontal shield reduces direct damage by 2.'},
 marksman:{name:'Marksman',hp:6,actions:['move','shoot'],description:'Seeks firing lanes and higher ground.'}
};
// Optional authored enemy roles; the standard campaign keeps its original AI.
export const ENEMY_ROLES={warden:{name:'Iron Warden',description:'Extra frontal protection while an adjacent ally survives.'},oracle:{name:'Storm Oracle',description:'Shots from higher ground deal 2 extra damage.'},titan:{name:'Stone Titan',description:'Shoves deal 2 extra initial damage and threaten falls and collisions.'},
 sentinel:{name:'Sentinel',description:'Holds its post, strikes adjacent foes and does not pursue.'},
 skirmisher:{name:'Skirmisher',description:'Withdraws when an enemy is adjacent if it can open a firing lane at safer distance, then shoots.'},
 breaker:{name:'Breaker',description:'Uses Shove instead of Strike when it can inflict a fall, edge impact or collision.'},
 hunter:{name:'Hunter',description:'Prioritizes vulnerable targets at lower elevation when it has a clear shot.'}
};
export function unitName(u){return ENEMY_ROLES[u.role]?.name??CLASSES[u.kind].name;}
export function unitDescription(u){return CLASSES[u.kind].description+(ENEMY_ROLES[u.role]?' '+ENEMY_ROLES[u.role].description:'');}
export const ACTIONS={
 pebble:{name:'Stone Toss',cost:2,range:2,target:'enemy',damage:2,description:'Emergency attack when the Geomancer is the last surviving hero. Requires a clear firing line.'},
 move:{name:'Move',cost:1,range:3,target:'tile',description:'Walk up to 3 tiles; climb or descend one level per step.'},
 strike:{name:'Strike',cost:1,range:1,target:'enemy',damage:3,description:'Deal 3 damage to an adjacent foe within one elevation level.'},
 shove:{name:'Shove',cost:1,range:1,target:'unit',damage:1,description:'Push an adjacent unit one tile; collisions and falls deal damage. Can push allies.'},
 shoot:{name:'Shoot',cost:1,range:4,target:'enemy',damage:3,description:'Deal 3 damage along a clear firing line within 4 tiles.'},
 reposition:{name:'Reposition',cost:1,range:4,target:'tile',description:'Traverse up to 4 tiles, including steps of two levels.'},
 raise:{name:'Raise',cost:1,range:3,target:'terrain',delta:1,description:'Raise a mutable tile by one level, carrying its occupant.'},
 lower:{name:'Lower',cost:1,range:3,target:'terrain',delta:-1,description:'Lower a mutable tile by one level, carrying its occupant.'},
 rally:{name:'Rally',cost:1,range:2,target:'ally',description:'Restore 1 AP to an ally who has spent AP. Cannot exceed 2 AP.'},
 bulwark:{name:'Shield Bash',cost:1,range:1,target:'enemy',damage:2,description:'Damage an adjacent enemy without frontal shield reduction.'},
 leap:{name:'Leap',cost:1,range:3,target:'tile',description:'Jump directly to an unoccupied tile, ignoring intervening terrain.'},
 bog:{name:'Bog',cost:1,range:3,target:'terrain',description:'Turn a mutable grass tile into mud without changing elevation.'},
 excavate:{name:'Excavate',cost:1,range:2,target:'terrain',delta:-2,description:'Lower a height-2 tile directly to height 0.'},
 rune:{name:'Rune Mend',cost:2,range:2,target:'ally',description:'Restore up to 3 HP to a living ally.'},
 cleave:{name:'Cleave',cost:2,range:1,target:'enemy',damage:3,description:'Strike the target and all other adjacent enemies within one elevation level.'},
 snipe:{name:'Snipe',cost:2,range:6,target:'enemy',damage:6,description:'A powerful long-range shot requiring a clear firing line.'},
 terraform:{name:'Terraform',cost:2,range:3,target:'terrain',delta:1,description:'Raise a tile and its eligible cardinal neighbors by one level.'},
 guard:{name:'Guard',cost:1,range:1,target:'ally',description:'Protect an adjacent ally: the next direct enemy hit is reduced by 2 while the Vanguard remains adjacent. Expires next player phase.'}
};
// Expedition modifiers are scoped to the battle state and never modify base specs.
export const EXPANSION_MODIFIERS={
 "march": {
  "name": "Forced March",
  "unit": "v",
  "rarity": "uncommon",
  "description": "Move has one extra movement point."
 },
 "flank": {
  "name": "Flanking Strike",
  "unit": "v",
  "rarity": "uncommon",
  "description": "Strike deals 2 extra damage from behind."
 },
 "ledgeforce": {
  "name": "Ledge Force",
  "unit": "v",
  "rarity": "rare",
  "description": "Shove falls deal 1 extra damage."
 },
 "collisionforce": {
  "name": "Crushing Impact",
  "unit": "v",
  "rarity": "rare",
  "description": "Shove collisions deal 1 extra damage to the displaced enemy."
 },
 "edgeforce": {
  "name": "Boundary Break",
  "unit": "v",
  "rarity": "rare",
  "description": "Shove edge impacts deal 1 extra damage."
 },
 "surefoot": {
  "name": "Surefooted",
  "unit": "r",
  "rarity": "uncommon",
  "description": "Move ignores mud movement penalties."
 },
 "closeaim": {
  "name": "Close Aim",
  "unit": "r",
  "rarity": "uncommon",
  "description": "Shoot deals 1 extra damage at range 1 or 2."
 },
 "farshot": {
  "name": "Far Shot",
  "unit": "r",
  "rarity": "rare",
  "description": "Shoot deals 1 extra damage at range 4 or beyond."
 },
 "rearshot": {
  "name": "Rear Shot",
  "unit": "r",
  "rarity": "rare",
  "description": "Shoot deals 2 extra damage from behind."
 },
 "steadyshot": {
  "name": "Steady Shot",
  "unit": "r",
  "rarity": "uncommon",
  "description": "Shoot deals 1 extra damage at equal elevation."
 },
 "earthwalk": {
  "name": "Earthwalk",
  "unit": "g",
  "rarity": "uncommon",
  "description": "Move ignores mud movement penalties."
 },
 "stonepath": {
  "name": "Stone Path",
  "unit": "g",
  "rarity": "uncommon",
  "description": "Move has one extra movement point."
 },
 "uplift": {
  "name": "Uplift",
  "unit": "g",
  "rarity": "rare",
  "description": "Raise an allied occupied tile to restore 1 HP to its occupant."
 },
 "subsidence": {
  "name": "Subsidence",
  "unit": "g",
  "rarity": "rare",
  "description": "Lower an enemy occupied tile to deal 1 damage."
 },
 "landslide": {
  "name": "Landslide",
  "unit": "g",
  "rarity": "rare",
  "description": "Lower also affects an eligible tile behind the target."
 }
};
export const MODIFIERS={...EXPANSION_MODIFIERS,
 edge:{name:'Keen Edge',unit:'v',description:'Vanguard Strike deals 4 damage instead of 3.'},
 sight:{name:'Long Sight',unit:'r',description:'Ranger Shoot reaches 5 tiles instead of 4.'},
 reach:{name:'Earth Reach',unit:'g',description:'Geomancer Raise and Lower reach 4 tiles instead of 3.'},
 aftershock:{name:'Aftershock',unit:'v',description:'After a shove causes a fall, deal 2 damage to other enemies adjacent to the landing tile at its elevation.'},
 ricochet:{name:'Ricochet',unit:'r',description:'Shoot also deals 2 damage to the first enemy on the straight continuation of the shot, up to 2 tiles beyond the first target. Allies and terrain stop it.'},
 fault:{name:'Fault Line',unit:'g',description:'Raise or Lower also affects the next tile away from the Geomancer if mutable and within elevation limits.'},
 pursuit:{name:'Pursuit',unit:'v',description:'After a lethal Strike, refund its AP once per action. Requires a living target and cannot exceed 2 AP.'},
 highground:{name:'High Ground',unit:'r',description:'Shoot deals 2 additional damage when the Ranger is above the target.'},
 tremor:{name:'Tremor',unit:'g',description:'Lower an enemy-occupied tile to deal 2 damage to that enemy.'},
 shieldmaster:{name:'Shieldmaster',unit:'v',requires:'guardian',rarity:'legendary',description:'Unlock Shield Bash: bypass frontal armor.'},
 commander:{name:'Commander',unit:'v',requires:'warlord',rarity:'legendary',description:'Unlock Rally: transfer one AP to an ally.'},
 windwalker:{name:'Windwalker',unit:'r',requires:'scout',rarity:'legendary',description:'Unlock Leap: jump over intervening terrain.'},
 mirecraft:{name:'Mirecraft',unit:'r',requires:'trapper',rarity:'legendary',description:'Unlock Bog: create movement-slowing mud.'},
 deepcut:{name:'Deep Cut',unit:'g',requires:'elementalist',rarity:'legendary',description:'Unlock Excavate: lower height-2 terrain in one action.'},
 liferune:{name:'Life Rune',unit:'g',requires:'runesmith',rarity:'legendary',description:'Unlock Rune Mend: restore 3 HP to a living ally.'},
 whirlwind:{name:'Whirlwind',unit:'v',requires:'berserker',rarity:'legendary',description:'Unlock Cleave: 2 AP to strike all adjacent enemies.'},
 marksmanmaster:{name:'Perfect Shot',unit:'r',requires:'sniper',rarity:'legendary',description:'Unlock Snipe: 2 AP, 6 range, 6 damage.'},
 worldshape:{name:'Worldshaper',unit:'g',requires:'earthshaper',rarity:'legendary',description:'Unlock Terraform: raise a cross-shaped area for 2 AP.'},
 guardian:{name:'Guardian Stone',unit:'v',description:'Job Stone: unlock Guard without Bulwark Stance.',job:true,rarity:'rare'},
 berserker:{name:'Berserker Stone',unit:'v',description:'Job Stone: Strike deals 1 extra damage.',job:true,rarity:'rare'},
 warlord:{name:'Warlord Stone',unit:'v',description:'Job Stone: Shove deals 1 extra initial damage.',job:true,rarity:'rare'},
 sniper:{name:'Sniper Stone',unit:'r',description:'Job Stone: Shoot reaches one extra tile.',job:true,rarity:'rare'},
 scout:{name:'Scout Stone',unit:'r',description:'Job Stone: Reposition reaches one extra tile.',job:true,rarity:'rare'},
 trapper:{name:'Trapper Stone',unit:'r',description:'Job Stone: shots against enemies in mud deal 2 extra damage.',job:true,rarity:'rare'},
 earthshaper:{name:'Earthshaper Stone',unit:'g',description:'Job Stone: Raise and Lower reach one extra tile.',job:true,rarity:'rare'},
 elementalist:{name:'Elementalist Stone',unit:'g',description:'Job Stone: Lower deals 2 damage to an enemy occupant.',job:true,rarity:'rare'},
 runesmith:{name:'Runesmith Stone',unit:'g',description:'Job Stone: Raise and Lower affect the next eligible tile too.',job:true,rarity:'rare'},
 aegis:{name:'Aegis',unit:'v',requires:'guardian',rarity:'epic',description:'Guardian Strike deals 2 additional damage.'},
 frenzy:{name:'Frenzy',unit:'v',requires:'berserker',rarity:'epic',description:'Lethal Strike refunds its AP.'},
 hammer:{name:'Hammer of the Line',unit:'v',requires:'warlord',rarity:'epic',description:'Shove causes aftershock damage after a fall.'},
 deadeye:{name:'Deadeye',unit:'r',requires:'sniper',rarity:'epic',description:'Shoot deals 2 extra damage from higher ground.'},
 trailblazer:{name:'Trailblazer',unit:'r',requires:'scout',rarity:'epic',description:'Move reaches one extra tile.'},
 snare:{name:'Snare Shot',unit:'r',requires:'trapper',rarity:'epic',description:'Shoot deals 1 additional damage.'},
 tectonic:{name:'Tectonic Echo',unit:'g',requires:'earthshaper',rarity:'epic',description:'Raise and Lower affect the next eligible tile too.'},
 upheaval:{name:'Upheaval',unit:'g',requires:'elementalist',rarity:'epic',description:'Lower deals 2 further damage to enemies.'},
 ward:{name:'Rune Reach',unit:'g',requires:'runesmith',rarity:'epic',description:'Raise and Lower reach one additional tile.'},
 stance:{name:'Bulwark Stance',unit:'v',description:'Unlock Guard: spend 1 AP to protect an adjacent ally from 2 damage on the next direct enemy hit. Stay adjacent; expires next player phase.'}
};
export const hasModifier=(s,id,m)=>unit(s,id)?.team==='player'&&Array.isArray(s.modifiers)&&s.modifiers.includes(m)&&MODIFIERS[m]?.unit===id;
export function unitActions(s,id){
 const u=unit(s,id);if(!u)return [];
 if(['breaker','titan'].includes(u.role))return [...CLASSES[u.kind].actions,'shove'];
 return [...CLASSES[u.kind].actions,...(s.campaignRules>=11&&u.kind==='geomancer'&&u.team==='player'&&!alive(s).some(v=>v.team==='player'&&v.id!==id)?['pebble']:[]),...(hasModifier(s,id,'stance')||hasModifier(s,id,'guardian')?['guard']:[]),...(hasModifier(s,id,'whirlwind')?['cleave']:[]),...(hasModifier(s,id,'marksmanmaster')?['snipe']:[]),...(hasModifier(s,id,'worldshape')?['terraform']:[]),...Object.entries({shieldmaster:'bulwark',commander:'rally',windwalker:'leap',mirecraft:'bog',deepcut:'excavate',liferune:'rune'}).filter(([m])=>hasModifier(s,id,m)).map(([,a])=>a)];
}
export function actionSpec(s,id,action){
 const base=ACTIONS[action],u=s.units.find(v=>v.id===id);if(!base)return base;if(u?.team!=='player')return u?.role==='titan'&&action==='shove'?{...base,damage:3}:base;
 const mods=s.modifiers??[];let spec={...base};
 // Catalog 12 uses the revised Stone Toss; older expeditions retain their original rules.
 if(action==='pebble'&&s.campaignRules>=12)Object.assign(spec,{cost:1,damage:1,description:'Deal 1 damage, plus 1 from higher ground. Emergency attack for the last surviving Geomancer. Requires a clear firing line.'});
 if(id==='v'&&action==='strike'&&mods.includes('edge'))Object.assign(spec,{damage:4,description:'Deal 4 damage to an adjacent foe within one elevation level.'});
 if(id==='r'&&action==='shoot'&&mods.includes('sight'))Object.assign(spec,{range:5,description:'Deal 3 damage along a clear firing line within 5 tiles.'});
 if(id==='g'&&['raise','lower'].includes(action)&&mods.includes('reach'))Object.assign(spec,{range:4,description:base.description+' Extended reach: 4 tiles.'});
 if(action==='strike')spec.damage+=(hasModifier(s,id,'berserker')?1:0)+(hasModifier(s,id,'aegis')?2:0);
 if(action==='shove'&&hasModifier(s,id,'warlord'))spec.damage++;
 if(action==='shoot'){if(hasModifier(s,id,'sniper'))spec.range++;if(hasModifier(s,id,'snare'))spec.damage++;}
 if(action==='reposition'&&hasModifier(s,id,'scout'))spec.range++;
 if(action==='move'&&(hasModifier(s,id,'trailblazer')||hasModifier(s,id,'march')||hasModifier(s,id,'stonepath')))spec.range++;
 if(['raise','lower'].includes(action))spec.range+=(hasModifier(s,id,'earthshaper')?1:0)+(hasModifier(s,id,'ward')?1:0);
 const extra=action==='shove'?'aftershock':action==='shoot'?'ricochet':['raise','lower'].includes(action)?'fault':null;
 if(extra&&hasModifier(s,id,extra))spec.description+=' '+MODIFIERS[extra].description;
 const conditional=action==='strike'?'pursuit':action==='shoot'?'highground':action==='lower'?'tremor':null;if(conditional&&hasModifier(s,id,conditional))spec.description+=' '+MODIFIERS[conditional].description;
 return spec;
}
export const copy=x=>structuredClone(x);
export const key=(x,z)=>z*SIZE+x;
export const coords=i=>[i%SIZE,Math.floor(i/SIZE)];
export const inBounds=(x,z)=>x>=0&&z>=0&&x<SIZE&&z<SIZE;
export function distance(a,b){const [x,z]=coords(a),[u,v]=coords(b);return Math.abs(x-u)+Math.abs(z-v);}
export const tile=(s,i)=>s.tiles[i];
export const alive=s=>s.units.filter(u=>u.hp>0);
export const occupant=(s,i)=>alive(s).find(u=>u.pos===i);
export const unit=(s,id)=>s.units.find(u=>u.id===id);
export function facing(a,b){const [x,z]=coords(a),[u,v]=coords(b);return Math.abs(u-x)>Math.abs(v-z)?(u>x?1:3):(v>z?2:0);}
function makeUnit(id,kind,team,x,z,face){return {id,kind,team,pos:key(x,z),hp:CLASSES[kind].hp,ap:MAX_AP,face};}
export function legacyEncounter(){
 const heights=[
  0,0,0,1,1,2,2,
  0,0,0,1,1,2,2,
  0,0,0,0,1,1,1,
  0,0,0,0,0,0,1,
  0,0,1,1,0,0,0,
  0,0,1,1,0,0,0,
  0,0,0,0,0,0,0
 ];
 const tiles=heights.map((h,i)=>({h,surface:[key(3,2),key(3,3),key(3,4)].includes(i)?'water':'grass',wall:[key(2,2),key(4,3)].includes(i),immutable:[key(2,2),key(4,3)].includes(i)}));
 return {version:1,encounter:'legacy',tiles,units:[makeUnit('v','vanguard','player',1,5,0),makeUnit('r','ranger','player',2,5,0),makeUnit('g','geomancer','player',1,6,0),makeUnit('b','bulwark','enemy',3,3,2),makeUnit('m','marksman','enemy',5,1,2),makeUnit('b2','bulwark','enemy',4,2,2)],round:1,phase:'player',outcome:null,events:[],stats:{actions:0,moves:0,terrain:0,shoves:0,fallDamage:0,damage:0},undo:null};
}
// Opening battle: a blocked firing lane and a shielded enemy on a ledge.
export function fresh(){
 const s=legacyEncounter();s.encounter='ridge-crossing';
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 for(const [x,z,h] of [[1,4,0],[2,4,1],[3,4,0],[4,4,0],[1,2,1],[2,2,1],[2,3,1],[3,2,1],[4,2,1],[5,2,1],[5,1,1],[3,1,1],[4,1,1]])s.tiles[key(x,z)].h=h;
 for(const [x,z] of [[3,3],[3,4],[3,5]])s.tiles[key(x,z)].surface='water';
 Object.assign(unit(s,'v'),{pos:key(1,2),face:1});
 Object.assign(unit(s,'r'),{pos:key(1,4),face:1});
 Object.assign(unit(s,'g'),{pos:key(1,3),face:1});
 Object.assign(unit(s,'b'),{pos:key(2,2),face:3});
 Object.assign(unit(s,'m'),{pos:key(4,4),face:3});
 Object.assign(unit(s,'b2'),{pos:key(5,1),face:3,hp:0});
 return s;
}
// Objective encounters are standalone practice missions; the main checkpoint is untouched.
export const MISSIONS={
 defend:{name:'Gate Watch',goal:'Protect the gate for 3 rounds',brief:'Keep enemies off the gold gate tile until three enemy phases are completed. An enemy entering the gate loses the battle immediately.'},
 capture:{name:'Twin Stones',goal:'Control the stones for 2 consecutive rounds',brief:'At the end of each enemy phase, occupy at least one gold tile with a squad member and allow no enemy on either tile. Hold for two consecutive rounds within five rounds.'},
 escort:{name:'Courier Crossing',goal:'Deliver the Geomancer to the exit',brief:'Get the Geomancer onto the gold exit tile alive within four rounds. Losing the Geomancer loses the battle. Other squad members can fight or open a route.'},
 survive:{name:'Last Light',goal:'Survive 3 enemy phases',brief:'Keep at least one squad member alive through three enemy phases. You do not need to defeat every enemy.'}
};
// Authored elimination encounters used by the extended expedition and practice menu.
export const BOSSES={warden:{name:'Iron Warden',goal:'Break the Warden’s shield formation',brief:'The Warden reduces frontal damage by another 2 while an adjacent ally survives.'},oracle:{name:'Storm Oracle',goal:'Defeat the Oracle',brief:'The Oracle shoots for 2 extra damage from higher ground. Raise your squad or lower the Oracle.'},titan:{name:'Stone Titan',goal:'Defeat the Titan',brief:'The Titan deals 2 extra damage when shoving. Stay away from ledges and blocked landing tiles.'}};
export const AUTHORED_LAYOUTS={
 "ford": {
  "name": "Shallow Ford",
  "brief": "Split lanes around a muddy river crossing.",
  "units": [
   [
    1,
    5,
    0,
    0,
    12
   ],
   [
    2,
    5,
    0,
    0,
    8
   ],
   [
    1,
    6,
    0,
    0,
    9
   ],
   [
    2,
    2,
    0,
    2,
    5,
    "breaker"
   ],
   [
    5,
    1,
    1,
    2,
    4,
    "hunter"
   ],
   [
    4,
    3,
    0,
    3,
    3
   ]
  ],
  "h": [
   [
    4,
    1,
    1
   ],
   [
    5,
    2,
    1
   ],
   [
    2,
    3,
    1
   ]
  ],
  "walls": [
   [
    3,
    2
   ],
   [
    3,
    5
   ]
  ],
  "mud": [
   [
    2,
    4
   ],
   [
    3,
    4
   ],
   [
    4,
    4
   ],
   [
    4,
    3
   ]
  ]
 },
 "watchtower": {
  "name": "Watchtower",
  "brief": "A high firing platform dominates a narrow approach.",
  "units": [
   [
    1,
    5,
    0,
    0,
    12
   ],
   [
    2,
    5,
    1,
    0,
    8
   ],
   [
    3,
    5,
    0,
    0,
    9
   ],
   [
    2,
    3,
    1,
    2,
    5,
    "sentinel"
   ],
   [
    4,
    1,
    2,
    2,
    4,
    "hunter"
   ],
   [
    5,
    4,
    0,
    3,
    3
   ]
  ],
  "h": [
   [
    4,
    2,
    1
   ],
   [
    3,
    1,
    1
   ],
   [
    5,
    1,
    2
   ],
   [
    2,
    4,
    1
   ]
  ],
  "walls": [
   [
    3,
    3
   ],
   [
    5,
    2
   ]
  ],
  "mud": []
 },
 "orchard": {
  "name": "Ruined Orchard",
  "brief": "Break a scattered patrol using cover and multiple approach lanes.",
  "units": [
   [
    1,
    4,
    0,
    1,
    12
   ],
   [
    1,
    5,
    0,
    1,
    8
   ],
   [
    2,
    5,
    0,
    0,
    9
   ],
   [
    3,
    2,
    0,
    2,
    5
   ],
   [
    5,
    2,
    0,
    3,
    5,
    "skirmisher"
   ],
   [
    5,
    5,
    0,
    3,
    4,
    "breaker"
   ]
  ],
  "h": [
   [
    3,
    4,
    1
   ],
   [
    4,
    4,
    1
   ],
   [
    5,
    3,
    1
   ]
  ],
  "walls": [
   [
    2,
    3
   ],
   [
    4,
    2
   ],
   [
    4,
    5
   ]
  ],
  "mud": [
   [
    3,
    5
   ]
  ]
 },
 "spillway": {
  "name": "Spillway",
  "brief": "Elevation changes expose several dangerous shove landings.",
  "units": [
   [
    1,
    4,
    1,
    1,
    12
   ],
   [
    1,
    5,
    1,
    1,
    8
   ],
   [
    2,
    5,
    0,
    0,
    9
   ],
   [
    2,
    4,
    1,
    3,
    6,
    "breaker"
   ],
   [
    5,
    2,
    2,
    2,
    5,
    "hunter"
   ],
   [
    4,
    4,
    1,
    3,
    4,
    "breaker"
   ]
  ],
  "h": [
   [
    1,
    3,
    1
   ],
   [
    2,
    3,
    1
   ],
   [
    4,
    2,
    1
   ],
   [
    5,
    3,
    1
   ],
   [
    4,
    5,
    1
   ]
  ],
  "walls": [
   [
    3,
    2
   ],
   [
    5,
    5
   ]
  ],
  "mud": [
   [
    3,
    4
   ],
   [
    3,
    5
   ]
  ]
 },
 "quarry": {
  "name": "Abandoned Quarry",
  "brief": "A low central basin is exposed to firing positions on both sides.",
  "units": [
   [
    1,
    5,
    1,
    0,
    12
   ],
   [
    2,
    5,
    0,
    0,
    8
   ],
   [
    3,
    5,
    0,
    0,
    9
   ],
   [
    2,
    3,
    1,
    2,
    6,
    "breaker"
   ],
   [
    5,
    2,
    2,
    2,
    6,
    "hunter"
   ],
   [
    4,
    4,
    1,
    3,
    5,
    "sentinel"
   ]
  ],
  "h": [
   [
    1,
    3,
    2
   ],
   [
    1,
    4,
    1
   ],
   [
    5,
    3,
    1
   ],
   [
    5,
    4,
    1
   ],
   [
    4,
    2,
    1
   ]
  ],
  "walls": [
   [
    3,
    2
   ],
   [
    0,
    4
   ]
  ],
  "mud": [
   [
    3,
    3
   ],
   [
    3,
    4
   ]
  ]
 },
 "causeway": {
  "name": "Sunken Causeway",
  "brief": "A narrow elevated route crosses slow terrain.",
  "units": [
   [
    2,
    5,
    1,
    0,
    12
   ],
   [
    3,
    5,
    1,
    0,
    8
   ],
   [
    4,
    5,
    0,
    0,
    9
   ],
   [
    3,
    3,
    1,
    2,
    6,
    "breaker"
   ],
   [
    4,
    1,
    2,
    2,
    5,
    "hunter"
   ],
   [
    2,
    2,
    1,
    2,
    5,
    "sentinel"
   ]
  ],
  "h": [
   [
    3,
    4,
    1
   ],
   [
    3,
    2,
    1
   ],
   [
    4,
    2,
    1
   ],
   [
    3,
    1,
    1
   ]
  ],
  "walls": [
   [
    1,
    3
   ],
   [
    5,
    3
   ]
  ],
  "mud": [
   [
    2,
    4
   ],
   [
    4,
    4
   ],
   [
    2,
    3
   ],
   [
    4,
    3
   ],
   [
    2,
    2
   ],
   [
    4,
    5
   ]
  ]
 },
 "switchback": {
  "name": "Switchback",
  "brief": "A zigzag ascent rewards repositioning and terrain manipulation.",
  "units": [
   [
    1,
    5,
    0,
    0,
    12
   ],
   [
    2,
    5,
    0,
    0,
    8
   ],
   [
    1,
    6,
    0,
    0,
    9
   ],
   [
    3,
    3,
    1,
    2,
    7,
    "breaker"
   ],
   [
    5,
    1,
    2,
    2,
    6,
    "hunter"
   ],
   [
    4,
    2,
    2,
    2,
    5,
    "sentinel"
   ]
  ],
  "h": [
   [
    2,
    4,
    1
   ],
   [
    3,
    4,
    1
   ],
   [
    3,
    2,
    1
   ],
   [
    4,
    1,
    1
   ],
   [
    5,
    2,
    1
   ]
  ],
  "walls": [
   [
    2,
    2
   ],
   [
    4,
    4
   ]
  ],
  "mud": [
   [
    1,
    4
   ],
   [
    5,
    4
   ]
  ]
 },
 "terraces": {
  "name": "Broken Terraces",
  "brief": "Separated elevated platforms create crossfire and displacement opportunities.",
  "units": [
   [
    1,
    5,
    1,
    0,
    12
   ],
   [
    3,
    5,
    1,
    0,
    8
   ],
   [
    2,
    6,
    0,
    0,
    9
   ],
   [
    2,
    3,
    2,
    2,
    6,
    "breaker"
   ],
   [
    5,
    2,
    2,
    2,
    6,
    "hunter"
   ],
   [
    4,
    4,
    1,
    3,
    6,
    "sentinel"
   ]
  ],
  "h": [
   [
    1,
    4,
    1
   ],
   [
    2,
    4,
    1
   ],
   [
    3,
    3,
    1
   ],
   [
    5,
    3,
    1
   ],
   [
    4,
    2,
    1
   ]
  ],
  "walls": [
   [
    3,
    4
   ],
   [
    1,
    2
   ]
  ],
  "mud": [
   [
    4,
    5
   ],
   [
    3,
    2
   ]
  ]
 },
 "redoubt": {
  "name": "Redoubt",
  "brief": "Two defenders protect a marksman behind a broken wall.",
  "units": [
   [
    2,
    5,
    0,
    0,
    12
   ],
   [
    1,
    5,
    1,
    0,
    8
   ],
   [
    3,
    6,
    0,
    0,
    9
   ],
   [
    2,
    3,
    1,
    2,
    8,
    "sentinel"
   ],
   [
    3,
    1,
    2,
    2,
    6,
    "hunter"
   ],
   [
    4,
    3,
    1,
    2,
    7,
    "breaker"
   ]
  ],
  "h": [
   [
    2,
    4,
    1
   ],
   [
    4,
    4,
    1
   ],
   [
    2,
    2,
    1
   ],
   [
    4,
    2,
    1
   ],
   [
    3,
    2,
    1
   ]
  ],
  "walls": [
   [
    3,
    3
   ],
   [
    1,
    2
   ],
   [
    5,
    2
   ]
  ],
  "mud": [
   [
    3,
    4
   ]
  ]
 },
 "ravine": {
  "name": "Ravine",
  "brief": "Shove threats from opposing ledges make positioning critical.",
  "units": [
   [
    1,
    5,
    1,
    0,
    12
   ],
   [
    2,
    5,
    1,
    0,
    8
   ],
   [
    3,
    6,
    0,
    0,
    9
   ],
   [
    2,
    4,
    1,
    2,
    8,
    "breaker"
   ],
   [
    5,
    2,
    2,
    2,
    6,
    "hunter"
   ],
   [
    4,
    4,
    1,
    3,
    7,
    "breaker"
   ]
  ],
  "h": [
   [
    1,
    4,
    1
   ],
   [
    2,
    3,
    2
   ],
   [
    4,
    3,
    2
   ],
   [
    5,
    3,
    1
   ],
   [
    5,
    4,
    1
   ]
  ],
  "walls": [
   [
    3,
    2
   ],
   [
    0,
    3
   ]
  ],
  "mud": [
   [
    3,
    3
   ],
   [
    3,
    4
   ],
   [
    3,
    5
   ]
  ]
 },
 "citadel": {
  "name": "Citadel Approach",
  "brief": "High defenders and obstructed lanes demand coordinated elevation control.",
  "units": [
   [
    1,
    5,
    0,
    0,
    12
   ],
   [
    2,
    5,
    1,
    0,
    8
   ],
   [
    3,
    5,
    0,
    0,
    9
   ],
   [
    2,
    3,
    2,
    2,
    8,
    "sentinel"
   ],
   [
    4,
    1,
    2,
    2,
    6,
    "hunter"
   ],
   [
    4,
    4,
    1,
    3,
    8,
    "breaker"
   ]
  ],
  "h": [
   [
    2,
    4,
    1
   ],
   [
    3,
    3,
    1
   ],
   [
    4,
    3,
    1
   ],
   [
    4,
    2,
    2
   ],
   [
    3,
    1,
    1
   ]
  ],
  "walls": [
   [
    3,
    2
   ],
   [
    5,
    3
   ],
   [
    1,
    3
   ]
  ],
  "mud": [
   [
    3,
    4
   ],
   [
    4,
    5
   ]
  ]
 },
 "crownpath": {
  "name": "Crown Approach",
  "brief": "A mobile assault force threatens the squad from two elevation bands.",
  "units": [
   [
    2,
    5,
    1,
    0,
    12
   ],
   [
    1,
    5,
    1,
    0,
    8
   ],
   [
    3,
    5,
    0,
    0,
    9
   ],
   [
    2,
    4,
    1,
    2,
    9,
    "breaker"
   ],
   [
    5,
    2,
    2,
    2,
    6,
    "skirmisher"
   ],
   [
    4,
    3,
    1,
    3,
    8,
    "breaker"
   ]
  ],
  "h": [
   [
    1,
    4,
    1
   ],
   [
    2,
    3,
    2
   ],
   [
    3,
    3,
    1
   ],
   [
    4,
    2,
    2
   ],
   [
    5,
    3,
    1
   ]
  ],
  "walls": [
   [
    1,
    2
   ],
   [
    5,
    4
   ]
  ],
  "mud": [
   [
    3,
    4
   ],
   [
    4,
    4
   ],
   [
    4,
    5
   ]
  ]
 }
};
export const SKIRMISHES={...BOSSES,...Object.fromEntries(Object.entries(AUTHORED_LAYOUTS).map(([id,l])=>[id,{name:l.name,goal:'Defeat the enemy squad',brief:l.brief}])),
 marsh:{name:'Silt Road',goal:'Defeat the ambush',brief:'Mud slows movement. Breakers punish exposed ledges; Hunters prefer low targets.'},
 bastion:{name:'Broken Bastion',goal:'Break the defensive line',brief:'Stationary shields protect a firing position. Use terrain and displacement to open the approach.'},
 summit:{name:'Crown of Stone',goal:'Defeat the summit guard',brief:'The final guard combines displacement, high ground and a stationary shield. Keep the squad mobile.'}
};
export function skirmish(name){
 if(!Object.hasOwn(SKIRMISHES,name))throw Error('Unknown skirmish');
 if(Object.hasOwn(BOSSES,name)){const s=skirmish(name==='warden'?'bastion':'summit');s.encounter=name;if(name==='warden'){unit(s,'b').role='warden';unit(s,'b').hp=9;unit(s,'b2').pos=key(3,3);s.tiles[key(3,3)].h=1;}if(name==='oracle'){unit(s,'m').role='oracle';}if(name==='titan'){unit(s,'b').role='titan';unit(s,'b').hp=9;}return s;}
 const s=fresh();s.encounter=name;
 for(const t of s.tiles)Object.assign(t,{h:0,wall:false,immutable:false,surface:'grass'});
 const place=(id,x,z,h,face,hp,role)=>{const u=unit(s,id);Object.assign(u,{pos:key(x,z),hp,face});if(role)u.role=role;s.tiles[u.pos].h=h;};
 const heights=entries=>entries.forEach(([x,z,h])=>s.tiles[key(x,z)].h=h);
 const wall=(x,z)=>Object.assign(s.tiles[key(x,z)],{wall:true,immutable:true});
 const mud=entries=>entries.forEach(([x,z])=>s.tiles[key(x,z)].surface='mud');
 if(Object.hasOwn(AUTHORED_LAYOUTS,name)){const l=AUTHORED_LAYOUTS[name];heights(l.h);for(const [x,z] of l.walls)wall(x,z);mud(l.mud);l.units.forEach((entry,i)=>place(['v','r','g','b','m','b2'][i],...entry));return s;}
 if(name==='marsh'){
  place('v',1,4,1,1,12);place('r',1,5,1,1,8);place('g',2,5,0,0,9);
  place('b',2,4,1,3,5,'breaker');place('m',5,2,1,2,5,'hunter');place('b2',4,4,0,3,3);
  heights([[1,3,1],[2,3,1],[4,2,1],[5,3,1]]);mud([[3,3],[3,4],[3,5],[4,5],[4,3]]);wall(3,2);
 }else if(name==='bastion'){
  place('v',2,5,0,0,12);place('r',1,4,1,0,8);place('g',3,5,0,0,9);
  place('b',2,3,1,2,5,'sentinel');place('m',4,2,2,2,5,'hunter');place('b2',4,4,0,3,4,'breaker');
  heights([[1,3,1],[2,2,1],[3,3,1],[4,3,1],[5,2,1]]);wall(3,2);wall(5,3);
 }else{
  place('v',2,5,1,0,12);place('r',1,5,1,0,8);place('g',3,5,0,0,9);
  place('b',2,4,1,2,7,'breaker');place('m',4,2,2,2,6,'hunter');place('b2',3,3,1,2,5,'sentinel');
  heights([[1,4,1],[2,3,1],[3,2,2],[4,3,1],[5,2,1],[5,3,1]]);wall(1,2);wall(5,4);mud([[3,4],[4,4]]);
 }
 return s;
}
export function mission(name){
 if(!Object.hasOwn(MISSIONS,name))throw new Error('Unknown mission '+name);
 const s=legacyEncounter();s.encounter=name;
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 const heights=(entries)=>{for(const [x,z,h] of entries)s.tiles[key(x,z)].h=h;};
 const walls=(entries)=>{for(const [x,z] of entries)Object.assign(s.tiles[key(x,z)],{wall:true,immutable:true});};
 const place=(id,x,z,face)=>Object.assign(unit(s,id),{pos:key(x,z),face});
 if(name==='defend'){
  s.objective={kind:name,zone:[key(3,6)],limit:3,held:0};s.tiles[key(3,6)].immutable=true;
  heights([[2,4,1],[3,4,1],[4,4,1],[2,5,1],[4,5,1]]);
  walls([[1,4],[5,4]]);
  place('v',3,5,0);place('r',4,5,0);place('g',2,5,0);
  place('b',3,2,2);place('m',5,2,2);place('b2',1,2,2);
 }else if(name==='capture'){
  s.objective={kind:name,zone:[key(3,3),key(4,3)],limit:5,held:0};
  heights([[3,3,1],[4,3,1],[2,3,1],[2,4,1],[4,2,1],[5,2,1]]);
  walls([[3,2],[1,3],[5,1],[6,1]]);
  place('v',2,5,0);place('r',4,5,0);place('g',3,4,0);
  place('b',4,3,2);place('m',6,0,2);place('b2',5,4,3);unit(s,'b2').hp=0;
 }else if(name==='escort'){
  s.objective={kind:name,zone:[key(5,1)],limit:4,held:0,escort:'g'};
  heights([[2,3,2],[3,3,2],[4,3,2],[4,2,1],[5,2,1],[5,1,1]]);
  walls([[1,3],[5,3],[0,3],[6,3]]);
  place('v',2,5,0);place('r',4,5,0);place('g',3,5,0);
  place('b',5,0,2);place('m',0,0,2);place('b2',2,1,2);unit(s,'b2').hp=0;
 }else{
  s.objective={kind:name,zone:[],limit:3,held:0};
  heights([[2,5,1],[3,5,1],[4,5,1],[3,4,1],[3,6,2],[2,6,1],[4,6,1]]);
  walls([[1,5],[5,5]]);
  place('v',3,4,0);place('r',4,6,0);place('g',2,6,0);
  place('b',2,2,2);place('m',4,2,2);place('b2',3,1,2);
 }
 return s;
}
export function objectiveStatus(s){
 const o=s.objective;
 if(!o)return {name:s.encounter,goal:SKIRMISHES[s.encounter]?.goal??'Defeat the enemy squad',progress:alive(s).filter(u=>u.team==='enemy').length+' enemies remaining',zone:[]};
 const z=o.zone,allies=z.some(p=>occupant(s,p)?.team==='player'),enemies=z.some(p=>occupant(s,p)?.team==='enemy');
 const completed=Math.min(o.limit,s.round-1+(s.outcome&&s.phase==='enemy'&&s.outcome==='victory'?1:0));
 let progress;
 if(o.kind==='capture')progress=o.held+'/2 held · '+(enemies?(allies?'Contested':'Enemy controlled'):allies?'Controlled':'Unoccupied')+' · Round '+Math.min(s.round,o.limit)+'/'+o.limit;
 else if(o.kind==='escort')progress='Courier '+unit(s,o.escort).hp+' HP · Round '+Math.min(s.round,o.limit)+'/'+o.limit;
 else progress=completed+'/'+o.limit+' rounds completed';
 return {name:MISSIONS[o.kind].name,goal:MISSIONS[o.kind].goal,progress,zone:z,brief:MISSIONS[o.kind].brief,escort:o.escort};
}
export function reachable(s,u,action='move'){
 const spec=actionSpec(s,u.id,action),maxStep=action==='reposition'?2:1, paths=new Map([[u.pos,[]]]),costs=new Map([[u.pos,0]]),queue=[u.pos];
 while(queue.length){queue.sort((a,b)=>costs.get(a)-costs.get(b));const p=queue.shift(),path=paths.get(p),spent=costs.get(p);if(spent>=spec.range)continue;
  const [x,z]=coords(p);for(const [dx,dz] of DIRS){const nx=x+dx,nz=z+dz;if(!inBounds(nx,nz))continue;const n=key(nx,nz);
   const cost=spent+(tile(s,n).surface==='mud'&&action!=='reposition'&&!hasModifier(s,u.id,'surefoot')&&!hasModifier(s,u.id,'earthwalk')?2:1);
   if(cost>spec.range||(costs.get(n)??Infinity)<=cost||tile(s,n).wall||occupant(s,n)||Math.abs(tile(s,n).h-tile(s,p).h)>maxStep)continue;
   costs.set(n,cost);paths.set(n,[...path,n]);queue.push(n);
  }
 }paths.delete(u.pos);return paths;
}
// Exact interval of a center-to-center ray through each tile footprint; test
// the lowest ray height across the interval against the solid column.
export function clearLine(s,a,b){
 if(a===b)return true;const [ax,az]=coords(a),[bx,bz]=coords(b),dx=bx-ax,dz=bz-az;
 const ay=tile(s,a).h+.85,by=tile(s,b).h+.85;
 for(let i=0;i<s.tiles.length;i++){if(i===a||i===b)continue;const [x,z]=coords(i);let lo=0,hi=1;
  for(const [p,d,c] of [[ax,dx,x],[az,dz,z]]){if(d===0){if(Math.abs(p-c)>.5){lo=1;hi=0;}continue;}
   const t1=(c-.5-p)/d,t2=(c+.5-p)/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}
  if(lo>hi||hi<=0||lo>=1)continue;
  const top=tile(s,i).h+(tile(s,i).wall?1.5:0);
  if(top>=Math.min(ay+(by-ay)*lo,ay+(by-ay)*hi)-1e-9)return false;
 }return true;
}
export function reason(s,id,action,target){
 const u=unit(s,id),a=actionSpec(s,id,action);if(s.outcome)return 'Encounter finished';
 if(!u||u.hp<=0||!a||!unitActions(s,id).includes(action))return 'Action unavailable';
 if(u.team!==s.phase)return 'Not this unit’s phase';
 if(u.ap<a.cost)return 'Not enough AP';
 if(!Number.isInteger(target)||target<0||target>=s.tiles.length)return 'Outside battlefield';
 if(action==='leap')return distance(u.pos,target)<=a.range&&!occupant(s,target)&&!tile(s,target).wall?null:'Invalid landing tile';
 if(action==='move'||action==='reposition')return reachable(s,u,action).has(target)?null:'No legal path within range';
 const d=distance(u.pos,target),v=occupant(s,target),t=tile(s,target);
 if(d>a.range)return 'Out of range';
 if(a.target==='terrain'){
  if(t.immutable||t.wall)return 'Terrain is fixed';
  if(action==='bog')return t.surface==='grass'?null:'Requires grass';
  if(t.h+a.delta<0||t.h+a.delta>MAX_HEIGHT)return 'Elevation limit';
  return null;
 }
 if(!v||v.id===id||(a.target==='enemy'&&v.team===u.team)||(a.target==='ally'&&v.team!==u.team))return 'Invalid unit target';
 if(action==='rally')return v.ap<MAX_AP?null:'Ally already has full AP';
 if(action==='rune')return v.hp<CLASSES[v.kind].hp?null:'Ally already has full HP';
 if(action==='guard'&&s.guard===v.id)return 'Already guarded';
 if(action==='shoot'||action==='snipe'||action==='pebble')return clearLine(s,u.pos,target)?null:'Firing line blocked';
 if(d!==1||Math.abs(tile(s,u.pos).h-t.h)>1)return 'Target is not adjacent at a reachable height';
 return null;
}
export function targets(s,id,action){return s.tiles.map((_,i)=>i).filter(i=>reason(s,id,action,i)===null);}
function event(s,type,message,detail={}){s.events.push({type,message,...detail});if(s.events.length>80)s.events.shift();}
export function guardActive(s,id){
 const v=unit(s,id),guard=unit(s,'v');
 return s.guard===id&&v?.hp>0&&guard?.hp>0&&distance(v.pos,guard.pos)===1&&Math.abs(tile(s,v.pos).h-tile(s,guard.pos).h)<=1;
}
// The actual damage resolver produces the explanation; UI never reimplements combat math.
function damage(s,v,n,source,{direct=false,components=null}={}){
 const breakdown=components?components.map(x=>({...x})):[{label:'Impact',amount:n}];
 const reduce=(label,amount)=>{const blocked=Math.min(n,amount);n=Math.max(0,n-amount);if(blocked)breakdown.push({label,amount:-blocked});};
 const protectedHit=direct&&source.team==='enemy'&&v.team==='player'&&guardActive(s,v.id);
 if(protectedHit){reduce('Guard',2);s.guard=null;event(s,'guard','Bulwark Stance blocks 2 damage',{id:v.id});}
 if(direct&&v.role==='warden'&&v.face===facing(v.pos,source.pos)&&alive(s).some(w=>w.id!==v.id&&w.team===v.team&&distance(w.pos,v.pos)===1))reduce('Warden formation',2);
 if(direct&&v.kind==='bulwark'&&v.face===facing(v.pos,source.pos))reduce('Frontal armor',2);
 const amount=Math.min(v.hp,Math.max(0,n)),overkill=Math.max(0,n-v.hp);
 if(overkill)breakdown.push({label:'Excess damage',amount:-overkill});
 v.hp-=amount;s.stats.damage+=amount;event(s,'damage',unitName(v)+' takes '+amount+' damage',{id:v.id,amount,source:source.id??null,breakdown});
 if(v.hp===0){if(v.id===s.guard||v.id==='v'&&s.guard)s.guard=null;event(s,'death',unitName(v)+' defeated',{id:v.id});}
 return amount;
}
// Conditional attack modifiers are shared by committed actions and cloned previews.
function attackComponents(s,u,v,action,a){
 const parts=[{label:'Base '+a.name,amount:a.damage}];
 const add=(label,n)=>{if(n)parts.push({label,amount:n});};
 const high=tile(s,u.pos).h>tile(s,v.pos).h,dist=distance(u.pos,v.pos),rear=v.face===(facing(v.pos,u.pos)+2)%4,same=tile(s,u.pos).h===tile(s,v.pos).h,id=u.id;
 if(action==='strike'&&rear&&hasModifier(s,id,'flank'))add('Flanking Strike',2);
 if(action==='shoot'){
  if(high&&(hasModifier(s,id,'highground')||hasModifier(s,id,'deadeye')))add('High ground',2);
  if(hasModifier(s,id,'trapper')&&tile(s,v.pos).surface==='mud')add('Trapper · mud',2);
  if(dist<=2&&hasModifier(s,id,'closeaim'))add('Close Aim',1);
  if(dist>=4&&hasModifier(s,id,'farshot'))add('Far Shot',1);
  if(rear&&hasModifier(s,id,'rearshot'))add('Rear Shot',2);
  if(same&&hasModifier(s,id,'steadyshot'))add('Steady Shot',1);
  if(high&&u.role==='oracle')add('Oracle · high ground',2);
 }
 if(action==='pebble'&&s.campaignRules>=12&&high)add('High ground',1);
 return parts;
}
function finish(s,outcome,message){s.outcome=outcome;s.undo=null;s.resultReason=message;event(s,'objective',message);}
function checkOutcome(s,roundEnded=false){
 if(s.outcome)return;
 const o=s.objective;
 if(!alive(s).some(u=>u.team==='player')){finish(s,'defeat','Squad defeated');return;}
 if(!o){if(!alive(s).some(u=>u.team==='enemy'))finish(s,'victory','Enemy squad defeated');else if(s.expedition&&!alive(s).some(u=>u.team==='player'&&(['vanguard','ranger'].includes(u.kind)||u.kind==='geomancer'&&(s.campaignRules>=11||hasModifier(s,u.id,'tremor')||hasModifier(s,u.id,'elementalist')||hasModifier(s,u.id,'subsidence')))))finish(s,'defeat','No combat-capable squad members remain');return;}
 if(o.kind==='defend'&&o.zone.some(p=>occupant(s,p)?.team==='enemy')){finish(s,'defeat','Gate breached');return;}
 if(o.kind==='escort'){
  const courier=unit(s,o.escort);
  if(!courier.hp){finish(s,'defeat','Courier defeated');return;}
  if(o.zone.includes(courier.pos)){finish(s,'victory','Courier reached the exit');return;}
 }
 if(!roundEnded)return;
 if(o.kind==='capture'){
  const controlled=o.zone.some(p=>occupant(s,p)?.team==='player')&&!o.zone.some(p=>occupant(s,p)?.team==='enemy');
  o.held=controlled?o.held+1:0;
  event(s,'objective',controlled?'Stones held '+o.held+'/2':'Control interrupted · hold reset');
  if(o.held>=2){finish(s,'victory','Stones secured');return;}
 }
 if(s.round>=o.limit){
  if(o.kind==='defend'||o.kind==='survive')finish(s,'victory',o.kind==='defend'?'Gate protected':'Squad survived');
  else finish(s,'defeat','Objective deadline expired');
 }
}
// Determine secondary effects once from the committed geometry. No recursive triggers.
function faultTile(s,u,target,delta){
 const [x,z]=coords(target),[dx,dz]=DIRS[target===u.pos?u.face:facing(u.pos,target)];
 if(!inBounds(x+dx,z+dz))return null;
 const p=key(x+dx,z+dz),t=tile(s,p);
 return !t.wall&&!t.immutable&&t.h+delta>=0&&t.h+delta<=MAX_HEIGHT?p:null;
}
function ricochetTarget(s,u,target){
 const [x,z]=coords(u.pos),[tx,tz]=coords(target),dx=tx-x,dz=tz-z;
 const gcd=(a,b)=>b?gcd(b,a%b):a,div=gcd(Math.abs(dx),Math.abs(dz));
 if(!div)return null;
 const sx=dx/div,sz=dz/div,step=Math.abs(sx)+Math.abs(sz);
 for(let i=1;i*step<=2;i++){
  const nx=tx+sx*i,nz=tz+sz*i;if(!inBounds(nx,nz))break;
  const p=key(nx,nz);if(tile(s,p).wall||!clearLine(s,target,p))break;
  const v=occupant(s,p);if(v)return v.team!==u.team?v:null;
 }
 return null;
}
export function act(s,id,action,target){
 const error=reason(s,id,action,target);if(error)return {ok:false,error};
 const u=unit(s,id),a=actionSpec(s,id,action),v=occupant(s,target);
 if(action==='move'||action==='reposition'){s.undo=u.team==='player'?{id,pos:u.pos,face:u.face,ap:u.ap,events:copy(s.events),stats:copy(s.stats)}:null;}
 else s.undo=null;
 u.ap-=a.cost;s.stats.actions++;event(s,'action',unitName(u)+' uses '+a.name,{id,action,target});
 if(a.target==='tile'){const path=action==='leap'?[target]:reachable(s,u,action).get(target);u.face=facing(path.at(-2)??u.pos,target);u.pos=target;s.stats.moves++;}
 else if(action==='bog'){tile(s,target).surface='mud';event(s,'terrain','Grass becomes mud',{target});s.stats.terrain++;}
 else if(a.target==='terrain'){
  const secondary=(hasModifier(s,id,'fault')||hasModifier(s,id,'tectonic')||hasModifier(s,id,'runesmith')||action==='lower'&&hasModifier(s,id,'landslide'))?faultTile(s,u,target,a.delta):null;
  tile(s,target).h+=a.delta;s.stats.terrain++;event(s,'terrain','Elevation is now '+tile(s,target).h,{target});
  if(['lower','excavate'].includes(action)&&v&&v.team!==u.team){const n=(hasModifier(s,id,'tremor')||hasModifier(s,id,'elementalist')?2:0)+(hasModifier(s,id,'upheaval')?2:0)+(hasModifier(s,id,'subsidence')?1:0);if(n)damage(s,v,n,u);}
  if(action==='raise'&&v&&v.team===u.team&&hasModifier(s,id,'uplift')&&v.hp<CLASSES[v.kind].hp){v.hp++;s.healed??={};s.healed[v.id]=(s.healed[v.id]??0)+1;event(s,'heal',unitName(v)+' recovers 1 HP',{id:v.id,target,amount:1});}
  if(action==='terraform'){const [x,z]=coords(target);for(const [dx,dz] of DIRS){if(!inBounds(x+dx,z+dz))continue;const p=key(x+dx,z+dz),t=tile(s,p);if(!t.wall&&!t.immutable&&t.h<MAX_HEIGHT){t.h++;s.stats.terrain++;event(s,'fault','Terraform raises neighboring tile',{target:p});}}}
  if(secondary!==null&&action!=='terraform'){tile(s,secondary).h+=a.delta;s.stats.terrain++;const [x,z]=coords(secondary);event(s,'fault','Fault Line: tile '+(x+1)+','+(z+1)+' elevation '+tile(s,secondary).h,{target:secondary});}
 }
 else if(action==='rally'){v.ap=Math.min(MAX_AP,v.ap+1);event(s,'refund',unitName(v)+' gains 1 AP',{id:v.id,target});}
 else if(action==='rune'){const amount=Math.min(3,CLASSES[v.kind].hp-v.hp);v.hp+=amount;s.healed??={};s.healed[v.id]=(s.healed[v.id]??0)+amount;event(s,'heal',unitName(v)+' recovers '+amount+' HP',{id:v.id,target,amount});}
 else if(action==='guard'){s.guard=v.id;event(s,'guard',unitName(v)+' guarded until next player phase',{id:v.id,target});}
 else{
  const secondary=action==='shoot'&&hasModifier(s,id,'ricochet')?ricochetTarget(s,u,target):null;
  u.face=facing(u.pos,target);const components=attackComponents(s,u,v,action,a);damage(s,v,components.reduce((n,x)=>n+x.amount,0),u,{direct:!['shove','bulwark'].includes(action),components});
  if(action==='strike'&&!v.hp&&(hasModifier(s,id,'pursuit')||hasModifier(s,id,'frenzy'))){u.ap=Math.min(MAX_AP,u.ap+a.cost);event(s,'refund','Pursuit refunds 1 AP',{id});}
  if(action==='cleave')for(const other of alive(s).filter(w=>w.id!==v.id&&w.team!==u.team&&distance(w.pos,u.pos)===1&&Math.abs(tile(s,w.pos).h-tile(s,u.pos).h)<=1)){event(s,'aftershock','Cleave hits '+unitName(other),{id:other.id,target:other.pos});damage(s,other,a.damage,u,{direct:true});}
  if(secondary){event(s,'ricochet','Ricochet hits '+CLASSES[secondary.kind].name,{id:secondary.id,target:secondary.pos});damage(s,secondary,2,{pos:target,team:u.team},{direct:true});}
  if(action==='shove'){s.stats.shoves++;if(v.hp>0){
   const [x,z]=coords(target),[dx,dz]=DIRS[u.face],nx=x+dx,nz=z+dz;
   if(!inBounds(nx,nz)){damage(s,v,3+(hasModifier(s,id,'edgeforce')?1:0),u);event(s,'edge','Edge impact: '+CLASSES[v.kind].name);}
   else{const dest=key(nx,nz),blocker=occupant(s,dest),drop=tile(s,target).h-tile(s,dest).h;
    if(tile(s,dest).wall||blocker||drop<0){damage(s,v,2+(hasModifier(s,id,'collisionforce')?1:0),u);if(blocker)damage(s,blocker,1,u);event(s,'collision','Blocked displacement');}
    else {v.pos=dest;event(s,'push',unitName(v)+' displaced',{id:v.id,target:dest});if(drop>0){const n=damage(s,v,drop*2+(hasModifier(s,id,'ledgeforce')?1:0),u);s.stats.fallDamage+=n;event(s,'fall','Fall from '+drop+' level(s)');if(hasModifier(s,id,'aftershock')||hasModifier(s,id,'hammer')){for(const other of alive(s).filter(w=>w.id!==v.id&&w.team!==u.team&&distance(w.pos,dest)===1&&tile(s,w.pos).h===tile(s,dest).h)){event(s,'aftershock','Aftershock hits '+CLASSES[other.kind].name,{id:other.id,target:other.pos});damage(s,other,2,u);}}}}
   }
  }}
 }
 checkOutcome(s);return {ok:true};
}
// Immediate consequence only. No enemy turns, advice, or mutation of live state.
export function previewAction(s,id,action,target){
 const error=reason(s,id,action,target);if(error)return {ok:false,error};
 const next=copy(s);next.events=[];act(next,id,action,target);
 const impacts=next.events.filter(e=>e.type!=='action');
 const damage=impacts.filter(e=>e.type==='damage').reduce((n,e)=>n+e.amount,0);
 let summary=impacts.map(e=>e.message).join(' · ');
 if(ACTIONS[action].target==='tile'){
  const path=action==='leap'?[target]:reachable(s,unit(s,id),action).get(target);
  summary=path.length+' step'+(path.length===1?'':'s')+' · Elevation '+tile(s,target).h+(next.outcome?' · '+next.resultReason:'');
 }
 const terrainChanges=next.tiles.flatMap((t,i)=>t.h!==s.tiles[i].h||t.surface!==s.tiles[i].surface?[{pos:i,from:s.tiles[i].h,to:t.h,fromSurface:s.tiles[i].surface,toSurface:t.surface}]:[]);
 const laneChanges=[];
 if(terrainChanges.length){
  const lanes=state=>new Map(alive(state).flatMap(u=>{
   const abilities=unitActions(state,u.id).filter(a=>['shoot','snipe','pebble'].includes(a));
   return abilities.flatMap(a=>alive(state).filter(v=>v.team!==u.team&&distance(u.pos,v.pos)<=actionSpec(state,u.id,a).range&&clearLine(state,u.pos,v.pos)).map(v=>[u.id+':'+a+':'+v.id,{source:u.id,target:v.id,team:u.team,action:a,from:u.pos,to:v.pos}]));
  }));
  const before=lanes(s),after=lanes(next);
  for(const [k,l] of after)if(!before.has(k))laneChanges.push({...l,kind:'opened'});
  for(const [k,l] of before)if(!after.has(k)&&unit(next,l.source).hp>0&&unit(next,l.target).hp>0)laneChanges.push({...l,kind:'closed'});
  for(const team of ['player','enemy'])for(const kind of ['opened','closed']){
   const n=laneChanges.filter(l=>l.team===team&&l.kind===kind).length;
   if(n)summary+=' · '+(team==='player'?'Squad':'Enemy')+': '+n+' firing option'+(n===1?'':'s')+' '+kind;
  }
 }
 const targetId=occupant(s,target)?.id;const targetDamage=impacts.filter(e=>e.type==='damage'&&e.id===targetId).reduce((n,e)=>n+e.amount,0);
 return {ok:true,summary,damage,targetDamage,impacts,terrainChanges,laneChanges,damageDetails:impacts.filter(e=>e.type==='damage').map(e=>({id:e.id,name:unitName(unit(s,e.id)),amount:e.amount,breakdown:e.breakdown??[]}))};
}
export function undoMove(s){if(!s.undo||s.phase!=='player'||s.outcome)return false;const snap=s.undo,u=unit(s,snap.id);Object.assign(u,{pos:snap.pos,face:snap.face,ap:snap.ap});s.events=snap.events;s.stats=snap.stats;s.undo=null;return true;}
export function orient(s,id,face){const u=unit(s,id);if(s.phase!=='player'||s.outcome||!u||u.team!=='player'||u.hp<=0||!Number.isInteger(face)||face<0||face>3)return false;s.undo=null;u.face=face;return true;}
export function beginEnemy(s){if(s.phase!=='player'||s.outcome)return false;s.undo=null;s.phase='enemy';for(const u of alive(s))if(u.team==='enemy')u.ap=MAX_AP;event(s,'phase','Enemy phase');return true;}
export function enemyAction(s){
 if(s.phase!=='enemy'||s.outcome)return null;
 const u=alive(s).find(u=>u.team==='enemy'&&u.ap>0);if(!u){checkOutcome(s,true);if(s.outcome)return null;s.round++;s.phase='player';if(s.guard!==undefined)s.guard=null;for(const v of alive(s))if(v.team==='player')v.ap=MAX_AP;event(s,'phase','Round '+s.round);return null;}
 const attack=u.kind==='marksman'?'shoot':'strike',foes=alive(s).filter(v=>v.team==='player');
 const o=s.objective,moves=[...reachable(s,u).keys()];
 if(u.role==='skirmisher'&&foes.some(v=>distance(u.pos,v.pos)===1)){
  const nearest=p=>Math.min(...foes.map(v=>distance(p,v.pos)));
  const safe=moves.filter(p=>nearest(p)>=3&&foes.some(v=>distance(p,v.pos)<=ACTIONS.shoot.range&&clearLine(s,p,v.pos)))
    .sort((a,b)=>nearest(b)-nearest(a)||tile(s,b).h-tile(s,a).h||a-b);
  if(safe.length){act(s,u.id,'move',safe[0]);event(s,'role','Skirmisher withdraws to a firing lane',{id:u.id,target:safe[0]});return {id:u.id,action:'move'};}
 }

 const zone=o?.kind==='defend'||o?.kind==='capture'?o.zone:null;
 const toZone=p=>Math.min(...zone.map(z=>distance(p,z)));
 if(zone&&!zone.includes(u.pos)){
  const entry=moves.filter(p=>zone.includes(p)).sort((a,b)=>a-b)[0];
  if(entry!==undefined){act(s,u.id,'move',entry);return {id:u.id,action:'move'};}
  if(o.kind==='defend'){
   const advance=moves.sort((a,b)=>toZone(a)-toZone(b)||a-b)[0];
   if(advance!==undefined&&toZone(advance)<toZone(u.pos)){act(s,u.id,'move',advance);return {id:u.id,action:'move'};}
  }
 }
 const priority=v=>v.id===o?.escort?0:zone?.includes(v.pos)?1:2;
 if(['breaker','titan'].includes(u.role)){const options=foes.filter(v=>!reason(s,u.id,'shove',v.pos)).map(v=>({v,p:previewAction(s,u.id,'shove',v.pos)})).filter(x=>x.p.impacts.some(e=>['fall','edge','collision'].includes(e.type))).sort((a,b)=>b.p.targetDamage-a.p.targetDamage||a.v.id.localeCompare(b.v.id));if(options.length){act(s,u.id,'shove',options[0].v.pos);return {id:u.id,action:'shove'};}}
 const aim=foes.filter(v=>!reason(s,u.id,attack,v.pos)).sort((a,b)=>priority(a)-priority(b)||(u.role==='hunter'?tile(s,a.pos).h-tile(s,b.pos).h:0)||a.hp-b.hp||a.id.localeCompare(b.id))[0];
 if(aim){act(s,u.id,attack,aim.pos);return {id:u.id,action:attack};}
 if(['sentinel','warden'].includes(u.role)){u.ap=0;event(s,'wait','Sentinel holds its post',{id:u.id});return {id:u.id,action:'wait'};}
 if(o?.kind==='capture'&&zone.includes(u.pos)){u.ap=0;event(s,'wait',unitName(u)+' holds the stones');return {id:u.id,action:'wait'};}
 const range=ACTIONS[attack].range,focus=o?.escort?foes.filter(v=>v.id===o.escort):foes;
 // Score legal positions by attack availability, distance and role; prefer stable ties.
 const score=p=>{const shot=foes.some(v=>distance(p,v.pos)<=range&&(attack==='shoot'?clearLine(s,p,v.pos):distance(p,v.pos)===1&&Math.abs(tile(s,p).h-tile(s,v.pos).h)<=1));
  return (shot?100:0)-Math.min(...focus.map(v=>distance(p,v.pos)))*5+(zone?-toZone(p)*7:0)+(attack==='shoot'?tile(s,p).h*3:0);};
 moves.sort((a,b)=>score(b)-score(a)||a-b);
 if(moves.length&&score(moves[0])>score(u.pos)){act(s,u.id,'move',moves[0]);return {id:u.id,action:'move'};}
 // Route around terrain instead of waiting indefinitely at a local scoring minimum.
 if(moves.length){const goal=foes.map(v=>v.pos);const q=[u.pos],seen=new Set(q),first=new Map();let chosen=null;
  while(q.length){const p=q.shift();if(p!==u.pos&&goal.some(g=>distance(p,g)<=range&&(attack==='shoot'?clearLine(s,p,g):distance(p,g)===1&&Math.abs(tile(s,p).h-tile(s,g).h)<=1))){chosen=first.get(p);break;}
   const [x,z]=coords(p);for(const [dx,dz] of DIRS){if(!inBounds(x+dx,z+dz))continue;const n=key(x+dx,z+dz);if(seen.has(n)||occupant(s,n)||tile(s,n).wall||Math.abs(tile(s,p).h-tile(s,n).h)>1)continue;seen.add(n);first.set(n,p===u.pos?n:first.get(p));q.push(n);}
  }
  if(chosen!==null&&moves.includes(chosen)){act(s,u.id,'move',chosen);return {id:u.id,action:'move'};}
 }
 u.ap=0;event(s,'wait',unitName(u)+' holds position');return {id:u.id,action:'wait'};
}
export function endRound(s){if(!beginEnemy(s))return false;while(s.phase==='enemy'&&!s.outcome)enemyAction(s);return true;}
export const BUILD_FIXTURES={oraclecounter:'Oracle counterplay · neutralize high ground',gatehold:'Gate Watch · deny access for three rounds',stonecombo:'Stone Toss experiment · raise then attack',shieldmaster:'Shield Bash · bypass frontal armor',commander:'Rally · transfer AP',windwalker:'Leap · cross a wall',mirecraft:'Bog · prepare a mud shot',deepcut:'Excavate · collapse a high perch',liferune:'Rune Mend · heal a wounded ally',whirlwind:'Cleave · hit adjacent foes',marksmanmaster:'Snipe · long-range elimination',worldshape:'Terraform · reshape a cross',aftershock:'Aftershock · shove downhill',ricochet:'Ricochet · aligned targets',fault:'Fault Line · create a ramp',stance:'Bulwark Stance · protect the Ranger',pursuit:'Pursuit · chain lethal strikes',highground:'High Ground · shoot downhill',tremor:'Tremor · lower an occupied tile'};
export function buildFixture(name){
 if(!Object.hasOwn(BUILD_FIXTURES,name))throw Error('Unknown build fixture');
 if(name==='gatehold'){const s=mission('defend');s.encounter='defend';return s;}
 const s=fresh();s.encounter='build-'+name;s.modifiers=['oraclecounter','stonecombo'].includes(name)?[]:[name];
 for(const t of s.tiles){t.h=0;t.wall=false;t.immutable=false;t.surface='grass';}
 for(const u of s.units)u.hp=0;
 const place=(id,x,z,h,face=0)=>{const u=unit(s,id);Object.assign(u,{pos:key(x,z),hp:CLASSES[u.kind].hp,face});tile(s,u.pos).h=h;};
 if(name==='aftershock'){place('v',1,3,1,1);place('b',2,3,1,3);place('m',3,2,0);place('b2',3,4,1);place('r',4,3,0);}
 if(name==='ricochet'){place('r',1,3,0,1);place('b',3,3,0,3);place('m',5,3,0,3);place('g',4,4,0);}
 if(name==='fault'){place('g',2,4,0);place('r',3,4,0);place('m',4,1,1);tile(s,key(2,3)).h=2;tile(s,key(2,2)).h=2;}
 if(name==='pursuit'){place('v',2,3,0,1);place('b',3,3,0,0);unit(s,'b').hp=3;place('m',2,2,0,0);unit(s,'m').hp=3;}
 if(name==='highground'){place('r',1,3,1,1);place('m',4,3,0,3);place('b',5,4,0,3);}
 if(name==='tremor'){place('g',2,4,0);place('m',2,2,1,2);place('v',1,4,0);}
 if(name==='oraclecounter'){place('g',2,4,1);place('r',3,4,1);place('m',3,2,2,2);unit(s,'m').role='oracle';unit(s,'m').hp=6;tile(s,key(3,3)).h=1;}
 if(name==='stonecombo'){s.campaignRules=12;place('g',2,3,0);place('m',4,3,0);unit(s,'m').hp=2;}
 const legendary={shieldmaster:'guardian',commander:'warlord',windwalker:'scout',mirecraft:'trapper',deepcut:'elementalist',liferune:'runesmith',whirlwind:'berserker',marksmanmaster:'sniper',worldshape:'earthshaper'};
 if(legendary[name]){s.modifiers=[legendary[name],name];switch(name){
 case 'shieldmaster':place('v',2,3,0,1);place('b',3,3,0,3);unit(s,'b').hp=2;break;
 case 'commander':place('v',2,3,0);place('r',3,3,0);unit(s,'r').ap=0;place('m',5,3,0);break;
 case 'windwalker':place('r',1,3,0);place('m',5,3,0);Object.assign(tile(s,key(2,3)),{wall:true,immutable:true});tile(s,key(3,3)).h=2;break;
 case 'mirecraft':place('r',1,3,0);place('m',3,3,0);unit(s,'m').hp=5;break;
 case 'deepcut':place('g',2,3,0);place('m',4,3,2);unit(s,'m').hp=2;break;
 case 'liferune':place('g',2,3,0);place('v',3,3,0);unit(s,'v').hp=3;place('m',5,3,0);break;
 case 'whirlwind':place('v',3,3,0);place('b',4,3,0,0);place('m',3,2,0);unit(s,'b').hp=3;unit(s,'m').hp=3;break;
 case 'marksmanmaster':place('r',0,3,0);place('m',6,3,0);break;
 case 'worldshape':place('g',2,3,0);place('r',3,3,0);place('m',5,3,0);break;
 }}
 if(name==='stance'){place('v',2,4,0);place('r',3,4,0);place('b',3,3,0,2);place('m',4,2,0,2);}
 return s;
}
export function fixture(name){if(Object.hasOwn(SKIRMISHES,name))return skirmish(name);if(name.startsWith('build-'))return buildFixture(name.slice(6));if(Object.hasOwn(MISSIONS,name))return mission(name);if(name==='crossfire'){const s=fresh();s.encounter='crossfire';unit(s,'b2').hp=CLASSES.bulwark.hp;return s;}const s=legacyEncounter();if(name==='legacy')return s;s.encounter=name;if(name==='ledge'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'v'),{hp:12,pos:key(2,4)});Object.assign(unit(s,'b'),{hp:9,pos:key(3,4),face:3});s.tiles[key(4,4)].h=0;}
 if(name==='sight'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'r'),{hp:8,pos:key(1,2)});Object.assign(unit(s,'m'),{hp:6,pos:key(3,2)});}
 if(name==='terrain'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'g'),{hp:9,pos:key(1,4)});Object.assign(unit(s,'r'),{hp:8,pos:key(2,4)});Object.assign(unit(s,'m'),{hp:6,pos:key(5,4)});}
 if(name==='ridge'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'r'),{hp:8,pos:key(1,4)});Object.assign(unit(s,'g'),{hp:9,pos:key(1,5)});Object.assign(unit(s,'m'),{hp:6,pos:key(4,4)});for(const [x,z,h] of [[1,4,0],[2,4,1],[3,4,0],[4,4,0]])s.tiles[key(x,z)].h=h;}
 if(name==='collision'){s.units.forEach(u=>u.hp=0);Object.assign(unit(s,'v'),{hp:12,pos:key(1,4)});Object.assign(unit(s,'b'),{hp:9,pos:key(2,4),face:3});Object.assign(unit(s,'m'),{hp:6,pos:key(3,4)});for(const x of [1,2,3])s.tiles[key(x,4)].h=1;}
 return s;}
export const SAVE_KEY='webxr-tactical-gym-v1';
function validObjective(s){
 const o=s.objective;if(!o)return !Object.hasOwn(MISSIONS,s.encounter);
 if(!Object.hasOwn(MISSIONS,o.kind)||s.encounter!==o.kind)return false;
 const expected=mission(o.kind).objective;
 return o.limit===expected.limit&&Array.isArray(o.zone)&&o.zone.length===expected.zone.length&&o.zone.every((p,i)=>p===expected.zone[i]&&!tile(s,p).wall)&&o.escort===expected.escort&&Number.isInteger(o.held)&&o.held>=0&&o.held<=(o.kind==='capture'?2:0);
}
export function validSave(s){
 return s?.version===1&&s.tiles?.length===49&&s.tiles.every(t=>Number.isInteger(t.h)&&t.h>=0&&t.h<=2&&typeof t.wall==='boolean'&&typeof t.immutable==='boolean'&&['grass','water','mud'].includes(t.surface))&&Array.isArray(s.units)&&s.units.length===6&&new Set(s.units.map(u=>u.id)).size===6&&s.units.every(u=>CLASSES[u.kind]&&Number.isInteger(u.pos)&&u.pos>=0&&u.pos<49&&Number.isInteger(u.hp)&&u.hp>=0&&u.hp<=CLASSES[u.kind].hp&&Number.isInteger(u.ap)&&u.ap>=0&&u.ap<=2&&Number.isInteger(u.face)&&u.face>=0&&u.face<4&&['enemy','player'].includes(u.team)&&(u.role===undefined||u.team==='enemy'&&(['sentinel','breaker','warden','titan'].includes(u.role)&&u.kind==='bulwark'||['skirmisher','hunter','oracle'].includes(u.role)&&u.kind==='marksman')))&&new Set(alive(s).map(u=>u.pos)).size===alive(s).length&&alive(s).every(u=>!tile(s,u.pos).wall)&&['player','enemy'].includes(s.phase)&&[null,'victory','defeat'].includes(s.outcome)&&Number.isInteger(s.round)&&s.round>=1&&Array.isArray(s.events)&&s.stats&&Object.keys(fresh().stats).every(k=>Number.isFinite(s.stats[k]))&&validObjective(s)&&(s.guard==null||(hasModifier(s,'v','stance')||hasModifier(s,'v','guardian'))&&['r','g'].includes(s.guard)&&unit(s,s.guard)?.hp>0&&unit(s,'v').hp>0)&&(s.modifiers===undefined||Array.isArray(s.modifiers)&&new Set(s.modifiers).size===s.modifiers.length&&s.modifiers.every(m=>Object.hasOwn(MODIFIERS,m)));
}
