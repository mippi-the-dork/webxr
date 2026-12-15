import {hexDistance} from './hex.mjs';
// Board-wide cosmetic composition, independent of occupancy and targeting.
export function dioramaFootprint(points){const radius=Math.max(.62,...points.map(([x,z])=>Math.hypot(x,z)+.64));return {radius:radius*1.035+.48,shadowRadius:radius*1.15+.48,depth:.16,trim:.045};}
export function terrainPigment(index){const v=((Math.imul(index+1,1664525)+1013904223)>>>0)%5;return 1+(v-2)*.022;}
export function tintPigment(color,factor){return [16,8,0].reduce((n,shift)=>n+ (Math.max(0,Math.min(255,Math.round(((color>>shift)&255)*factor)))<<shift),0);}

// Low-profile peripheral props, never part of the playable board.
export function tabletopProps(points,radius){const out=[];for(let i=0;i<12;i++){const a=(i+.5)*Math.PI/6,x=Math.cos(a)*(radius-.25),z=Math.sin(a)*(radius-.25);if(points.every(([px,pz])=>Math.hypot(px-x,pz-z)>.9))out.push({x,z,kind:i%3===0?'obelisk':i%3===1?'crystal':'ruin',angle:a});}return out.slice(0,8);}

 // Stable authored identities; never infer theme from mutable combat terrain.
const themes={
 wetland:{base:0x344c49,trim:0x82958a,props:['reeds','pool','timber','reeds']},
 ruins:{base:0x494d43,trim:0x9a9984,props:['ruin','column','rubble','obelisk']},
 crystal:{base:0x383c50,trim:0x8b819f,props:['crystal','geode','rubble','crystal']},
 fortress:{base:0x454b50,trim:0x92928b,props:['battlement','crate','rubble','battlement']},
 highland:{base:0x354c40,trim:0x85947b,props:['pine','boulder','shrub','pine']}
};
const authored={wetland:'miresovereign drownedcolossus ford causeway floodgate sluice ironbridge spillway basin saltmarsh brokenwell stonecauseway moonbridge lastbridge',ruins:'fallenarchitect oathkeeper orchard archway highcourt capture crownstones foundation sunkenaltar stoneworks terraces stonealley hollowcourt blackstairs goldgate runehunt brokenobelisk faultmonument waystones watchstones',crystal:'quarry oracle titan glassoracle voidoracle worldbreaker lasttitan shatterfield gravelord colossus deepvault faultcourt riftfoundation riftbridge farstones riftpatrol amberridge',fortress:'defend watchtower warden redoubt citadel bastiongate rustwarden siegekeeper riftwarden obsidian ashmarshal marshal citadelgate ashqueen ashford emberpass earthenwall watchplatform guardedexit hillfort dualward triad',highland:'ridge escort survive pilgrim refuge beacon switchback ravine crownpath crosswind longroad nightwatch stormcourt tempest thunderhand headhunter oraclehunt extraction spirewalk eastroad dawnwatch westexit raisedroad lostcourier shelterroad longescape lastrefuge farhaven ridgepatrol threepaths outerwatch'};
export function tabletopTheme(id){
 const key=Object.keys(authored).find(k=>authored[k].split(' ').includes(id))??'highland';
 return {key,...themes[key]};
}
export function encounterTabletop(points,radius,id){
 const theme=tabletopTheme(id),seed=[...String(id??'')].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
 // Rotate the candidate pattern per encounter, then maximize spacing between
 // decorations. Keep the same eight-prop cap and playable-tile clearance.
 const candidates=[];
 const phase=(seed%24)*Math.PI/12;
 for(let i=0;i<24;i++){
  const a=phase+i*Math.PI/12,x=Math.cos(a)*(radius-.25),z=Math.sin(a)*(radius-.25);
  if(points.every(([px,pz])=>Math.hypot(px-x,pz-z)>.98))candidates.push({x,z,angle:a});
 }
 const placed=[];
 while(candidates.length&&placed.length<8){
  const clearance=p=>Math.min(...placed.map(q=>Math.hypot(p.x-q.x,p.z-q.z)));
  if(placed.length)candidates.sort((a,b)=>clearance(b)-clearance(a));
  const p=candidates.shift();
  if(placed.length&&clearance(p)<.58)break;
  placed.push({...p,kind:theme.props[(placed.length+seed%theme.props.length)%theme.props.length]});
 }
 return placed;
}

// Sparse maps must not have cosmetic ground or props filling their voids.
export function tabletopSupport(coords){
 const radius=Math.max(0,...coords.map(p=>hexDistance([0,0],p)));
 return coords.length===1+3*radius*(radius+1)?'disc':'tile-columns';
}
