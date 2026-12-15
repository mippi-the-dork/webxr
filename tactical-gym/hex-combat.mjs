// Hex action engine, sharing the reference ability and modifier definitions.
// State is plain serializable data; the board index is rebuilt on demand.
import {hexDisk,hexNeighbor,hexDistance,validHeight,MIN_HEIGHT,MAX_HEIGHT} from './hex.mjs';
import {createBattlefield,movementRoutes,clearLine as rayClear,distance as fieldDistance,facing as fieldFacing,shoveLanding,encodeBattlefield,decodeBattlefield,HEX_SCHEMA} from './hex-battlefield.mjs';
export const MAX_AP=2;
export const RESERVE_CAP=1;
export const baseAP=u=>u.baseAP??MAX_AP;
export const reserveCapacity=u=>u.reserveCapacity??RESERVE_CAP;
export const apLimit=u=>baseAP(u)+reserveCapacity(u);
export const copy=x=>structuredClone(x);
export const tile=(s,i)=>s.tiles[i];
export const alive=s=>s.units.filter(u=>u.hp>0);
export const unit=(s,id)=>s.units.find(u=>u.id===id);
export const occupant=(s,i)=>alive(s).find(u=>u.pos===i);
const field=s=>createBattlefield(s.coordinates.map((coord,i)=>({...s.tiles[i],coord})));
export const distance=(s,a,b)=>hexDistance(s.coordinates[a],s.coordinates[b]);
export const facing=(s,a,b)=>fieldFacing(field(s),a,b);
export const clearLine=(s,a,b)=>rayClear(field(s),a,b);
export function createState(cells,units,{encounter='hex-practice',modifiers=[],campaignRules=14,objective=null}={}){
 const f=createBattlefield(cells);
 const state={geometry:HEX_SCHEMA,version:1,encounter,coordinates:f.board.coordinates.map(p=>[...p]),tiles:f.tiles,units:copy(units),modifiers:[...modifiers],campaignRules,objective:copy(objective),round:1,phase:'player',outcome:null,events:[],stats:{actions:0,moves:0,terrain:0,shoves:0,fallDamage:0,damage:0},undo:null};
 if(!validState(state))throw new Error('Invalid hex combat state');
 return state;
}
export function practice(){
 const cells=hexDisk(3).map(coord=>({coord,h:0}));
 const f=createBattlefield(cells),at=(q,r)=>f.board.index([q,r]);
 const height=(q,r,h)=>cells[at(q,r)].h=h;
 height(0,0,1);height(1,0,2);height(2,0,-1);height(0,-1,1);height(-1,1,-1);
 cells[at(0,1)].surface='mud';
 const make=(id,kind,team,q,r,face)=>({id,kind,team,pos:at(q,r),hp:CLASSES[kind].hp,ap:MAX_AP,face});
 return createState(cells,[make('v','vanguard','player',-1,0,0),make('r','ranger','player',-2,1,0),make('g','geomancer','player',-1,-1,0),make('b','bulwark','enemy',0,0,3),make('m','marksman','enemy',2,-1,3)]);
}
export function routes(s,u,action='move'){
 if(action==='climb')return new Map(field(s).board.neighbors(u.pos).filter(p=>u.hp>0&&!tile(s,p).wall&&!occupant(s,p)&&tile(s,p).h>tile(s,u.pos).h).map(p=>[p,{cost:1,path:[p],damage:0,terminal:false}]));
 const spec=actionSpec(s,u.id,action);
 return movementRoutes(field(s),s.units,u,{budget:spec.range,maxClimb:action==='reposition'?2:1,ignoreMud:action==='reposition'||hasModifier(s,u.id,'surefoot')||hasModifier(s,u.id,'earthwalk')});
}
export function reachable(s,u,action='move'){return new Map([...routes(s,u,action)].map(([i,r])=>[i,r.path]));}
export function reason(s,id,action,target){
 const u=unit(s,id),a=actionSpec(s,id,action);
 if(s.outcome)return 'Encounter finished';
 if(!u||u.hp<=0||!a||!unitActions(s,id).includes(action))return 'Action unavailable';
 if(u.team!==s.phase)return 'Not this unit’s phase';
 if(u.ap<a.cost)return 'Not enough AP';
 if(!Number.isInteger(target)||!s.tiles[target])return 'Outside battlefield';
 if(action==='leap'||action==='dash')return distance(s,u.pos,target)<=a.range&&!occupant(s,target)&&!tile(s,target).wall?null:'Invalid landing tile';
 if(['move','reposition','climb'].includes(action))return routes(s,u,action).has(target)?null:'No legal path within range';
 const d=distance(s,u.pos,target),v=occupant(s,target),t=tile(s,target);
 if(d>a.range)return 'Out of range';
 if(action==='secondwind')return target===u.pos&&alive(s).some(w=>w.team===u.team&&w.id!==id&&w.ap<apLimit(w))?null:'Requires an ally with spent AP';
 if(action==='rebirth')return !v&&!t.wall&&s.units.some(w=>w.team===u.team&&w.hp===0)?null:'Requires a fallen ally and empty non-wall landing tile';
 if(action==='gravitywell')return clearLine(s,u.pos,target)&&gravityPlan(s,u,target).length?null:'Requires a clear line and movable enemies';
 if(action==='brace')return target===u.pos&&!s.braced?.[id]?null:'Already braced or invalid target';
 if(action==='hook'){if(!v||v.team===u.team||d!==2||!clearLine(s,u.pos,target))return 'Requires an enemy two tiles away';return pullTile(s,u,v)!==null?null:'Pull landing blocked';}
 if(['challenge','tether','flare','siphon','scatter'].includes(action))return v&&v.team!==u.team&&clearLine(s,u.pos,target)?null:'Invalid or blocked enemy target';
 if(action==='transpose')return v&&v.id!==id&&v.team===u.team?null:'Requires another ally';
 if(action==='exchange')return v&&v.id!==id&&v.team===u.team&&d===1&&Math.abs(tile(s,u.pos).h-t.h)<=1?null:'Requires reachable adjacent ally';
 if(['intercede','fieldaid'].includes(action))return v&&v.id!==id&&v.team===u.team&&d===1&&v.hp<CLASSES[v.kind].hp&&(action!=='intercede'||u.hp>1)?null:'Requires wounded adjacent ally';
 if(a.target==='terrain'){
  if(action==='breach')return t.wall&&!v&&!(s.objective?.zone??[]).includes(target)&&Math.abs(tile(s,u.pos).h-t.h)<=1?null:'Requires adjacent non-objective wall at reachable height';
  if(['barricade','causeway'].includes(action)){
   if(d!==1||v||t.immutable||t.wall||(s.objective?.zone??[]).includes(target)||Math.abs(tile(s,u.pos).h-t.h)>1)return 'Requires empty adjacent mutable non-objective terrain at reachable height';
   return action==='barricade'?(t.surface==='grass'||t.surface==='mud'?null:'Requires solid ground'):(t.surface==='mud'||t.surface==='water'?null:'Requires mud or water');
  }
  if(action==='equilibrium'||action==='ridgeweave')return terrainPattern(s,u,target,action).length?null:'No eligible elevation changes';
  if(action==='washout'||action==='sapperbolt'){
   if(d===0||!clearLine(s,u.pos,target)||v||!(s.objective?.zone??[]).every(p=>p!==target))return 'Requires empty non-objective terrain and clear firing line';
   if(action==='washout')return !t.immutable&&!t.wall&&t.surface==='mud'?null:'Requires mutable mud';
   return t.wall?null:'Requires a wall';
  }
  if(action==='trenchshot')return !t.immutable&&!t.wall&&!v&&t.surface==='grass'&&clearLine(s,u.pos,target)?null:'Requires empty mutable grass and clear firing line';
  if(['worldhammer','starfall','genesis'].includes(action)){if(action==='starfall'&&!clearLine(s,u.pos,target))return 'Firing line blocked';return null;}
  if(t.immutable||t.wall)return 'Terrain is fixed';
  if(action==='bog')return t.surface==='grass'?null:'Requires grass';
  if(action==='clearmud')return t.surface==='mud'?null:'Requires mud';
  if(action==='barrier'||action==='anchor')return !v&&!(s.objective?.zone??[]).includes(target)?null:'Requires empty non-objective tile';
  if(action==='level')return t.h!==0?null:'Already level';
  if(action==='pulse')return alive(s).some(w=>w.team!==u.team&&distance(s,w.pos,target)<=1)?null:'No enemy in pulse area';
  return validHeight(t.h+a.delta)?null:'Elevation limit';
 }
 if(!v||v.id===id||(a.target==='enemy'&&v.team===u.team)||(a.target==='ally'&&v.team!==u.team))return 'Invalid unit target';
 if(action==='rally')return v.ap<baseAP(v)?null:'Ally already has full AP';
 if(action==='rune')return v.hp<CLASSES[v.kind].hp?null:'Ally already has full HP';
 if(action==='guard'&&s.guard===v.id)return 'Already guarded';
 if(['shoot','snipe','pebble','lunge','volley','pinning'].includes(action))return clearLine(s,u.pos,target)?null:'Firing line blocked';
 if(d!==1||Math.abs(tile(s,u.pos).h-t.h)>1)return 'Target is not adjacent at a reachable height';
 return null;
}
export function targets(s,id,action){return s.tiles.map((_,i)=>i).filter(i=>reason(s,id,action,i)===null);}
export const CLASSES={
 vanguard:{name:'Vanguard',hp:12,actions:['move','strike','shove'],description:'Controls space with strikes and displacements.'},
 ranger:{name:'Ranger',hp:8,actions:['move','shoot','reposition'],description:'Exploits firing lanes and elevation.'},
 geomancer:{name:'Geomancer',hp:9,actions:['move','raise','lower'],description:'Changes the battlefield for the whole squad.'},
 bulwark:{name:'Bulwark',hp:9,actions:['move','strike','shove'],description:'Frontal shield reduces direct damage by 2.'},
 marksman:{name:'Marksman',hp:6,actions:['move','shoot','reposition'],description:'Seeks firing lanes and higher ground.'},
 shaper:{name:'Earthbinder',hp:7,actions:['move','raise','lower'],description:'Reshapes terrain and damages enemies with Lower.'},
 medic:{name:'Mender',hp:6,actions:['move','rune','pebble'],description:'Restores wounded allies; uses Stone Toss otherwise.'},
 assassin:{name:'Shade',hp:7,actions:['leap','strike','reposition'],description:'Jumps over terrain to reach vulnerable targets.'},
 pikeman:{name:'Pikeman',hp:8,actions:['move','lunge','shove'],description:'Threatens enemies from two tiles away.'},
 saboteur:{name:'Saboteur',hp:6,actions:['reposition','pinning','bog'],description:'Slows approaches with mud and ranged attacks.'},
 bombardier:{name:'Bombardier',hp:7,actions:['move','volley','pebble'],description:'Punishes clustered heroes with area damage.'},
 geomguard:{name:'Stone Sentinel',hp:9,actions:['move','strike','raise'],description:'Raises its own position to protect against direct attacks.'}
};
// Optional authored enemy roles; the standard campaign keeps its original AI.
export const ENEMY_ROLES={warden:{name:'Iron Warden',description:'Extra frontal protection while an adjacent ally survives.'},oracle:{name:'Storm Oracle',description:'Shots from higher ground deal 2 extra damage.'},titan:{name:'Stone Titan',description:'Shoves deal 2 extra initial damage and threaten falls and collisions.'},
 rustwarden:{name:'Rust Warden',description:'Reduces direct damage by 2 while standing in mud.'},glassoracle:{name:'Glass Oracle',description:'Long-range shots deal 1 extra damage, but adjacent direct attacks deal 1 extra damage to it.'},gravelord:{name:'Gravel Lord',description:'Shove deals 2 extra damage and gains 1 further damage against targets below it.'},siegekeeper:{name:'Siege Keeper',description:'Reduces direct damage by 2 while a living Mender is within two tiles.'},thunderhand:{name:'Thunder Hand',description:'Volley costs 1 AP and deals 3 damage.'},riftwarden:{name:'Rift Warden',description:'Direct damage from lower ground is reduced by 2.'},obsidian:{name:'Obsidian King',description:'Shove deals 3 damage; direct attacks from adjacent foes are reduced by 1.'},ashmarshal:{name:'Ash Marshal',description:'Strike gains 2 damage while a living ally is adjacent.'},ashqueen:{name:'Ash Queen',description:'Shoot gains 2 damage against targets in mud.'},voidoracle:{name:'Void Oracle',description:'Shoot has 6 range and ignores frontal armor only through normal facing rules.'},worldbreaker:{name:'Worldbreaker',description:'Shove deals 4 initial damage and prioritizes displacement impacts.'},lasttitan:{name:'The Last Titan',description:'Shove deals 3 damage; reduces direct damage by 1 while an ally survives.'},
 miresovereign:{name:'Mire Sovereign',description:'Uses Bog on its own tile or nearby heroes. Mud grants 1 direct damage reduction; strikes against muddy targets gain 1 damage.'},
 drownedcolossus:{name:'Drowned Colossus',description:'Shove deals 3 damage and gains 1 against targets standing in mud. Prioritizes hazardous displacement.'},
 fallenarchitect:{name:'Fallen Architect',description:'Raises its own ground to gain 1 armor against lower attackers, or lowers nearby heroes to inflict 1 damage.'},
 oathkeeper:{name:'Oathkeeper',description:'Uses Brace when threatened by two or more nearby heroes. Direct damage is reduced by 1 while a living Mender is within two tiles.'},
 sentinel:{name:'Sentinel',description:'Holds its post, strikes adjacent foes and does not pursue.'},
 skirmisher:{name:'Skirmisher',description:'Withdraws when an enemy is adjacent if it can open a firing lane at safer distance, then shoots.'},
 breaker:{name:'Breaker',description:'Uses Shove instead of Strike when it can inflict a fall, edge impact or collision.'},
 hunter:{name:'Hunter',description:'Prioritizes vulnerable targets at lower elevation when it has a clear shot.'}
};
export function unitName(u){return ENEMY_ROLES[u.role]?.name??CLASSES[u.kind].name;}
export function unitDescription(u){return CLASSES[u.kind].description+(ENEMY_ROLES[u.role]?' '+ENEMY_ROLES[u.role].description:'');}
export const EXTRA_ACTIONS={"hook":{"name":"Hook","cost":1,"range":2,"target":"enemy","description":"Pull an enemy one tile toward the Vanguard, if its landing is open.","damage":0},"exchange":{"name":"Exchange","cost":1,"range":1,"target":"ally","description":"Swap positions with an adjacent ally at reachable height."},"brace":{"name":"Brace","cost":1,"range":0,"target":"self","description":"Reduce the next direct enemy hit by 3 before the next player phase."},"challenge":{"name":"Challenge","cost":1,"range":2,"target":"enemy","description":"Reduce an enemy's next turn AP by 1 (minimum 1)."},"intercede":{"name":"Intercede","cost":1,"range":1,"target":"ally","description":"Transfer up to 3 HP from Vanguard to an adjacent wounded ally; leave at least 1 HP."},"sweep":{"name":"Sweep","cost":2,"range":1,"target":"enemy","description":"Deal 2 damage to all adjacent enemies within one elevation level.","damage":2},"tether":{"name":"Tether Shot","cost":1,"range":4,"target":"enemy","description":"Deal 1 damage and reduce target's next turn AP by 1 (minimum 1).","damage":1},"flare":{"name":"Flare","cost":1,"range":4,"target":"enemy","description":"Turn an enemy toward Ranger, opening its rear to allies."},"scatter":{"name":"Scatter Shot","cost":2,"range":3,"target":"enemy","description":"Deal 2 damage to the target and all adjacent enemies regardless of elevation.","damage":2},"dash":{"name":"Dash","cost":1,"range":2,"target":"tile","description":"Jump directly to an open tile within two tiles."},"fieldaid":{"name":"Field Aid","cost":1,"range":1,"target":"ally","description":"Restore 2 HP to an adjacent wounded ally."},"clearmud":{"name":"Clear Path","cost":1,"range":3,"target":"terrain","description":"Convert a mutable mud tile into grass."},"transpose":{"name":"Transpose","cost":2,"range":3,"target":"ally","description":"Swap positions with a living ally within three tiles."},"barrier":{"name":"Stone Barrier","cost":2,"range":3,"target":"terrain","description":"Create a permanent wall on an empty mutable non-objective tile."},"anchor":{"name":"Anchor","cost":1,"range":3,"target":"terrain","description":"Make a mutable tile immutable for the remainder of this encounter."},"siphon":{"name":"Siphon","cost":1,"range":3,"target":"enemy","description":"Deal up to 2 damage and restore that much HP to Geomancer.","damage":2},"level":{"name":"Level Ground","cost":1,"range":3,"target":"terrain","description":"Set a mutable tile's elevation to zero."},"pulse":{"name":"Earth Pulse","cost":2,"range":2,"target":"terrain","description":"Deal 2 damage to enemies on and adjacent to the selected tile."}};
export const ACTIONS={...EXTRA_ACTIONS,
 breach:{name:'Breach',cost:1,range:1,target:'terrain',description:'Break an adjacent wall into rubble (mud). Cannot affect marked objective sites.'},
 barricade:{name:'Barricade',cost:2,range:1,target:'terrain',description:'Build a wall on adjacent empty mutable grass or mud at reachable height. Cannot block objective sites.'},
 causeway:{name:'Lay Causeway',cost:1,range:1,target:'terrain',description:'Convert adjacent empty mutable mud or water into grass at reachable height. Cannot alter objective sites.'},
 equilibrium:{name:'Equilibrium',cost:2,range:3,target:'terrain',description:'Move each mutable neighboring tile one elevation level toward the selected tile. Center stays unchanged; occupants ride the terrain.'},
 ridgeweave:{name:'Ridge Weave',cost:2,range:3,target:'terrain',description:'Raise the selected tile and lower the next tile directly away from the Geomancer by one level. Both must be mutable and within elevation limits.'},
 washout:{name:'Washout Shot',cost:2,range:4,target:'terrain',description:'Flood an empty mutable mud tile into water along a clear firing line. Cannot alter objective sites.'},
 sapperbolt:{name:'Sapper Bolt',cost:2,range:3,target:'terrain',description:'Destroy a visible unoccupied non-objective wall at range, leaving mud.'},
 trenchshot:{name:'Trench Shot',cost:1,range:4,target:'terrain',description:'Fire into an empty mutable grass tile along a clear line, turning it into mud.'},
 secondwind:{name:'Second Wind',cost:2,range:0,target:'self',description:'Restore up to 2 AP to every other living ally, capped at their AP limit. Does not restore the caster.'},
 gravitywell:{name:'Gravity Well',cost:2,range:5,target:'terrain',description:'Pull enemies within two hexes of the selected tile one hex toward it, where an empty non-wall landing is available. Requires a clear line to the center.'},
 rebirth:{name:'Rebirth',cost:2,range:3,target:'terrain',description:'Return the first fallen squad member to a selected empty non-wall tile at half maximum HP and zero AP.'},
 worldhammer:{name:'World Hammer',cost:2,range:1,target:'terrain',description:'Crater a tile and its neighbors to minimum elevation, destroy walls outside objective sites, and deal 5 damage to enemies in the impact area.'},
 starfall:{name:'Starfall',cost:2,range:5,target:'terrain',description:'Rain celestial arrows on a tile and its neighbors. Deal 5 damage to enemies and turn mutable grass into mud. Requires a clear line to the center.'},
 genesis:{name:'Genesis',cost:2,range:3,target:'terrain',description:'Raise a tile and its six neighbors to maximum elevation and restore up to 4 HP to allies in the area. Fixed terrain remains unchanged.'},
 pebble:{name:'Stone Toss',cost:2,range:2,target:'enemy',damage:2,description:'Emergency attack when the Geomancer is the last surviving hero. Requires a clear firing line.'},
 climb:{name:'Climb',cost:2,range:1,target:'tile',description:'Climb onto any adjacent higher unoccupied non-wall tile, regardless of elevation difference.'},
 move:{name:'Move',cost:1,range:3,target:'tile',description:'Walk up to 3 tiles; climb one level or descend. Drops of two or more cause damage and end movement.'},
 strike:{name:'Strike',cost:1,range:1,target:'enemy',damage:3,description:'Deal 3 damage to an adjacent foe within one elevation level.'},
 shove:{name:'Shove',cost:1,range:1,target:'unit',damage:1,description:'Push an adjacent unit one tile; collisions and falls deal damage. Can push allies.'},
 shoot:{name:'Shoot',cost:1,range:4,target:'enemy',damage:3,description:'Deal 3 damage along a clear firing line within 4 tiles. Gain 1 damage when at least two levels above the target; stronger High Ground bonuses replace this.'},
 reposition:{name:'Reposition',cost:1,range:4,target:'tile',description:'Traverse up to 4 tiles; climb two levels. Damaging drops end movement.'},
 raise:{name:'Raise',cost:1,range:3,target:'terrain',delta:1,description:'Raise a mutable tile by one level, carrying its occupant.'},
 lower:{name:'Lower',cost:1,range:3,target:'terrain',delta:-1,description:'Lower a mutable tile by one level, carrying its occupant.'},
 rally:{name:'Rally',cost:1,range:2,target:'ally',description:'Restore 1 AP to an ally who has spent AP. Cannot exceed 2 AP.'},
 bulwark:{name:'Shield Bash',cost:1,range:1,target:'enemy',damage:2,description:'Damage an adjacent enemy without frontal shield reduction.'},
 leap:{name:'Leap',cost:1,range:3,target:'tile',description:'Jump directly to an unoccupied tile, ignoring intervening terrain.'},
 bog:{name:'Bog',cost:1,range:3,target:'terrain',description:'Turn a mutable grass tile into mud without changing elevation.'},
 excavate:{name:'Excavate',cost:1,range:2,target:'terrain',delta:-2,description:'Lower a mutable tile by two levels within elevation limits.'},
 rune:{name:'Rune Mend',cost:2,range:2,target:'ally',description:'Restore up to 3 HP to a living ally.'},
 cleave:{name:'Cleave',cost:2,range:1,target:'enemy',damage:3,description:'Strike the target and all other adjacent enemies within one elevation level.'},
 snipe:{name:'Snipe',cost:2,range:6,target:'enemy',damage:6,description:'A powerful long-range shot requiring a clear firing line.'},
 terraform:{name:'Terraform',cost:2,range:3,target:'terrain',delta:1,description:'Raise a tile and its eligible six adjacent neighbors by one level.'},
 lunge:{name:'Lunge',cost:1,range:2,target:'enemy',damage:3,description:'Strike within two tiles along a clear line.'},riposte:{name:'Riposte',cost:1,range:1,target:'enemy',damage:2,description:'Deal 2 damage plus 2 if target has more HP than attacker.'},volley:{name:'Volley',cost:2,range:4,target:'enemy',damage:2,description:'Damage target and adjacent enemies at the same elevation.'},pinning:{name:'Pinning Shot',cost:1,range:3,target:'enemy',damage:2,description:'Damage an enemy and muddy its mutable grass tile.'},guard:{name:'Guard',cost:1,range:1,target:'ally',description:'Protect an adjacent ally: the next direct enemy hit is reduced by 2 while the Vanguard remains adjacent. Expires next player phase.'}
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
export const AP_STONES=Object.fromEntries(['v','r','g'].flatMap(unit=>[['tempo-'+unit,{name:'Tempo Stone',unit,rarity:'legendary',capacity:'baseAP',description:'Gain one additional standard AP each turn.'}],['reserve-'+unit,{name:'Reserve Stone',unit,rarity:'legendary',capacity:'reserveCapacity',description:'Carry up to two unused AP into the next turn.'}]]));
export const CAMPAIGN_STONES={"ironstep":{"name":"Iron Step","unit":"v","rarity":"uncommon","description":"Move gains one movement point."},"guardedadvance":{"name":"Guarded Advance","unit":"v","rarity":"rare","description":"Reduce direct enemy damage by 1 while on higher ground."},"counterweight":{"name":"Counterweight","unit":"v","rarity":"rare","description":"Shove deals 1 extra initial damage against an uphill target."},"shieldwall":{"name":"Shield Wall","unit":"v","rarity":"epic","description":"Reduce direct enemy damage by 1 while adjacent to an ally."},"executioner":{"name":"Executioner","unit":"v","rarity":"epic","description":"Strike deals 2 extra damage to enemies at 3 HP or less."},"vanguardmaster":{"name":"Vanguard Mastery","unit":"v","rarity":"legendary","description":"Strike and Shove deal 1 extra base damage."},"longstride":{"name":"Long Stride","unit":"r","rarity":"uncommon","description":"Reposition gains one movement point."},"crossfire":{"name":"Crossfire","unit":"r","rarity":"rare","description":"Shoot deals 1 extra damage if an ally is adjacent to the target."},"lowshot":{"name":"Low Shot","unit":"r","rarity":"rare","description":"Shoot deals 1 extra damage against an uphill target."},"pointblank":{"name":"Point Blank","unit":"r","rarity":"epic","description":"Shoot deals 2 extra damage at adjacent range."},"eagleeye":{"name":"Eagle Eye","unit":"r","rarity":"epic","description":"Shoot gains one range and one base damage."},"rangermaster":{"name":"Ranger Mastery","unit":"r","rarity":"legendary","description":"Shoot gains 2 base damage."},"earthstride":{"name":"Earth Stride","unit":"g","rarity":"uncommon","description":"Move gains one movement point."},"stoneguard":{"name":"Stone Guard","unit":"g","rarity":"rare","description":"Reduce direct enemy damage by 1 while standing on elevated terrain."},"deepreach":{"name":"Deep Reach","unit":"g","rarity":"rare","description":"Raise and Lower gain one range."},"restoration":{"name":"Restoration","unit":"g","rarity":"epic","description":"Raise an allied occupied tile to restore 2 HP (in addition to Uplift)."},"fracture":{"name":"Fracture","unit":"g","rarity":"epic","description":"Lower an enemy occupied tile to deal 2 extra damage."},"geomancermaster":{"name":"Geomancer Mastery","unit":"g","rarity":"legendary","description":"Raise and Lower gain one range; Lower deals 2 extra damage to enemy occupants."}};
export const NEW_JOBS={lancer:{name:'Lancer Stone',unit:'v',job:true,rarity:'rare',description:'Unlock Lunge: strike a foe two tiles away along a clear line.'},sentineljob:{name:'Sentinel Stone',unit:'v',job:true,rarity:'rare',description:'Unlock Guard and reduce direct damage by 1 when adjacent to an ally.'},duelist:{name:'Duelist Stone',unit:'v',job:true,rarity:'rare',description:'Unlock Riposte: stronger against higher-health foes.'},volleyjob:{name:'Volley Stone',unit:'r',job:true,rarity:'rare',description:'Unlock Volley: damage target and nearby enemies.'},pathfinder:{name:'Pathfinder Stone',unit:'r',job:true,rarity:'rare',description:'Unlock Leap; Reposition gains one range.'},disruptor:{name:'Disruptor Stone',unit:'r',job:true,rarity:'rare',description:'Unlock Bog and Pinning Shot.'},lifebinder:{name:'Lifebinder Stone',unit:'g',job:true,rarity:'rare',description:'Unlock Rune Mend; Raise heals allied occupants for 1 HP.'},riftwalker:{name:'Riftwalker Stone',unit:'g',job:true,rarity:'rare',description:'Unlock Leap and Excavate.'},geomagus:{name:'Geomagus Stone',unit:'g',job:true,rarity:'rare',description:'Unlock Stone Toss and Terraform.'}};
export const SYNERGY_STONES={"followthrough":{"name":"Follow Through","unit":"r","rarity":"rare","description":"Shoot deals 2 extra damage to an enemy displaced by Vanguard this player phase."},"faultstrike":{"name":"Fault Strike","unit":"v","rarity":"rare","description":"Strike deals 2 extra damage to an enemy whose tile Geomancer lowered this player phase."},"markedearth":{"name":"Marked Earth","unit":"g","rarity":"rare","description":"Lower deals 2 extra damage to an enemy shot by Ranger this player phase."},"highguard":{"name":"High Guard","unit":"v","rarity":"epic","description":"Guard blocks 2 additional damage when the protected ally is above the attacker."},"coverfire":{"name":"Cover Fire","unit":"r","rarity":"epic","description":"Shoot deals 2 extra damage when Vanguard is adjacent to the target."},"shareduplift":{"name":"Shared Uplift","unit":"g","rarity":"epic","description":"Raise heals an allied occupant 2 HP if another ally is adjacent to them."},"bloodedge":{"name":"Blood Edge","unit":"v","rarity":"rare","curse":true,"description":"Strike gains 2 base damage, but Vanguard takes 1 extra direct enemy damage."},"glassbow":{"name":"Glass Bow","unit":"r","rarity":"rare","curse":true,"description":"Shoot gains 2 base damage, but Reposition loses 1 range."},"unstableearth":{"name":"Unstable Earth","unit":"g","rarity":"rare","curse":true,"description":"Lower deals 3 extra damage to enemies, but Raise loses 1 range."}};
export const JOB_BRANCHES={"longlance":{"name":"Long Lance","unit":"v","requires":"lancer","rarity":"epic","description":"Lunge gains one range."},"piercinglance":{"name":"Piercing Lance","unit":"v","requires":"lancer","rarity":"legendary","description":"Lunge gains 2 base damage."},"watchful":{"name":"Watchful","unit":"v","requires":"sentineljob","rarity":"epic","description":"Guard gains one additional blocked damage."},"sentinelfortress":{"name":"Sentinel Fortress","unit":"v","requires":"sentineljob","rarity":"legendary","description":"Reduce direct enemy damage by one additional point while adjacent to an ally."},"duelistedge":{"name":"Duelist Edge","unit":"v","requires":"duelist","rarity":"epic","description":"Riposte gains one base damage."},"duelistmaster":{"name":"Duelist Mastery","unit":"v","requires":"duelist","rarity":"legendary","description":"Riposte gains 2 additional damage against higher-health enemies."},"widevolley":{"name":"Wide Volley","unit":"r","requires":"volleyjob","rarity":"epic","description":"Volley gains one range."},"stormvolley":{"name":"Storm Volley","unit":"r","requires":"volleyjob","rarity":"legendary","description":"Volley deals one additional damage to each affected enemy."},"farleap":{"name":"Far Leap","unit":"r","requires":"pathfinder","rarity":"epic","description":"Leap gains one range."},"pathfinderstride":{"name":"Pathfinder Stride","unit":"r","requires":"pathfinder","rarity":"legendary","description":"Move and Reposition gain one range."},"deepmud":{"name":"Deep Mud","unit":"r","requires":"disruptor","rarity":"epic","description":"Bog and Pinning Shot gain one range."},"pinningmaster":{"name":"Pinning Mastery","unit":"r","requires":"disruptor","rarity":"legendary","description":"Pinning Shot gains 2 base damage."},"lifereach":{"name":"Life Reach","unit":"g","requires":"lifebinder","rarity":"epic","description":"Rune Mend gains one range."},"greatermend":{"name":"Greater Mend","unit":"g","requires":"lifebinder","rarity":"legendary","description":"Rune Mend restores up to 5 HP."},"riftreach":{"name":"Rift Reach","unit":"g","requires":"riftwalker","rarity":"epic","description":"Excavate and Leap gain one range."},"riftcollapse":{"name":"Rift Collapse","unit":"g","requires":"riftwalker","rarity":"legendary","description":"Excavate deals 3 additional damage to enemy occupants."},"magusreach":{"name":"Magus Reach","unit":"g","requires":"geomagus","rarity":"epic","description":"Stone Toss and Terraform gain one range."},"maguspower":{"name":"Magus Power","unit":"g","requires":"geomagus","rarity":"legendary","description":"Stone Toss gains 2 base damage."}};
export const EXTRA_STONES={"rangerward":{"name":"Ranger Ward","unit":"v","description":"Reduce direct damage by 1 while adjacent to living Ranger.","rarity":"rare","synergy":true},"earthward":{"name":"Earth Ward","unit":"v","description":"Reduce direct damage by 1 while adjacent to living Geomancer.","rarity":"rare","synergy":true},"openingstrike":{"name":"Opening Strike","unit":"v","description":"Strike deals 1 extra damage to an enemy shot by Ranger this phase.","rarity":"rare","synergy":true},"mudhammer":{"name":"Mud Hammer","unit":"v","description":"Shove deals 1 extra damage against an enemy in mud while Ranger lives.","rarity":"rare","synergy":true},"earthshot":{"name":"Earth Shot","unit":"r","description":"Shoot deals 1 extra damage against an enemy lowered by Geomancer this phase.","rarity":"rare","synergy":true},"shieldline":{"name":"Shield Line","unit":"r","description":"Reduce direct damage by 1 while adjacent to living Vanguard.","rarity":"rare","synergy":true},"highlink":{"name":"High Link","unit":"r","description":"Shoot deals 1 extra damage when Geomancer is higher than the target.","rarity":"rare","synergy":true},"mudvolley":{"name":"Mud Volley","requires":"volleyjob","unit":"r","description":"Volley deals 1 extra damage to its primary target in mud while Geomancer lives.","rarity":"rare","synergy":true},"shatteredearth":{"name":"Shattered Earth","unit":"g","description":"Lower or Excavate deals 1 extra damage to an enemy displaced by Vanguard this phase.","rarity":"rare","synergy":true},"earthshield":{"name":"Earth Shield","unit":"g","description":"Reduce direct damage by 1 while adjacent to living Vanguard.","rarity":"rare","synergy":true},"rangeruplift":{"name":"Ranger Uplift","unit":"g","description":"Raise restores 2 HP when targeting living Ranger.","rarity":"rare","synergy":true},"vanguarduplift":{"name":"Vanguard Uplift","unit":"g","description":"Raise restores 2 HP when targeting living Vanguard.","rarity":"rare","synergy":true},"heavyblade":{"name":"Heavy Blade","unit":"v","description":"Strike gains 2 damage; Move loses one range.","rarity":"rare","curse":true},"recklessshove":{"name":"Reckless Shove","unit":"v","description":"Shove gains 2 damage; Strike loses one damage.","rarity":"rare","curse":true},"shortreach":{"name":"Short Reach","unit":"v","description":"Move gains one range; Shove loses one damage.","rarity":"rare","curse":true},"ironburden":{"name":"Iron Burden","unit":"v","description":"Reduce direct enemy damage by 1; Move loses one range.","rarity":"rare","curse":true},"brittleguard":{"name":"Brittle Guard","unit":"v","description":"Guard blocks 2 additional damage; incoming direct enemy damage increases by 1.","rarity":"rare","curse":true},"heavyarrow":{"name":"Heavy Arrow","unit":"r","description":"Shoot gains 2 damage; Shoot loses one range.","rarity":"rare","curse":true},"longbowcurse":{"name":"Longbow Curse","unit":"r","description":"Shoot gains 2 range; Shoot loses one damage.","rarity":"rare","curse":true},"fleetingbow":{"name":"Fleeting Bow","unit":"r","description":"Reposition gains one range; Shoot loses one damage.","rarity":"rare","curse":true},"fragilesight":{"name":"Fragile Sight","unit":"r","description":"Shoot gains one damage; incoming direct enemy damage increases by 1.","rarity":"rare","curse":true},"mudbound":{"name":"Mudbound","requires":"disruptor","unit":"r","description":"Pinning Shot gains 2 damage; Reposition loses one range.","rarity":"rare","curse":true},"deepfault":{"name":"Deep Fault","unit":"g","description":"Lower gains 2 range; Raise loses one range.","rarity":"rare","curse":true},"highcostearth":{"name":"High Cost Earth","unit":"g","description":"Raise gains 2 range; Lower loses one range.","rarity":"rare","curse":true},"fragileearth":{"name":"Fragile Earth","unit":"g","description":"Lower deals 2 extra damage to enemies; incoming direct enemy damage increases by 1.","rarity":"rare","curse":true},"heavycrystal":{"name":"Heavy Crystal","requires":"geomagus","unit":"g","description":"Stone Toss gains 2 damage; Move loses one range.","rarity":"rare","curse":true},"slowmend":{"name":"Slow Mend","requires":"lifebinder","unit":"g","description":"Rune Mend restores 2 extra HP; Rune Mend costs 1 additional AP.","rarity":"rare","curse":true}};
export const STONE_SETS={engineering:{name:'Siege Engineers',requires:['breachstone','sapperboltstone','ridgeweavestone'],description:'Sapper Bolt and Ridge Weave gain 1 range.'},watershed:{name:'Watershed',requires:['causewaystone','washoutstone','equilibriumstone'],description:'Washout Shot and Equilibrium gain 1 range.'},fieldworks:{name:'Fieldworks',requires:['barricadestone','trenchstone','ability-anchor'],description:'Trench Shot and Anchor gain 1 range.'},...{"lance":{"name":"Pike Line","requires":["lancer","longlance","piercinglance"],"description":"Lunge gains 1 damage."},"duel":{"name":"Duelist's Oath","requires":["duelist","duelistedge","duelistmaster"],"description":"Riposte gains 1 damage."},"rage":{"name":"Berserker's Fury","requires":["berserker","frenzy","whirlwind"],"description":"Cleave gains 1 damage."},"command":{"name":"Commanding Presence","requires":["warlord","hammer","commander"],"description":"Rally gains 1 range."},"guardian":{"name":"Guardian's Resolve","requires":["guardian","aegis","shieldmaster"],"description":"Shield Bash gains 1 damage."},"volley":{"name":"Arrow Storm","requires":["volleyjob","widevolley","stormvolley"],"description":"Volley gains 1 range."},"path":{"name":"Pathfinder's Trail","requires":["pathfinder","farleap","pathfinderstride"],"description":"Leap gains 1 range."},"trap":{"name":"Snare Network","requires":["trapper","snare","mirecraft"],"description":"Bog gains 1 range."},"scout":{"name":"Wind Trail","requires":["scout","trailblazer","windwalker"],"description":"Reposition gains 1 range."},"disrupt":{"name":"Mud Dominion","requires":["disruptor","deepmud","pinningmaster"],"description":"Pinning Shot gains 1 damage."},"rift":{"name":"Rift Conduit","requires":["riftwalker","riftreach","riftcollapse"],"description":"Excavate gains 1 range."},"magus":{"name":"Stone Circuit","requires":["geomagus","magusreach","maguspower"],"description":"Stone Toss gains 1 damage."},"world":{"name":"World Architect","requires":["earthshaper","tectonic","worldshape"],"description":"Terraform gains 1 range."}},"formation":{"name":"Shield Formation","requires":["sentineljob","watchful","sentinelfortress"],"description":"Vanguard Guard blocks 1 additional damage."},"marksman":{"name":"Long Watch","requires":["sniper","deadeye","marksmanmaster"],"description":"Ranger Snipe gains 1 range."},"terrain":{"name":"Living Earth","requires":["lifebinder","lifereach","greatermend"],"description":"Geomancer Rune Mend restores 1 additional HP."},"coordination":{"name":"Combined Arms","requires":["faultstrike","followthrough","markedearth"],"description":"Each of these three synergy damage bonuses increases by 1."},"mobility":{"name":"Trail Company","requires":["ironstep","longstride","earthstride"],"description":"All heroes gain one additional Move range."}};
export function activeStoneSets(modifiers=[]){return Object.keys(STONE_SETS).filter(id=>STONE_SETS[id].requires.every(m=>modifiers.includes(m)));}
const hasSet=(s,id)=>STONE_SETS[id].requires.every(m=>s.modifiers?.includes(m));
export const ABILITY_STONES={"ability-hook":{"name":"Hook Stone","unit":"v","rarity":"rare","description":"Unlock Hook: Pull an enemy one tile toward the Vanguard, if its landing is open.","ability":"hook"},"ability-exchange":{"name":"Exchange Stone","unit":"v","rarity":"rare","description":"Unlock Exchange: Swap positions with an adjacent ally at reachable height.","ability":"exchange"},"ability-brace":{"name":"Brace Stone","unit":"v","rarity":"rare","description":"Unlock Brace: Reduce the next direct enemy hit by 3 before the next player phase.","ability":"brace"},"ability-challenge":{"name":"Challenge Stone","unit":"v","rarity":"rare","description":"Unlock Challenge: Reduce an enemy's next turn AP by 1 (minimum 1).","ability":"challenge"},"ability-intercede":{"name":"Intercede Stone","unit":"v","rarity":"rare","description":"Unlock Intercede: Transfer up to 3 HP from Vanguard to an adjacent wounded ally; leave at least 1 HP.","ability":"intercede"},"ability-sweep":{"name":"Sweep Stone","unit":"v","rarity":"epic","description":"Unlock Sweep: Deal 2 damage to all adjacent enemies within one elevation level.","ability":"sweep"},"ability-tether":{"name":"Tether Shot Stone","unit":"r","rarity":"rare","description":"Unlock Tether Shot: Deal 1 damage and reduce target's next turn AP by 1 (minimum 1).","ability":"tether"},"ability-flare":{"name":"Flare Stone","unit":"r","rarity":"rare","description":"Unlock Flare: Turn an enemy toward Ranger, opening its rear to allies.","ability":"flare"},"ability-scatter":{"name":"Scatter Shot Stone","unit":"r","rarity":"epic","description":"Unlock Scatter Shot: Deal 2 damage to the target and all adjacent enemies regardless of elevation.","ability":"scatter"},"ability-dash":{"name":"Dash Stone","unit":"r","rarity":"rare","description":"Unlock Dash: Jump directly to an open tile within two tiles.","ability":"dash"},"ability-fieldaid":{"name":"Field Aid Stone","unit":"r","rarity":"rare","description":"Unlock Field Aid: Restore 2 HP to an adjacent wounded ally.","ability":"fieldaid"},"ability-clearmud":{"name":"Clear Path Stone","unit":"r","rarity":"rare","description":"Unlock Clear Path: Convert a mutable mud tile into grass.","ability":"clearmud"},"ability-transpose":{"name":"Transpose Stone","unit":"g","rarity":"epic","description":"Unlock Transpose: Swap positions with a living ally within three tiles.","ability":"transpose"},"ability-barrier":{"name":"Stone Barrier Stone","unit":"g","rarity":"epic","description":"Unlock Stone Barrier: Create a permanent wall on an empty mutable non-objective tile.","ability":"barrier"},"ability-anchor":{"name":"Anchor Stone","unit":"g","rarity":"rare","description":"Unlock Anchor: Make a mutable tile immutable for the remainder of this encounter.","ability":"anchor"},"ability-siphon":{"name":"Siphon Stone","unit":"g","rarity":"rare","description":"Unlock Siphon: Deal up to 2 damage and restore that much HP to Geomancer.","ability":"siphon"},"ability-level":{"name":"Level Ground Stone","unit":"g","rarity":"rare","description":"Unlock Level Ground: Set a mutable tile's elevation to zero.","ability":"level"},"ability-pulse":{"name":"Earth Pulse Stone","unit":"g","rarity":"epic","description":"Unlock Earth Pulse: Deal 2 damage to enemies on and adjacent to the selected tile.","ability":"pulse"}};
export const NEW_TERRAIN_STONES={equilibriumstone:{name:'Equilibrium Stone',unit:'g',rarity:'epic',ability:'equilibrium',description:ACTIONS.equilibrium.description},ridgeweavestone:{name:'Ridge Weaver Stone',unit:'g',rarity:'rare',ability:'ridgeweave',description:ACTIONS.ridgeweave.description},washoutstone:{name:'Washout Stone',unit:'r',rarity:'epic',ability:'washout',description:ACTIONS.washout.description},sapperboltstone:{name:'Sapper Bolt Stone',unit:'r',rarity:'rare',ability:'sapperbolt',description:ACTIONS.sapperbolt.description},barricadestone:{name:'Field Engineer Stone',unit:'v',rarity:'epic',ability:'barricade',description:ACTIONS.barricade.description},causewaystone:{name:'Pioneer Stone',unit:'v',rarity:'rare',ability:'causeway',description:ACTIONS.causeway.description},breachstone:{name:'Siegebreaker Stone',unit:'v',rarity:'rare',ability:'breach',description:ACTIONS.breach.description},trenchstone:{name:'Trench Shot Stone',unit:'r',rarity:'rare',ability:'trenchshot',description:ACTIONS.trenchshot.description}};
export const GOD_STONES={godsecondwind:{name:'Second Wind',unit:'v',rarity:'god',ability:'secondwind',description:ACTIONS.secondwind.description},godgravity:{name:'Gravity Well',unit:'r',rarity:'god',ability:'gravitywell',description:ACTIONS.gravitywell.description},godrebirth:{name:'Rebirth',unit:'g',rarity:'god',ability:'rebirth',description:ACTIONS.rebirth.description},godhammer:{name:'World Hammer',unit:'v',rarity:'god',ability:'worldhammer',description:ACTIONS.worldhammer.description},godstarfall:{name:'Starfall',unit:'r',rarity:'god',ability:'starfall',description:ACTIONS.starfall.description},godgenesis:{name:'Genesis',unit:'g',rarity:'god',ability:'genesis',description:ACTIONS.genesis.description}};
export const MODIFIERS={...NEW_TERRAIN_STONES,...GOD_STONES,...ABILITY_STONES,...EXPANSION_MODIFIERS,...AP_STONES,...CAMPAIGN_STONES,...NEW_JOBS,...SYNERGY_STONES,...JOB_BRANCHES,...EXTRA_STONES,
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
 deepcut:{name:'Deep Cut',unit:'g',requires:'elementalist',rarity:'legendary',description:'Unlock Excavate: lower terrain by two levels in one action.'},
 liferune:{name:'Life Rune',unit:'g',requires:'runesmith',rarity:'legendary',description:'Unlock Rune Mend: restore 3 HP to a living ally.'},
 whirlwind:{name:'Whirlwind',unit:'v',requires:'berserker',rarity:'legendary',description:'Unlock Cleave: 2 AP to strike all adjacent enemies.'},
 marksmanmaster:{name:'Perfect Shot',unit:'r',requires:'sniper',rarity:'legendary',description:'Unlock Snipe: 2 AP, 6 range, 6 damage.'},
 worldshape:{name:'Worldshaper',unit:'g',requires:'earthshaper',rarity:'legendary',description:'Unlock Terraform: raise a tile and its six neighbors for 2 AP.'},
 guardian:{name:'Guardian Stone',unit:'v',description:'Job Stone: unlock Guard. Strike gains 1 damage against enemies adjacent to another living squad member.',job:true,rarity:'rare'},
 berserker:{name:'Berserker Stone',unit:'v',description:'Job Stone: Strike deals 1 extra damage.',job:true,rarity:'rare'},
 warlord:{name:'Warlord Stone',unit:'v',description:'Job Stone: Shove deals 1 extra initial damage.',job:true,rarity:'rare'},
 sniper:{name:'Sniper Stone',unit:'r',description:'Job Stone: Shoot reaches one extra tile.',job:true,rarity:'rare'},
 scout:{name:'Scout Stone',unit:'r',description:'Job Stone: Reposition reaches one extra tile; Move reaches one extra tile (stacks with Trailblazer).',job:true,rarity:'rare'},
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
 if(u.role==='miresovereign')return [...CLASSES[u.kind].actions,'climb','bog'];
 if(u.role==='fallenarchitect')return [...CLASSES[u.kind].actions,'climb','raise','lower'];
 if(u.role==='oathkeeper')return [...CLASSES[u.kind].actions,'climb','brace'];
 if(['breaker','titan','gravelord','obsidian','worldbreaker','lasttitan','drownedcolossus'].includes(u.role))return [...new Set([...CLASSES[u.kind].actions,'climb','shove'])];
 return [...new Set([...CLASSES[u.kind].actions,'climb',...Object.entries({...ABILITY_STONES,...NEW_TERRAIN_STONES,...GOD_STONES}).filter(([m])=>hasModifier(s,id,m)).map(([,m])=>m.ability),...Object.entries({lancer:['lunge'],sentineljob:['guard'],duelist:['riposte'],volleyjob:['volley'],pathfinder:['leap'],disruptor:['bog','pinning'],lifebinder:['rune'],riftwalker:['leap','excavate'],geomagus:['pebble','terraform']}).filter(([m])=>hasModifier(s,id,m)).flatMap(([,a])=>a),...(s.campaignRules>=11&&u.kind==='geomancer'&&u.team==='player'&&!alive(s).some(v=>v.team==='player'&&v.id!==id)?['pebble']:[]),...(hasModifier(s,id,'stance')||hasModifier(s,id,'guardian')?['guard']:[]),...(hasModifier(s,id,'whirlwind')?['cleave']:[]),...(hasModifier(s,id,'marksmanmaster')?['snipe']:[]),...(hasModifier(s,id,'worldshape')?['terraform']:[]),...Object.entries({shieldmaster:'bulwark',commander:'rally',windwalker:'leap',mirecraft:'bog',deepcut:'excavate',liferune:'rune'}).filter(([m])=>hasModifier(s,id,m)).map(([,a])=>a)])];
}
export function actionSpec(s,id,action){
 const base=ACTIONS[action],u=s.units.find(v=>v.id===id);if(!base)return base;if(u?.team!=='player'){const spec={...base};if(['titan','gravelord','obsidian','lasttitan','drownedcolossus'].includes(u?.role)&&action==='shove')spec.damage=3;if(u?.role==='worldbreaker'&&action==='shove')spec.damage=4;if(u?.role==='voidoracle'&&action==='shoot')spec.range=6;if(u?.role==='glassoracle'&&action==='shoot'){spec.range=5;spec.damage=4;}if(u?.role==='thunderhand'&&action==='volley'){spec.cost=1;spec.damage=3;}return spec;}
 const mods=s.modifiers??[];let spec={...base};
 // Improve the initial Volley Job without increasing its completed set ceiling.
 if(action==='volley'&&hasModifier(s,id,'volleyjob')){spec.damage=3;spec.description='Deal 3 damage to the target and adjacent enemies at the same elevation.';}
 // Catalog 12 uses the revised Stone Toss; older expeditions retain their original rules.
 if(action==='pebble'&&s.campaignRules>=12)Object.assign(spec,{cost:1,damage:1,description:'Deal 1 damage, plus 1 from higher ground. Emergency attack for the last surviving Geomancer. Requires a clear firing line.'});
 if(id==='v'&&action==='strike'&&mods.includes('edge'))Object.assign(spec,{damage:4,description:'Deal 4 damage to an adjacent foe within one elevation level.'});
 if(id==='r'&&action==='shoot'&&mods.includes('sight'))Object.assign(spec,{range:5,description:'Deal 3 damage along a clear firing line within 5 tiles.'});
 if(id==='g'&&['raise','lower'].includes(action)&&mods.includes('reach'))Object.assign(spec,{range:4,description:base.description+' Extended reach: 4 tiles.'});
 if(action==='strike')spec.damage+=(hasModifier(s,id,'berserker')?1:0)+(hasModifier(s,id,'aegis')?2:0);
 if(action==='shove'&&hasModifier(s,id,'warlord'))spec.damage++;
 if(action==='shoot'){if(hasModifier(s,id,'sniper'))spec.range++;if(hasModifier(s,id,'snare'))spec.damage++;}
 if(action==='reposition'&&hasModifier(s,id,'scout'))spec.range++;
 if(action==='move'&&hasModifier(s,id,'scout'))spec.range++;
 if(action==='move'&&(hasModifier(s,id,'trailblazer')||hasModifier(s,id,'march')||hasModifier(s,id,'stonepath')))spec.range++;
 if(['raise','lower'].includes(action))spec.range+=(hasModifier(s,id,'earthshaper')?1:0)+(hasModifier(s,id,'ward')?1:0);
 if(action==='move'&&(hasModifier(s,id,'ironstep')||hasModifier(s,id,'earthstride')))spec.range++;
 if(action==='reposition'&&(hasModifier(s,id,'longstride')||hasModifier(s,id,'pathfinder')))spec.range++;
 if(['strike','shove'].includes(action)&&hasModifier(s,id,'vanguardmaster'))spec.damage++;
 if(action==='shoot'){if(hasModifier(s,id,'eagleeye')){spec.range++;spec.damage++;}if(hasModifier(s,id,'rangermaster'))spec.damage+=2;}
 if(['raise','lower'].includes(action))spec.range+=(hasModifier(s,id,'deepreach')?1:0)+(hasModifier(s,id,'geomancermaster')?1:0);
 if(action==='strike'&&hasModifier(s,id,'bloodedge'))spec.damage+=2;
 if(action==='shoot'&&hasModifier(s,id,'glassbow'))spec.damage+=2;
 if(action==='reposition'&&hasModifier(s,id,'glassbow'))spec.range=Math.max(1,spec.range-1);
 if(action==='raise'&&hasModifier(s,id,'unstableearth'))spec.range=Math.max(1,spec.range-1);
 const branchRange={lunge:['longlance'],volley:['widevolley'],leap:['farleap','riftreach'],move:['pathfinderstride'],reposition:['pathfinderstride'],bog:['deepmud'],pinning:['deepmud'],rune:['lifereach'],excavate:['riftreach'],pebble:['magusreach'],terraform:['magusreach']};for(const m of branchRange[action]??[])if(hasModifier(s,id,m))spec.range++;
 const branchDamage={lunge:['piercinglance',2],riposte:['duelistedge',1],volley:['stormvolley',1],pinning:['pinningmaster',2],pebble:['maguspower',2]}[action];if(branchDamage&&hasModifier(s,id,branchDamage[0]))spec.damage+=branchDamage[1];
 for(const [m,a,key,n] of [["heavyblade","strike","damage",2],["heavyblade","move","range",-1],["recklessshove","shove","damage",2],["recklessshove","strike","damage",-1],["shortreach","move","range",1],["shortreach","shove","damage",-1],["ironburden","move","range",-1],["heavyarrow","shoot","damage",2],["heavyarrow","shoot","range",-1],["longbowcurse","shoot","range",2],["longbowcurse","shoot","damage",-1],["fleetingbow","reposition","range",1],["fleetingbow","shoot","damage",-1],["fragilesight","shoot","damage",1],["mudbound","pinning","damage",2],["mudbound","reposition","range",-1],["deepfault","lower","range",2],["deepfault","raise","range",-1],["highcostearth","raise","range",2],["highcostearth","lower","range",-1],["heavycrystal","pebble","damage",2],["heavycrystal","move","range",-1],["slowmend","rune","cost",1]])if(action===a&&hasModifier(s,id,m))spec[key]=Math.max(key==='damage'?0:1,spec[key]+n);
 for(const [set,a,key,n,hero] of [["lance","lunge","damage",1,"v"],["duel","riposte","damage",1,"v"],["rage","cleave","damage",1,"v"],["command","rally","range",1,"v"],["guardian","bulwark","damage",1,"v"],["volley","volley","range",1,"r"],["path","leap","range",1,"r"],["trap","bog","range",1,"r"],["scout","reposition","range",1,"r"],["disrupt","pinning","damage",1,"r"],["rift","excavate","range",1,"g"],["magus","pebble","damage",1,"g"],["world","terraform","range",1,"g"]])if(id===hero&&action===a&&hasSet(s,set))spec[key]+=n;
 if(action==='move'&&hasSet(s,'mobility'))spec.range++;
 if(action==='snipe'&&hasSet(s,'marksman'))spec.range++;
 for(const [set,actions] of [['engineering',['sapperbolt','ridgeweave']],['watershed',['washout','equilibrium']],['fieldworks',['trenchshot','anchor']]])if(actions.includes(action)&&hasSet(s,set)){spec.range++;spec.description+=' Set bonus: +1 range.';}
 const extra=action==='shove'?'aftershock':action==='shoot'?'ricochet':['raise','lower'].includes(action)?'fault':null;
 if(extra&&hasModifier(s,id,extra))spec.description+=' '+MODIFIERS[extra].description;
 if(action==='strike'&&hasModifier(s,id,'guardian'))spec.description+=' Guardian: +1 damage against foes adjacent to another living squad member.';
 if(id==='v'&&action==='strike')spec.description+=' +1 damage against an enemy lowered by Geomancer this turn (Fault Strike replaces this bonus).';
 if(id==='r'&&action==='shoot')spec.description+=' +1 damage against an enemy displaced by Vanguard this turn (Follow Through replaces this bonus).';
 if(id==='g'&&['lower','excavate'].includes(action))spec.description+=' Enemy targets become vulnerable to Vanguard Strike this turn.';
 if(id==='v'&&['shove','hook'].includes(action))spec.description+=' Successful enemy displacement improves Ranger Shoot this turn.';
 if(id==='r'&&action==='shoot'&&mods.includes('sight'))spec.description+=' Gain 1 damage when at least two levels above the target; stronger High Ground bonuses replace this.';
 const conditional=action==='strike'?'pursuit':action==='shoot'?'highground':action==='lower'?'tremor':null;if(conditional&&hasModifier(s,id,conditional))spec.description+=' '+MODIFIERS[conditional].description;
 return spec;
}
function event(s,type,message,detail={}){s.events.push({type,message,...detail});if(s.events.length>80)s.events.shift();}
export function guardActive(s,id){
 const v=unit(s,id),guard=unit(s,'v');
 return s.guard===id&&v?.hp>0&&guard?.hp>0&&distance(s,v.pos,guard.pos)===1&&Math.abs(tile(s,v.pos).h-tile(s,guard.pos).h)<=1;
}
// The actual damage resolver produces the explanation; UI never reimplements combat math.
function damage(s,v,n,source,{direct=false,components=null}={}){
 const breakdown=components?components.map(x=>({...x})):[{label:'Impact',amount:n}];
 const reduce=(label,amount)=>{const blocked=Math.min(n,amount);n=Math.max(0,n-amount);if(blocked)breakdown.push({label,amount:-blocked});};
 if(direct&&source.team==='enemy'&&hasModifier(s,v.id,'bloodedge')){n++;breakdown.push({label:'Blood Edge vulnerability',amount:1});}
 if(direct&&v.team!==source.team){if(v.role==='rustwarden'&&tile(s,v.pos).surface==='mud')reduce('Rust armor',2);if(v.role==='miresovereign'&&tile(s,v.pos).surface==='mud')reduce('Mire armor',1);if(v.role==='fallenarchitect'&&tile(s,v.pos).h>tile(s,source.pos).h)reduce('Architect armor',1);if(v.role==='oathkeeper'&&alive(s).some(w=>w.kind==='medic'&&w.team===v.team&&distance(s,w.pos,v.pos)<=2))reduce('Oathbound protection',1);if(v.role==='glassoracle'&&distance(s,v.pos,source.pos)===1){n++;breakdown.push({label:'Fragile glass',amount:1});}if(v.role==='siegekeeper'&&alive(s).some(w=>w.kind==='medic'&&w.team===v.team&&distance(s,w.pos,v.pos)<=2))reduce('Mender protection',2);if(v.role==='riftwarden'&&tile(s,v.pos).h>tile(s,source.pos).h)reduce('Rift armor',2);if(v.role==='obsidian'&&distance(s,v.pos,source.pos)===1)reduce('Obsidian armor',1);if(v.role==='lasttitan'&&alive(s).some(w=>w.id!==v.id&&w.team===v.team))reduce('Last Titan formation',1);if(v.kind==='geomguard'&&tile(s,v.pos).h>tile(s,source.pos).h)reduce('Stone Sentinel armor',1);}
 if(direct&&source.team==='enemy'&&v.team==='player'){for(const [m,ally] of [['rangerward','r'],['earthward','g'],['shieldline','v'],['earthshield','v']]){const a=unit(s,ally);if(hasModifier(s,v.id,m)&&a?.hp>0&&distance(s,a.pos,v.pos)===1)reduce(MODIFIERS[m].name,1);}if(hasModifier(s,v.id,'ironburden'))reduce('Iron Burden',1);for(const m of ['brittleguard','fragilesight','fragileearth'])if(hasModifier(s,v.id,m)){n++;breakdown.push({label:MODIFIERS[m].name+' vulnerability',amount:1});}}
 if(direct&&source.team!==v.team&&s.braced?.[v.id]){reduce('Brace',3);delete s.braced[v.id];}
 const protectedHit=direct&&source.team==='enemy'&&v.team==='player'&&guardActive(s,v.id);
 if(protectedHit){reduce('Guard',2+(hasSet(s,'formation')?1:0)+(hasModifier(s,'v','brittleguard')?2:0)+(hasModifier(s,'v','watchful')?1:0)+(hasModifier(s,'v','highguard')&&tile(s,v.pos).h>tile(s,source.pos).h?2:0));s.guard=null;event(s,'guard','Bulwark Stance blocks 2 damage',{id:v.id});}
 if(direct&&v.role==='warden'&&v.face===facing(s,v.pos,source.pos)&&alive(s).some(w=>w.id!==v.id&&w.team===v.team&&distance(s,w.pos,v.pos)===1))reduce('Warden formation',2);
 if(direct&&v.kind==='bulwark'&&v.face===facing(s,v.pos,source.pos))reduce('Frontal armor',2);
 if(direct&&source.team!==v.team){if(hasModifier(s,v.id,'guardedadvance')&&tile(s,v.pos).h>tile(s,source.pos).h)reduce('Guarded Advance',1);if((hasModifier(s,v.id,'shieldwall')||hasModifier(s,v.id,'sentineljob'))&&alive(s).some(w=>w.id!==v.id&&w.team===v.team&&distance(s,w.pos,v.pos)===1))reduce('Shield Wall',1+(hasModifier(s,v.id,'sentinelfortress')?1:0));if(hasModifier(s,v.id,'stoneguard')&&tile(s,v.pos).h>0)reduce('Stone Guard',1);}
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
 const high=tile(s,u.pos).h>tile(s,v.pos).h,dist=distance(s,u.pos,v.pos),rear=v.face===(facing(s,v.pos,u.pos)+3)%6,same=tile(s,u.pos).h===tile(s,v.pos).h,id=u.id;
 if(action==='strike'&&hasModifier(s,id,'faultstrike')&&s.combo?.[v.id]?.lowered)add('Fault Strike',2+(hasSet(s,'coordination')?1:0));
 else if(action==='strike'&&id==='v'&&u.team==='player'&&s.combo?.[v.id]?.lowered)add('Unsteady footing',1);
 if(action==='shoot'&&hasModifier(s,id,'followthrough')&&s.combo?.[v.id]?.pushed)add('Follow Through',2+(hasSet(s,'coordination')?1:0));
 else if(action==='shoot'&&id==='r'&&u.team==='player'&&s.combo?.[v.id]?.pushed)add('Exposed by displacement',1);
 if(action==='shoot'&&hasModifier(s,id,'coverfire')&&unit(s,'v')?.hp>0&&distance(s,unit(s,'v').pos,v.pos)===1)add('Cover Fire',2);
 if(action==='shove'&&u.role==='gravelord'&&high)add('Gravel Lord',1);if(action==='strike'&&u.role==='miresovereign'&&tile(s,v.pos).surface==='mud')add('Mire strike',1);if(action==='shove'&&u.role==='drownedcolossus'&&tile(s,v.pos).surface==='mud')add('Drowned impact',1);
 if(action==='strike'&&u.role==='ashmarshal'&&alive(s).some(w=>w.id!==u.id&&w.team===u.team&&distance(s,w.pos,u.pos)===1))add('Ash Marshal formation',2);
 if(action==='shoot'&&u.role==='ashqueen'&&tile(s,v.pos).surface==='mud')add('Ash Queen',2);
 if(action==='strike'&&hasModifier(s,id,'guardian')&&alive(s).some(w=>w.id!==id&&w.team===u.team&&distance(s,w.pos,v.pos)===1))add('Guardian support',1);
 if(action==='strike'&&hasModifier(s,id,'openingstrike')&&s.combo?.[v.id]?.shot)add('Opening Strike',1);
 if(action==='shove'&&hasModifier(s,id,'mudhammer')&&unit(s,'r')?.hp>0&&tile(s,v.pos).surface==='mud')add('Mud Hammer',1);
 if(action==='shoot'&&hasModifier(s,id,'earthshot')&&s.combo?.[v.id]?.lowered)add('Earth Shot',1);
 if(action==='shoot'&&hasModifier(s,id,'highlink')&&unit(s,'g')?.hp>0&&tile(s,unit(s,'g').pos).h>tile(s,v.pos).h)add('High Link',1);
 if(action==='volley'&&hasModifier(s,id,'mudvolley')&&unit(s,'g')?.hp>0&&tile(s,v.pos).surface==='mud')add('Mud Volley',1);
 if(action==='strike'&&rear&&hasModifier(s,id,'flank'))add('Flanking Strike',2);
 if(action==='riposte'&&v.hp>u.hp)add('Riposte',2+(hasModifier(s,id,'duelistmaster')?2:0));
 if(action==='shove'&&hasModifier(s,id,'counterweight')&&tile(s,u.pos).h<tile(s,v.pos).h)add('Counterweight',1);
 if(action==='strike'&&hasModifier(s,id,'executioner')&&v.hp<=3)add('Executioner',2);
 if(action==='shoot'){
  if(hasModifier(s,id,'crossfire')&&alive(s).some(w=>w.id!==u.id&&w.team===u.team&&distance(s,w.pos,v.pos)===1))add('Crossfire',1);
  if(hasModifier(s,id,'lowshot')&&tile(s,u.pos).h<tile(s,v.pos).h)add('Low Shot',1);
  if(hasModifier(s,id,'pointblank')&&dist===1)add('Point Blank',2);
  if(high&&(hasModifier(s,id,'highground')||hasModifier(s,id,'deadeye')))add('High ground',2);
  else if(u.role!=='oracle'&&tile(s,u.pos).h-tile(s,v.pos).h>=2)add('Elevation advantage',1);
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
 if(o.kind==='demolish'&&o.zone.every(p=>tile(s,p).h<=o.height)){finish(s,'victory','Foundations dismantled');return;}
 if(o.kind==='construct'&&o.zone.every(p=>tile(s,p).h>=o.height)){finish(s,'victory','Earthworks completed');return;}
 if(o.kind==='rescue'&&!unit(s,o.escort)?.hp){finish(s,'defeat','Protected hero defeated');return;}
 if(o.kind==='rescue'&&o.zone.includes(unit(s,o.escort).pos)&&!alive(s).some(u=>u.team==='enemy')){finish(s,'victory','Protected hero extracted and enemies defeated');return;}
 if(o.kind==='assassinate'&&!unit(s,o.target)?.hp){finish(s,'victory','Priority target defeated');return;}
 if(o.kind==='rallypoint'&&alive(s).filter(u=>u.team==='player').every(u=>o.zone.includes(u.pos))){finish(s,'victory','Surviving squad reached extraction');return;}
 if(o.kind==='defend'&&o.zone.some(p=>occupant(s,p)?.team==='enemy')){finish(s,'defeat','Gate breached');return;}
 if(o.kind==='escort'){
  const courier=unit(s,o.escort);
  if(!courier.hp){finish(s,'defeat','Courier defeated');return;}
  if(o.zone.includes(courier.pos)){finish(s,'victory','Courier reached the exit');return;}
 }
 if(!roundEnded)return;
 if(o.kind==='patrol'){const reached=o.zone.filter(p=>occupant(s,p)?.team==='player');o.visited=[...new Set([...(o.visited??[]),...reached])].sort((a,b)=>a-b);if(o.visited.length===o.zone.length){finish(s,'victory','Patrol route secured');return;}}
 if(o.kind==='dominion'){
  const controlled=o.zone.every(p=>occupant(s,p)?.team==='player');o.held=controlled?o.held+1:0;if(o.held>=2){finish(s,'victory','All sites secured');return;}
 }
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
// One shared pattern resolver for target legality and execution.
export function terrainPattern(s,u,target,action){
 const board=field(s).board,t=tile(s,target);
 const mutable=p=>s.tiles[p]&&!s.tiles[p].wall&&!s.tiles[p].immutable;
 if(!mutable(target))return [];
 if(action==='equilibrium')return board.neighbors(target).filter(p=>mutable(p)&&tile(s,p).h!==t.h).map(p=>({pos:p,delta:Math.sign(t.h-tile(s,p).h)}));
 if(action==='ridgeweave'){
  const d=target===u.pos?u.face:facing(s,u.pos,target),p=board.index(hexNeighbor(s.coordinates[target],d));
  if(mutable(p)&&validHeight(t.h+1)&&validHeight(tile(s,p).h-1))return [{pos:target,delta:1},{pos:p,delta:-1}];
 }
 return [];
}
function faultTile(s,u,target,delta){
 const board=field(s).board,d=target===u.pos?u.face:facing(s,u.pos,target);
 const p=board.index(hexNeighbor(s.coordinates[target],d)),t=s.tiles[p];
 return t&&!t.wall&&!t.immutable&&validHeight(t.h+delta)?p:null;
}
function ricochetTarget(s,u,target){
 const [q,r]=s.coordinates[u.pos],[t,z]=s.coordinates[target],dq=t-q,dr=z-r;
 const gcd=(a,b)=>b?gcd(b,a%b):a,div=gcd(Math.abs(dq),Math.abs(dr));
 if(!div)return null;
 const step=[dq/div,dr/div],length=hexDistance([0,0],step),board=field(s).board;
 for(let i=1;i*length<=2;i++){
  const p=board.index([t+step[0]*i,z+step[1]*i]);
  if(p<0||tile(s,p).wall||!clearLine(s,target,p))break;
  const v=occupant(s,p);if(v)return v.team!==u.team?v:null;
 }
 return null;
}
// Nearest enemies move first; reserve destinations as they are selected.
export function gravityPlan(s,u,target){
 const board=field(s).board,occupied=new Set(alive(s).map(w=>w.pos)),moves=[];
 const foes=alive(s).filter(w=>w.team!==u.team&&distance(s,w.pos,target)>0&&distance(s,w.pos,target)<=2).sort((a,b)=>distance(s,a.pos,target)-distance(s,b.pos,target)||a.id.localeCompare(b.id));
 for(const w of foes){
  const p=board.neighbors(w.pos).filter(p=>!occupied.has(p)&&!tile(s,p).wall&&distance(s,p,target)<distance(s,w.pos,target)).sort((a,b)=>distance(s,a,target)-distance(s,b,target)||a-b)[0];
  if(p===undefined)continue;
  occupied.delete(w.pos);occupied.add(p);moves.push({id:w.id,from:w.pos,to:p});
 }
 return moves;
}
function pullTile(s,u,v){return field(s).board.neighbors(v.pos).filter(p=>distance(s,u.pos,p)===1&&!occupant(s,p)&&!tile(s,p).wall&&Math.abs(tile(s,p).h-tile(s,v.pos).h)<=1).sort((a,b)=>a-b)[0]??null;}
export function act(s,id,action,target){
 const error=reason(s,id,action,target);if(error)return {ok:false,error};
 const u=unit(s,id),a=actionSpec(s,id,action),v=occupant(s,target);
 if(['move','reposition','climb'].includes(action)){s.undo=u.team==='player'?copy({...s,undo:null}):null;}
 else s.undo=null;
 u.ap-=a.cost;s.stats.actions++;event(s,'action',unitName(u)+' uses '+a.name,{id,action,target});
 if(action==='secondwind'){for(const w of alive(s).filter(w=>w.team===u.team&&w.id!==id)){const amount=Math.min(2,apLimit(w)-w.ap);if(amount){w.ap+=amount;event(s,'refund',unitName(w)+' gains '+amount+' AP',{id:w.id,target:w.pos,amount});}}}
 else if(action==='rebirth'){const w=s.units.find(w=>w.team===u.team&&w.hp===0);w.pos=target;w.hp=Math.ceil(CLASSES[w.kind].hp/2);w.ap=0;w.reserve=0;for(const key of ['combo','braced','slowed','healed'])if(s[key])delete s[key][w.id];event(s,'heal',unitName(w)+' returns with '+w.hp+' HP',{id:w.id,target,amount:w.hp});}
 else if(action==='gravitywell'){for(const m of gravityPlan(s,u,target)){const w=unit(s,m.id);w.pos=m.to;event(s,'push',unitName(w)+' drawn toward Gravity Well',{id:w.id,target:w.pos});}}
 else if(action==='hook'){v.pos=pullTile(s,u,v);if(id==='v'&&u.team==='player'){s.combo??={};(s.combo[v.id]??={}).pushed=true;}event(s,'push',unitName(v)+' pulled',{id:v.id,target:v.pos});}
 else if(action==='exchange'||action==='transpose'){const p=u.pos;u.pos=v.pos;v.pos=p;event(s,'move','Positions exchanged',{id:u.id,target:u.pos});}
 else if(action==='brace'){s.braced??={};s.braced[id]=true;event(s,'guard',unitName(u)+' braced',{id});}
 else if(action==='challenge'||action==='tether'){s.slowed??={};s.slowed[v.id]=true;if(action==='tether')damage(s,v,1,u,{direct:true});event(s,'status',unitName(v)+' loses 1 AP next turn',{id:v.id});}
 else if(action==='flare'){v.face=facing(s,v.pos,u.pos);event(s,'status',unitName(v)+' faces Ranger',{id:v.id});}
 else if(action==='intercede'||action==='fieldaid'){const amount=Math.min(action==='intercede'?Math.min(3,u.hp-1):2,CLASSES[v.kind].hp-v.hp);if(action==='intercede')u.hp-=amount;v.hp+=amount;event(s,'heal',unitName(v)+' recovers '+amount+' HP',{id:v.id,target,amount});}
 else if(action==='clearmud'||action==='barrier'||action==='anchor'||action==='level'){const t=tile(s,target);if(action==='clearmud')t.surface='grass';if(action==='barrier'){t.wall=true;t.immutable=true;}if(action==='anchor')t.immutable=true;if(action==='level')t.h=0;s.stats.terrain++;event(s,'terrain',a.name,{target});}
 else if(action==='pulse'){for(const w of alive(s).filter(w=>w.team!==u.team&&distance(s,w.pos,target)<=1))damage(s,w,2,u);}
 else if(action==='siphon'){const amount=damage(s,v,2,u,{direct:true});const heal=Math.min(amount,CLASSES[u.kind].hp-u.hp);u.hp+=heal;event(s,'heal',unitName(u)+' recovers '+heal+' HP',{id:u.id,target:u.pos,amount:heal});}
 else if(a.target==='tile'){const route=['leap','dash'].includes(action)?{path:[target],damage:0}:routes(s,u,action).get(target);u.face=facing(s,route.path.at(-2)??u.pos,target);u.pos=target;s.stats.moves++;if(route.damage){s.stats.fallDamage+=damage(s,u,route.damage,u);event(s,'fall','Damaging descent',{id:u.id,target});}}
 else if(action==='breach'){const t=tile(s,target);t.wall=false;t.immutable=false;t.surface='mud';s.stats.terrain++;event(s,'terrain','Wall breached into rubble',{target});}
 else if(action==='barricade'||action==='causeway'){const t=tile(s,target);if(action==='barricade'){t.wall=true;t.immutable=true;}else t.surface='grass';s.stats.terrain++;event(s,'terrain',a.name,{target});}
 else if(action==='equilibrium'||action==='ridgeweave'){for(const {pos,delta} of terrainPattern(s,u,target,action)){tile(s,pos).h+=delta;s.stats.terrain++;event(s,'terrain',a.name+' changes elevation to '+tile(s,pos).h,{target:pos});}}
 else if(action==='washout'||action==='sapperbolt'){const t=tile(s,target);if(action==='washout')t.surface='water';else{t.wall=false;t.immutable=false;t.surface='mud';}s.stats.terrain++;event(s,'terrain',a.name,{target});}
 else if(action==='trenchshot'){tile(s,target).surface='mud';s.stats.terrain++;event(s,'terrain','Trench Shot creates mud',{target});}
 else if(['worldhammer','starfall','genesis'].includes(action)){const sites=[target,...field(s).board.neighbors(target)];for(const p of sites){const t=tile(s,p),w=occupant(s,p),before=JSON.stringify(t),marked=(s.objective?.zone??[]).includes(p);if(action==='worldhammer'&&!marked){if(t.wall){t.wall=false;t.immutable=false;t.surface='mud';}if(!t.immutable)t.h=MIN_HEIGHT;}if(action==='starfall'&&!t.immutable&&!t.wall&&t.surface==='grass')t.surface='mud';if(action==='genesis'&&!t.immutable&&!t.wall)t.h=MAX_HEIGHT;if(JSON.stringify(t)!==before){s.stats.terrain++;event(s,'terrain',a.name+' reshapes terrain',{target:p});}if(w&&w.team!==u.team&&action!=='genesis')damage(s,w,5,u);if(w&&w.team===u.team&&action==='genesis'){const amount=Math.min(4,CLASSES[w.kind].hp-w.hp);if(amount){w.hp+=amount;event(s,'heal',unitName(w)+' recovers '+amount+' HP',{id:w.id,target:p,amount});}}}}
 else if(action==='bog'){tile(s,target).surface='mud';event(s,'terrain','Grass becomes mud',{target});s.stats.terrain++;}
 else if(a.target==='terrain'){
  const secondary=(hasModifier(s,id,'fault')||hasModifier(s,id,'tectonic')||hasModifier(s,id,'runesmith')||action==='lower'&&hasModifier(s,id,'landslide'))?faultTile(s,u,target,a.delta):null;
  tile(s,target).h+=a.delta;s.stats.terrain++;event(s,'terrain','Elevation is now '+tile(s,target).h,{target});
  if(['lower','excavate'].includes(action)&&v&&v.team!==u.team){const n=(hasModifier(s,id,'tremor')||hasModifier(s,id,'elementalist')?2:0)+(hasModifier(s,id,'upheaval')?2:0)+(hasModifier(s,id,'subsidence')?1:0)+(hasModifier(s,id,'fracture')?2:0)+(hasModifier(s,id,'geomancermaster')?2:0)+(u.kind==='shaper'?2:0)+(u.role==='fallenarchitect'?1:0)+(action==='excavate'&&hasModifier(s,id,'riftcollapse')?3:0)+(hasModifier(s,id,'unstableearth')?3:0)+(hasModifier(s,id,'markedearth')&&s.combo?.[v.id]?.shot?2+(hasSet(s,'coordination')?1:0):0)+(hasModifier(s,id,'shatteredearth')&&s.combo?.[v.id]?.pushed?1:0)+(hasModifier(s,id,'fragileearth')?2:0);if(n)damage(s,v,n,u);if(id==='g'&&u.team==='player'){s.combo??={};(s.combo[v.id]??={}).lowered=true;}}
  if(action==='raise'&&v&&v.team===u.team&&(hasModifier(s,id,'uplift')||hasModifier(s,id,'restoration')||hasModifier(s,id,'lifebinder')||hasModifier(s,id,'shareduplift')||hasModifier(s,id,'rangeruplift')||hasModifier(s,id,'vanguarduplift'))&&v.hp<CLASSES[v.kind].hp){const amount=Math.min(CLASSES[v.kind].hp-v.hp,(hasModifier(s,id,'uplift')?1:0)+(hasModifier(s,id,'restoration')?2:0)+(hasModifier(s,id,'lifebinder')?1:0)+(hasModifier(s,id,'shareduplift')&&alive(s).some(w=>w.id!==v.id&&w.team===v.team&&distance(s,w.pos,v.pos)===1)?2:0)+(v.id==='r'&&hasModifier(s,id,'rangeruplift')?2:0)+(v.id==='v'&&hasModifier(s,id,'vanguarduplift')?2:0));v.hp+=amount;s.healed??={};s.healed[v.id]=(s.healed[v.id]??0)+amount;event(s,'heal',unitName(v)+' recovers '+amount+' HP',{id:v.id,target,amount});}
  if(action==='terraform'){for(const p of field(s).board.neighbors(target)){const t=tile(s,p);if(!t.wall&&!t.immutable&&t.h<MAX_HEIGHT){t.h++;s.stats.terrain++;event(s,'fault','Terraform raises neighboring tile',{target:p});}}}
   if(secondary!==null&&action!=='terraform'){tile(s,secondary).h+=a.delta;s.stats.terrain++;event(s,'fault','Fault Line changes neighboring elevation',{target:secondary});}
 }
 else if(action==='rally'){v.ap=Math.min(baseAP(v),v.ap+1);event(s,'refund',unitName(v)+' gains 1 AP',{id:v.id,target});}
 else if(action==='rune'){const amount=Math.min((hasModifier(s,id,'greatermend')?5:3)+(hasModifier(s,id,'slowmend')?2:0)+(hasModifier(s,id,'lifebinder')&&hasSet(s,'terrain')?1:0),CLASSES[v.kind].hp-v.hp);v.hp+=amount;s.healed??={};s.healed[v.id]=(s.healed[v.id]??0)+amount;event(s,'heal',unitName(v)+' recovers '+amount+' HP',{id:v.id,target,amount});}
 else if(action==='guard'){s.guard=v.id;event(s,'guard',unitName(v)+' guarded until next player phase',{id:v.id,target});}
 else{
  const secondary=action==='shoot'&&hasModifier(s,id,'ricochet')?ricochetTarget(s,u,target):null;
  u.face=facing(s,u.pos,target);const components=attackComponents(s,u,v,action,a);damage(s,v,components.reduce((n,x)=>n+x.amount,0),u,{direct:!['shove','bulwark'].includes(action),components});
  if(action==='strike'&&!v.hp&&(hasModifier(s,id,'pursuit')||hasModifier(s,id,'frenzy'))){u.ap=Math.min(apLimit(u),u.ap+a.cost);event(s,'refund','Pursuit refunds 1 AP',{id});}
  if(action==='shoot'&&id==='r'&&u.team==='player'){s.combo??={};(s.combo[v.id]??={}).shot=true;}
  if(action==='pinning'&&!tile(s,target).immutable&&!tile(s,target).wall&&tile(s,target).surface==='grass'){tile(s,target).surface='mud';s.stats.terrain++;event(s,'terrain','Pinning Shot creates mud',{target});}
  if(action==='scatter')for(const other of alive(s).filter(w=>w.id!==v.id&&w.team!==u.team&&distance(s,w.pos,v.pos)===1))damage(s,other,a.damage,u);
  if(action==='sweep')for(const other of alive(s).filter(w=>w.id!==v.id&&w.team!==u.team&&distance(s,w.pos,u.pos)===1&&Math.abs(tile(s,w.pos).h-tile(s,u.pos).h)<=1))damage(s,other,a.damage,u,{direct:true});
  if(action==='volley')for(const other of alive(s).filter(w=>w.id!==v.id&&w.team!==u.team&&distance(s,w.pos,v.pos)===1&&tile(s,w.pos).h===tile(s,v.pos).h))damage(s,other,a.damage,u);
  if(action==='cleave')for(const other of alive(s).filter(w=>w.id!==v.id&&w.team!==u.team&&distance(s,w.pos,u.pos)===1&&Math.abs(tile(s,w.pos).h-tile(s,u.pos).h)<=1)){event(s,'aftershock','Cleave hits '+unitName(other),{id:other.id,target:other.pos});damage(s,other,a.damage,u,{direct:true});}
  if(secondary){event(s,'ricochet','Ricochet hits '+CLASSES[secondary.kind].name,{id:secondary.id,target:secondary.pos});damage(s,secondary,2,{pos:target,team:u.team},{direct:true});}
  if(action==='shove'){s.stats.shoves++;if(v.hp>0){
   const landing=shoveLanding(field(s),s.units,u,v);
   if(landing.kind==='edge'){damage(s,v,3+(hasModifier(s,id,'edgeforce')?1:0),u);event(s,'edge','Edge impact',{id:v.id});}
   else if(landing.kind==='collision'){damage(s,v,2+(hasModifier(s,id,'collisionforce')?1:0),u);if(landing.blocker)damage(s,unit(s,landing.blocker),1,u);event(s,'collision','Blocked displacement');}
   else if(landing.kind==='push'){v.pos=landing.dest;if(id==='v'&&u.team==='player'&&v.team==='enemy'){s.combo??={};(s.combo[v.id]??={}).pushed=true;}event(s,'push',unitName(v)+' displaced',{id:v.id,target:v.pos});if(landing.damage>0){s.stats.fallDamage+=damage(s,v,landing.damage+(hasModifier(s,id,'ledgeforce')?1:0),u);event(s,'fall','Fall from '+landing.drop+' levels',{id:v.id,target:v.pos});if(hasModifier(s,id,'aftershock')||hasModifier(s,id,'hammer'))for(const other of alive(s).filter(w=>w.id!==v.id&&w.team!==u.team&&distance(s,w.pos,v.pos)===1&&tile(s,w.pos).h===tile(s,v.pos).h)){event(s,'aftershock','Aftershock hits '+unitName(other),{id:other.id,target:other.pos});damage(s,other,2,u);}}}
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
  const path=['leap','dash'].includes(action)?[target]:reachable(s,unit(s,id),action).get(target);
  summary=path.length+' step'+(path.length===1?'':'s')+' · Elevation '+tile(s,target).h+(damage?' · '+damage+' fall damage':'')+(next.outcome?' · '+next.resultReason:'');
 }
 const terrainChanges=next.tiles.flatMap((t,i)=>t.h!==s.tiles[i].h||t.surface!==s.tiles[i].surface||t.wall!==s.tiles[i].wall||t.immutable!==s.tiles[i].immutable?[{pos:i,from:s.tiles[i].h,to:t.h,fromSurface:s.tiles[i].surface,toSurface:t.surface,wall:t.wall,immutable:t.immutable}]:[]);
 const laneChanges=[];
 if(terrainChanges.length){
  const lanes=state=>new Map(alive(state).flatMap(u=>{
   const abilities=unitActions(state,u.id).filter(a=>['shoot','snipe','pebble'].includes(a));
   return abilities.flatMap(a=>alive(state).filter(v=>v.team!==u.team&&distance(s,u.pos,v.pos)<=actionSpec(state,u.id,a).range&&clearLine(state,u.pos,v.pos)).map(v=>[u.id+':'+a+':'+v.id,{source:u.id,target:v.id,team:u.team,action:a,from:u.pos,to:v.pos}]));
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
 const moves=s.units.flatMap(u=>{const v=unit(next,u.id);return v.pos!==u.pos?[{id:u.id,from:u.pos,to:v.pos}]:[];});
 // Newly legal allied melee attacks are distinct from damage bonuses.
 // Only evaluate setup actions that change terrain or another unit's position.
 const access=[];
 if(!next.outcome&&next.phase==='player'&&(terrainChanges.length||moves.some(m=>m.id!==id))){
  for(const ally of alive(next).filter(w=>w.team==='player'&&w.id!==id)){
   for(const attack of unitActions(next,ally.id).filter(a=>['strike','shove','riposte','cleave','sweep','bulwark','lunge'].includes(a))){
    for(const foe of alive(next).filter(w=>w.team==='enemy')){
     const old=unit(s,foe.id);
     if(old?.hp&&reason(s,ally.id,attack,old.pos)&&!reason(next,ally.id,attack,foe.pos))
      access.push({hero:ally.id,action:attack,target:foe.id,targetName:unitName(foe)});
    }
   }
  }
 }
 const cooperation=[];
 if(!next.outcome&&next.phase==='player'){
  for(const v of alive(next).filter(v=>v.team==='enemy')){
   const before=s.combo?.[v.id]??{},after=next.combo?.[v.id]??{};
   const opportunities=[];
   if(after.lowered&&!before.lowered){opportunities.push(['v','strike',hasModifier(next,'v','faultstrike')?2+(hasSet(next,'coordination')?1:0):1]);if(hasModifier(next,'r','earthshot'))opportunities.push(['r','shoot',1]);}
   if(after.pushed&&!before.pushed){opportunities.push(['r','shoot',hasModifier(next,'r','followthrough')?2+(hasSet(next,'coordination')?1:0):1]);if(hasModifier(next,'g','shatteredearth'))opportunities.push(['g','lower',1]);}
   if(after.shot&&!before.shot){if(hasModifier(next,'g','markedearth'))opportunities.push(['g','lower',2+(hasSet(next,'coordination')?1:0)]);if(hasModifier(next,'v','openingstrike'))opportunities.push(['v','strike',1]);}
   for(const [hero,action,bonus] of opportunities){
    const ally=unit(next,hero);
    if(!ally?.hp)continue;
    cooperation.push({hero,action,target:v.id,targetName:unitName(v),bonus,ready:!reason(next,hero,action,v.pos)});
   }
  }
 }
 return {ok:true,summary,damage,targetDamage,impacts,terrainChanges,laneChanges,moves,cooperation,access,damageDetails:impacts.filter(e=>e.type==='damage').map(e=>({id:e.id,name:unitName(unit(s,e.id)),amount:e.amount,breakdown:e.breakdown??[]}))};
}
export function undoMove(s){if(!s.undo||s.phase!=='player'||s.outcome)return false;const snap=s.undo;for(const k of Object.keys(s))delete s[k];Object.assign(s,copy(snap));return true;}
export function orient(s,id,face){const u=unit(s,id);if(s.outcome||!u||u.team!==s.phase||u.hp<=0||!Number.isInteger(face)||face<0||face>=6)return false;s.undo=null;u.face=face;return true;}
export function beginEnemy(s){if(s.phase!=='player'||s.outcome)return false;s.undo=null;for(const u of alive(s))if(u.team==='player')u.reserve=Math.min(reserveCapacity(u),u.ap);s.combo={};for(const u of alive(s))if(u.role==='oathkeeper'&&s.braced)delete s.braced[u.id];s.phase='enemy';for(const u of alive(s))if(u.team==='enemy'){u.ap=Math.max(1,baseAP(u)+(u.reserve??0)-(s.slowed?.[u.id]?1:0));u.reserve=0;}s.slowed={};event(s,'phase','Enemy phase');return true;}
// Deterministic role policies. All decisions use legal commands and committed geometry.
function tacticalEnemyTarget(s,u,foes,attack){const candidates=foes.filter(v=>!reason(s,u.id,attack,v.pos));if(!['hunter','oracle','titan','breaker'].includes(u.role))return candidates.sort((a,b)=>a.hp-b.hp||a.id.localeCompare(b.id))[0];const value=v=>{const a=actionSpec(s,u.id,attack),n=attackComponents(s,u,v,attack,a).reduce((sum,x)=>sum+x.amount,0);return (n>=v.hp?20:0)+Math.min(n,v.hp)*2+(u.role==='hunter'&&tile(s,v.pos).h<tile(s,u.pos).h?1:0)-v.hp*.15;};return candidates.sort((a,b)=>value(b)-value(a)||a.id.localeCompare(b.id))[0];}
function tacticalPush(s,u,foes){const board=field(s);return foes.filter(v=>!reason(s,u.id,'shove',v.pos)).map(v=>{const l=shoveLanding(board,s.units,u,v),base=attackComponents(s,u,v,'shove',actionSpec(s,u.id,'shove')).reduce((n,c)=>n+c.amount,0),extra=l.kind==='edge'?3:l.kind==='collision'?2:l.damage??0,blocker=l.blocker?unit(s,l.blocker):null;const opens=l.kind==='push'&&base+extra<v.hp&&['titan','breaker','drownedcolossus'].includes(u.role)&&alive(s).some(w=>w.team===u.team&&w.kind==='marksman'&&w.ap>=actionSpec(s,w.id,'shoot').cost&&distance(s,w.pos,l.dest)<=actionSpec(s,w.id,'shoot').range&&clearLine(s,w.pos,l.dest)&&(distance(s,w.pos,v.pos)>actionSpec(s,w.id,'shoot').range||!clearLine(s,w.pos,v.pos)));return {v,l,opens,score:Math.min(v.hp,base+extra)*2+(base+extra>=v.hp?12:0)+(blocker?.team==='player'?1:blocker?.team==='enemy'?-5:0)+(opens?4:0)};}).filter(x=>x.opens||x.l.kind==='edge'||x.l.kind==='collision'||x.l.damage>0||u.role==='drownedcolossus'&&tile(s,x.v.pos).surface==='mud'&&x.l.kind==='push'||['worldbreaker','lasttitan','gravelord','obsidian'].includes(u.role)&&x.l.kind==='push').sort((a,b)=>b.score-a.score||a.v.hp-b.v.hp||a.v.id.localeCompare(b.v.id))[0];}
// Earthbinders can prepare a shot for a living ranged ally that has AP remaining.
function formationLower(s,u,foes){
 const shooters=alive(s).filter(w=>w.team===u.team&&w.kind==='marksman'&&w.ap>=actionSpec(s,w.id,'shoot').cost);
 if(!shooters.length)return null;
 const options=foes.filter(v=>v.hp>2&&!reason(s,u.id,'lower',v.pos)).map(v=>{
  const next=checkpoint(s);act(next,u.id,'lower',v.pos);
  const target=unit(next,v.id);
  if(!target.hp||next.outcome)return {v,value:0};
  let value=0;
  for(const w of shooters){if(reason(next,w.id,'shoot',target.pos))continue;
   const a=actionSpec(s,w.id,'shoot'),old=reason(s,w.id,'shoot',v.pos)?0:attackComponents(s,w,v,'shoot',a).reduce((n,x)=>n+x.amount,0),now=attackComponents(next,unit(next,w.id),target,'shoot',a).reduce((n,x)=>n+x.amount,0);
   value+=Math.max(0,now-old);
  }
  return {v,value};
 }).filter(x=>x.value>0).sort((a,b)=>b.value-a.value||a.v.hp-b.v.hp||a.v.id.localeCompare(b.v.id));
 return options[0]?.v??null;
}
// Objective pressure uses legal safe routes. Do not override support or ranged archetypes.
function objectiveMove(s,u){
 const o=s.objective;if(!o||!['defend','capture','dominion'].includes(o.kind)||!['bulwark','pikeman'].includes(u.kind)||u.role==='sentinel')return null;
 const sites=o.zone.filter(p=>occupant(s,p)?.team!=='enemy');if(!sites.length)return null;
 const options=[...routes(s,u,'move')].filter(([,r])=>r.damage===0);
 const direct=options.filter(([p])=>sites.includes(p)).sort(([a],[b])=>a-b)[0];
 if(direct)return {target:direct[0],urgent:true};
 const dist=p=>Math.min(...sites.map(z=>distance(s,p,z)));
 const best=options.filter(([p])=>dist(p)<dist(u.pos)).sort(([a],[b])=>dist(a)-dist(b)||tile(s,b).h-tile(s,a).h||a-b)[0];
 return best?{target:best[0],urgent:false}:null;
}
// Bounded shortest safe route to an actual legal attack position. The
// search uses normal movement range, climb and occupancy rules, never
// grants movement or AP to the committed state, and cannot revisit cells.
function engagementStep(s,u,attack,moveAction){
 const boss=['gravelord','lasttitan','worldbreaker','riftwarden','obsidian','glassoracle'].includes(u.role);
 // Other mobile roles use the extended search only when a steep climb is
 // locally available. Stationary roles keep their recovery-only policy.
 const normal=routes(s,u,moveAction);
 const ranged=['marksman','saboteur'].includes(u.kind)&&u.role!=='sentinel';
 const radius=Math.max(...s.coordinates.map(p=>hexDistance([0,0],p)));
 const sparse=s.coordinates.length<1+3*radius*(radius+1);
 const sparseMobile=sparse&&u.role!=='sentinel';
 if(!boss&&!ranged&&!sparseMobile&&(u.role==='sentinel'||!targets(s,u.id,'climb').some(p=>!normal.has(p)||normal.get(p).damage)))return null;
 const probe=checkpoint(s),actor=unit(probe,u.id),foes=alive(probe).filter(v=>v.team==='player');
 const attackCost=actionSpec(probe,u.id,attack).cost;
 actor.ap=Math.max(actor.ap,attackCost);
 const queue=[{pos:u.pos,first:null,cost:0}],best=new Map([[u.pos,0]]);
 while(queue.length){
  queue.sort((a,b)=>a.cost-b.cost||Number(a.first?.action==='climb')-Number(b.first?.action==='climb')||(ranged?tile(s,b.pos).h-tile(s,a.pos).h:0)||a.pos-b.pos);
  const {pos,first,cost}=queue.shift();if(cost!==best.get(pos))continue;actor.pos=pos;
  if(first&&foes.some(v=>!reason(probe,u.id,attack,v.pos)))return first;
  for(const action of [moveAction,'climb']){
   const price=actionSpec(probe,u.id,action).cost;
   if(price>(first?baseAP(u):u.ap))continue;
   if(!unitActions(probe,u.id).includes(action))continue;
   for(const [p,r] of routes(probe,actor,action)){
    if(r.damage||cost+price>=(best.get(p)??Infinity))continue;
    best.set(p,cost+price);queue.push({pos:p,first:first??{action,target:p},cost:cost+price});
   }
  }
 }
 return null;
}
export function enemyAction(s){
 if(s.phase!=='enemy'||s.outcome)return null;
 const ready=alive(s).filter(u=>u.team==='enemy'&&u.ap>0),foesNow=alive(s).filter(u=>u.team==='player');
 const support=ready.find(u=>u.kind==='shaper'&&formationLower(s,u,foesNow));
 const u=support??ready[0];
 if(!u){checkOutcome(s,true);if(!s.outcome){s.phase='player';s.round++;s.guard=null;s.braced=Object.fromEntries(Object.entries(s.braced??{}).filter(([id])=>unit(s,id)?.role==='oathkeeper'&&unit(s,id)?.hp>0));for(const p of alive(s))if(p.team==='player'){p.ap=baseAP(p)+(p.reserve??0);p.reserve=0;}event(s,'phase','Player phase');}return null;}
 const foes=alive(s).filter(v=>v.team==='player');
 // Boss decisions use existing legal actions, shared forecasts and normal AP costs.
 if(u.role==='miresovereign'){
  const near=foes.filter(v=>distance(s,u.pos,v.pos)<=2);
  if(near.length&&u.ap>=2&&!reason(s,u.id,'bog',u.pos)){act(s,u.id,'bog',u.pos);return {id:u.id,action:'bog'};}
  const target=near.filter(v=>!reason(s,u.id,'bog',v.pos)).sort((a,b)=>distance(s,u.pos,a.pos)-distance(s,u.pos,b.pos)||a.hp-b.hp)[0];
  if(target&&u.ap>=2){act(s,u.id,'bog',target.pos);return {id:u.id,action:'bog'};}
 }
 if(u.role==='fallenarchitect'){
  const target=foes.filter(v=>!reason(s,u.id,'lower',v.pos)&&tile(s,v.pos).h>=tile(s,u.pos).h).sort((a,b)=>a.hp-b.hp||tile(s,b.pos).h-tile(s,a.pos).h||distance(s,u.pos,a.pos)-distance(s,u.pos,b.pos)||a.id.localeCompare(b.id))[0];
  if(target){act(s,u.id,'lower',target.pos);return {id:u.id,action:'lower'};}
  if(u.ap>=2&&tile(s,u.pos).h<2&&foes.some(v=>distance(s,u.pos,v.pos)<=2)&&!reason(s,u.id,'raise',u.pos)){act(s,u.id,'raise',u.pos);return {id:u.id,action:'raise'};}
  // Preserve the preferred elevation-control and armor decisions. If neither
  // applies, use a legal damaging Lower rather than discarding the remaining AP.
  const fallback=foes.filter(v=>!reason(s,u.id,'lower',v.pos)).sort((a,b)=>a.hp-b.hp||distance(s,u.pos,a.pos)-distance(s,u.pos,b.pos)||a.id.localeCompare(b.id))[0];
  if(fallback){act(s,u.id,'lower',fallback.pos);return {id:u.id,action:'lower'};}
 }
 if(u.role==='oathkeeper'&&u.ap>=2&&foes.filter(v=>distance(s,u.pos,v.pos)<=2).length>=2&&!reason(s,u.id,'brace',u.pos)){act(s,u.id,'brace',u.pos);return {id:u.id,action:'brace'};}
 const pressure=objectiveMove(s,u);if(pressure?.urgent){act(s,u.id,'move',pressure.target);return {id:u.id,action:'move'};}
 if(u.kind==='medic'){const ally=alive(s).filter(v=>v.team===u.team&&v.id!==u.id&&!reason(s,u.id,'rune',v.pos)).sort((a,b)=>(CLASSES[b.kind].hp-b.hp)-(CLASSES[a.kind].hp-a.hp))[0];if(ally){act(s,u.id,'rune',ally.pos);return {id:u.id,action:'rune'};}const cost=actionSpec(s,u.id,'rune').cost;if(u.ap>cost){const wounded=alive(s).filter(v=>v.team===u.team&&v.id!==u.id&&CLASSES[v.kind].hp-v.hp>=2);const options=[...routes(s,u,'move')].filter(([,route])=>!route.damage).flatMap(([p])=>wounded.filter(v=>distance(s,p,v.pos)<=actionSpec(s,u.id,'rune').range&&Math.abs(tile(s,p).h-tile(s,v.pos).h)<=1).map(v=>({p,v,missing:CLASSES[v.kind].hp-v.hp,threat:Math.min(...foes.map(w=>distance(s,p,w.pos)))}))).sort((a,b)=>b.missing-a.missing||b.threat-a.threat||a.p-b.p);if(options.length){act(s,u.id,'move',options[0].p);return {id:u.id,action:'move'};}}}
 if(u.kind==='shaper'){const target=formationLower(s,u,foes)??foes.filter(v=>!reason(s,u.id,'lower',v.pos)).sort((a,b)=>a.hp-b.hp)[0];if(target){act(s,u.id,'lower',target.pos);return {id:u.id,action:'lower'};}}
 if(u.kind==='assassin'&&!foes.some(v=>!reason(s,u.id,'strike',v.pos))){const landing=targets(s,u.id,'leap').filter(p=>foes.some(v=>distance(s,p,v.pos)===1&&Math.abs(tile(s,p).h-tile(s,v.pos).h)<=1)).sort((a,b)=>tile(s,b).h-tile(s,a).h||a-b)[0];if(landing!==undefined){act(s,u.id,'leap',landing);return {id:u.id,action:'leap'};}}
 if(u.kind==='geomguard'&&tile(s,u.pos).h<1&&!reason(s,u.id,'raise',u.pos)&&foes.some(v=>distance(s,u.pos,v.pos)<=3)){act(s,u.id,'raise',u.pos);return {id:u.id,action:'raise'};}
 if(u.kind==='bombardier'){const groups=foes.filter(v=>!reason(s,u.id,'volley',v.pos)).map(v=>({v,n:foes.filter(w=>w.id!==v.id&&distance(s,w.pos,v.pos)===1&&tile(s,w.pos).h===tile(s,v.pos).h).length})).sort((a,b)=>b.n-a.n||a.v.hp-b.v.hp);if(groups.length){act(s,u.id,'volley',groups[0].v.pos);return {id:u.id,action:'volley'};}}
 const attack=u.kind==='marksman'?'shoot':['medic','bombardier'].includes(u.kind)?'pebble':u.kind==='pikeman'?'lunge':u.kind==='saboteur'?'pinning':'strike';
 const protectedHero=['escort','rescue'].includes(s.objective?.kind)?unit(s,s.objective.escort):null;
 const target=protectedHero?.hp&&['hunter','breaker','titan'].includes(u.role)&&!reason(s,u.id,attack,protectedHero.pos)?protectedHero:tacticalEnemyTarget(s,u,foes,attack);
 if(unitActions(s,u.id).includes('shove')){const push=tacticalPush(s,u,foes);if(push&&(!target||!['titan','breaker','drownedcolossus','worldbreaker','lasttitan','gravelord','obsidian'].includes(u.role)||push.score>=(()=>{const n=attackComponents(s,u,target,attack,actionSpec(s,u.id,attack)).reduce((sum,c)=>sum+c.amount,0);return Math.min(target.hp,n)*2+(n>=target.hp?12:0);})())){act(s,u.id,'shove',push.v.pos);return {id:u.id,action:'shove'};}}
 if(u.role==='skirmisher'&&foes.some(v=>distance(s,u.pos,v.pos)===1)){const retreat=[...routes(s,u)].filter(([p,r])=>r.damage===0&&foes.every(v=>distance(s,p,v.pos)>1)&&foes.some(v=>distance(s,p,v.pos)<=actionSpec(s,u.id,'shoot').range&&clearLine(s,p,v.pos))).sort(([a],[b])=>tile(s,b).h-tile(s,a).h||a-b)[0];if(retreat){act(s,u.id,'move',retreat[0]);return {id:u.id,action:'move'};}}
 if(target){act(s,u.id,attack,target.pos);return {id:u.id,action:attack};}
 if(pressure){act(s,u.id,'move',pressure.target);return {id:u.id,action:'move'};}
 if(['capture','dominion'].includes(s.objective?.kind)&&s.objective.zone.includes(u.pos)&&['bulwark','pikeman'].includes(u.kind)){u.reserve=Math.min(reserveCapacity(u),u.ap);u.ap=0;return {id:u.id,action:'wait'};}
 const nearest=p=>Math.min(...foes.map(v=>distance(s,p,v.pos)));
 const moveAction=['marksman','assassin','saboteur'].includes(u.kind)?'reposition':'move';const moves=[...routes(s,u,moveAction)].filter(([,r])=>r.damage===0).sort(([a],[b])=>nearest(a)-nearest(b)||tile(s,b).h-tile(s,a).h||a-b);
 if(['hunter','oracle'].includes(u.role)&&u.kind==='marksman'&&u.ap>actionSpec(s,u.id,'shoot').cost){const firing=moves.filter(([p])=>foes.some(v=>distance(s,p,v.pos)<=actionSpec(s,u.id,'shoot').range&&clearLine(s,p,v.pos))).sort(([a],[b])=>tile(s,b).h-tile(s,a).h||nearest(b)-nearest(a)||a-b)[0];if(firing){act(s,u.id,moveAction,firing[0]);return {id:u.id,action:moveAction};}}
 // Prefer reachable attack positions over geometric distance for selected bosses.
 const engagement=engagementStep(s,u,attack,moveAction);
 if(engagement!==null){const result=act(s,u.id,engagement.action,engagement.target);if(result.ok)return {id:u.id,action:engagement.action};}
 // A minor descent must lead to a legal shot within the current AP budget.
 if(['marksman','saboteur'].includes(u.kind)&&u.role!=='sentinel'&&u.ap>=actionSpec(s,u.id,moveAction).cost+actionSpec(s,u.id,attack).cost){
  const risky=[];
  for(const [p,r] of routes(s,u,moveAction)){
   if(!r.damage||r.damage>1||u.hp-r.damage<2)continue;
   const probe=checkpoint(s);if(!act(probe,u.id,moveAction,p).ok||probe.outcome)continue;
   const actor=unit(probe,u.id);if(actor.hp<2)continue;
   const shots=state=>alive(state).filter(v=>v.team==='player'&&!reason(state,u.id,attack,v.pos));
   const immediate=shots(probe);
   if(immediate.length){risky.push({p,steps:1,height:tile(probe,p).h,range:Math.max(...immediate.map(v=>distance(probe,p,v.pos)))});continue;}
   if(actor.ap<actionSpec(probe,u.id,moveAction).cost+actionSpec(probe,u.id,attack).cost)continue;
   for(const [q,route] of routes(probe,actor,moveAction)){
    if(route.damage)continue;
    const next=checkpoint(probe);if(!act(next,u.id,moveAction,q).ok||next.outcome)continue;
    const firing=shots(next);if(firing.length)risky.push({p,steps:2,height:tile(next,q).h,range:Math.max(...firing.map(v=>distance(next,q,v.pos)))});
   }
  }
  risky.sort((a,b)=>a.steps-b.steps||b.height-a.height||b.range-a.range||a.p-b.p);
  if(risky.length&&act(s,u.id,moveAction,risky[0].p).ok)return {id:u.id,action:moveAction};
 }
 if(u.role!=='sentinel'&&moves.length&&nearest(moves[0][0])<nearest(u.pos)){act(s,u.id,moveAction,moves[0][0]);return {id:u.id,action:moveAction};}
 // A displaced Titan may need to climb out sideways before it can close distance again.
 if(u.role==='titan'&&moves.length){const escape=moves.filter(([p])=>tile(s,p).h>tile(s,u.pos).h&&nearest(p)<=nearest(u.pos)+1).sort(([a],[b])=>tile(s,b).h-tile(s,a).h||nearest(a)-nearest(b)||a-b)[0];if(escape){act(s,u.id,moveAction,escape[0]);return {id:u.id,action:moveAction};}}
 // Advance around obstructions only when the next safe move can make real
 // progress. Keep stationary sentinels and support-role priorities intact.
 if(['bulwark','pikeman','assassin','geomguard','shaper'].includes(u.kind)&&u.role!=='sentinel'&&moves.length&&u.ap>=actionSpec(s,u.id,moveAction).cost){
  const current=nearest(u.pos);
  const detours=[];
  for(const [p] of moves){
   if(nearest(p)>current+1)continue;
   const next=checkpoint(s);if(!act(next,u.id,moveAction,p).ok||next.outcome)continue;
   const actor=unit(next,u.id);
   const onward=[...routes(next,actor,moveAction)].filter(([,r])=>r.damage===0).map(([q])=>nearest(q));
   const best=Math.min(current,...onward);
   if(best<current)detours.push({p,best});
  }
  detours.sort((a,b)=>a.best-b.best||nearest(a.p)-nearest(b.p)||tile(s,b.p).h-tile(s,a.p).h||a.p-b.p);
  if(detours.length){act(s,u.id,moveAction,detours[0].p);return {id:u.id,action:moveAction};}
 }
 // Recovery is universal, including stationary roles. Prefer a cheaper safe route when available.
 const climbs=targets(s,u.id,'climb').filter(p=>!moves.some(([q])=>q===p));
 if(climbs.length){const escape=climbs.filter(p=>!moves.length||nearest(p)<nearest(u.pos)).sort((a,b)=>nearest(a)-nearest(b)||tile(s,b).h-tile(s,a).h||a-b)[0];if(escape!==undefined&&act(s,u.id,'climb',escape).ok)return {id:u.id,action:'climb'};}
 u.reserve=Math.min(reserveCapacity(u),u.ap);u.ap=0;return {id:u.id,action:'wait'};
}
export function endRound(s){if(!beginEnemy(s))return false;while(s.phase==='enemy'&&!s.outcome)enemyAction(s);return true;}
export function validState(s){
 if(s?.geometry!==HEX_SCHEMA||s.version!==1||!Array.isArray(s.coordinates)||!Array.isArray(s.tiles)||s.coordinates.length!==s.tiles.length||!s.tiles.length||!Array.isArray(s.units))return false;
 try{createBattlefield(s.coordinates.map((coord,i)=>({...s.tiles[i],coord})));}catch{return false;}
 if(!s.tiles.every(t=>typeof t.wall==='boolean'&&typeof t.immutable==='boolean'&&['grass','mud','water'].includes(t.surface)))return false;
 if(!s.units.length||new Set(s.units.map(u=>u.id)).size!==s.units.length||!s.units.every(u=>typeof u.id==='string'&&Object.hasOwn(CLASSES,u.kind)&&['player','enemy'].includes(u.team)&&Number.isInteger(u.pos)&&!!s.tiles[u.pos]&&Number.isInteger(u.hp)&&u.hp>=0&&u.hp<=CLASSES[u.kind].hp&&Number.isInteger(u.ap)&&u.ap>=0&&u.ap<=apLimit(u)&&Number.isInteger(baseAP(u))&&baseAP(u)>=1&&baseAP(u)<=4&&Number.isInteger(reserveCapacity(u))&&reserveCapacity(u)>=0&&reserveCapacity(u)<=2&&(u.reserve===undefined||Number.isInteger(u.reserve)&&u.reserve>=0&&u.reserve<=reserveCapacity(u))&&Number.isInteger(u.face)&&u.face>=0&&u.face<6))return false;
 return new Set(alive(s).map(u=>u.pos)).size===alive(s).length&&alive(s).every(u=>!tile(s,u.pos).wall)&&['player','enemy'].includes(s.phase)&&[null,'victory','defeat'].includes(s.outcome)&&Number.isInteger(s.round)&&s.round>=1&&Array.isArray(s.events)&&s.stats&&['actions','moves','terrain','shoves','fallDamage','damage'].every(k=>Number.isFinite(s.stats[k])&&s.stats[k]>=0)&&Array.isArray(s.modifiers)&&s.modifiers.every(m=>Object.hasOwn(MODIFIERS,m));
}
export const HEX_SAVE_KEY='tectonic-tactics.hex.battle.v1';
export function checkpoint(s){return copy({...s,undo:null});}
