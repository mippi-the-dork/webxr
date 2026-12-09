// Controlled encounter comparisons. No storage, campaign progression or renderer dependencies.
import {fresh,key,unit,CLASSES,MODIFIERS} from './sim.mjs';
export const LAB_MAPS={
 ridge:{name:'Broken Causeway',brief:'A high causeway overlooks clustered enemies. A Sentinel holds the ridge; the Skirmisher retreats if cornered.'},
 marsh:{name:'Flooded Crossing',brief:'Mud consumes two movement points. Reposition ignores mud. A Breaker threatens ledges and a Hunter targets low ground.'},
 lane:{name:'Watchtower Approach',brief:'A narrow firing lane, sheltered approaches and a stationary Sentinel. The Skirmisher can retreat into the clear flank.'}
};
export const LAB_BUILDS={
 base:{name:'Unmodified',mods:[],brief:'Control: the original three-unit squad.'},
 control:{name:'Terrain control',mods:['fault','aftershock'],brief:'Shape two tiles and turn a downhill shove into area damage.'},
 formation:{name:'Protected firing line',mods:['stance','ricochet'],brief:'Protect the Ranger while aligning shots through multiple enemies.'},
 momentum:{name:'Momentum',mods:['pursuit','highground','tremor'],brief:'Chain lethal strikes, exploit high ground and damage enemies by lowering their tile.'},
 power:{name:'Direct offense',mods:['edge','sight'],brief:'Comparison: two straightforward power upgrades.'}
};
export function labState(map,build){
 if(!Object.hasOwn(LAB_MAPS,map)||!Object.hasOwn(LAB_BUILDS,build))throw Error('Unknown lab configuration');
 const s=fresh();s.encounter='lab-'+map+'-'+build;s.modifiers=[...LAB_BUILDS[build].mods];
 for(const t of s.tiles)Object.assign(t,{h:0,wall:false,immutable:false,surface:'grass'});
 const place=(id,x,z,h,face,hp=CLASSES[unit(s,id).kind].hp)=>{Object.assign(unit(s,id),{pos:key(x,z),hp,face});s.tiles[key(x,z)].h=h;};
 const heights=entries=>entries.forEach(([x,z,h])=>s.tiles[key(x,z)].h=h);
 const wall=(x,z)=>Object.assign(s.tiles[key(x,z)],{wall:true,immutable:true});
 if(map==='ridge'){
  place('v',1,3,1,1);place('g',3,5,0,0);place('r',0,5,0,1);
  place('b',2,3,2,3,6);place('m',3,2,2,2,6);place('b2',4,3,1,3,6);
  heights([[3,3,2],[1,4,2],[2,4,1],[3,4,1],[4,2,1],[4,4,1],[5,2,1],[5,3,1]]);
  wall(0,2);wall(5,4);
 }else if(map==='marsh'){
  place('v',1,4,1,1);place('r',1,5,1,1);place('g',2,5,0,0);
  place('b',2,4,1,3,6);place('m',5,2,2,2,6);place('b2',4,4,0,3,5);
  heights([[1,3,1],[2,3,1],[4,2,1],[5,3,1],[5,1,2]]);
  for(const [x,z] of [[3,3],[3,4],[3,5],[4,5],[4,3]])s.tiles[key(x,z)].surface='mud';
  wall(3,2);
 }else{
  place('v',1,4,0,0);place('r',1,3,0,1);place('g',2,4,0,0);
  place('b',3,3,0,0,3);place('m',5,3,0,3,5);place('b2',4,5,0,3,6);
  heights([[3,2,1],[4,2,1],[5,2,1],[5,1,1],[3,4,1],[4,4,1],[5,5,1],[6,5,1]]);
  wall(2,2);wall(4,1);wall(5,4);
 }
 unit(s,'b').role=map==='marsh'?'breaker':'sentinel';unit(s,'m').role=map==='marsh'?'hunter':'skirmisher';
 return s;
}
export function labConfig(encounter){
 const m=/^lab-(ridge|lane|marsh)-(base|control|formation|power|momentum)$/.exec(encounter??'');
 return m?{map:m[1],build:m[2]}:null;
}
export const labTitle=(map,build)=>LAB_MAPS[map].name+' · '+LAB_BUILDS[build].name;
export function labSummary(s){
 const c=labConfig(s.encounter);if(!c)return '';
 return LAB_BUILDS[c.build].mods.map(m=>MODIFIERS[m].name).join(' + ')||'No modifiers';
}
