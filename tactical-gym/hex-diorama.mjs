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
const authored={wetland:'ford causeway floodgate sluice ironbridge spillway basin',ruins:'orchard archway highcourt capture crownstones foundation sunkenaltar stoneworks terraces',crystal:'quarry oracle titan glassoracle voidoracle worldbreaker lasttitan shatterfield',fortress:'defend watchtower warden redoubt citadel bastiongate rustwarden siegekeeper riftwarden obsidian ashmarshal',highland:'ridge escort survive pilgrim refuge beacon switchback ravine crownpath crosswind longroad nightwatch'};
export function tabletopTheme(id){
 const key=Object.keys(authored).find(k=>authored[k].split(' ').includes(id))??'highland';
 return {key,...themes[key]};
}
export function encounterTabletop(points,radius,id){
 const theme=tabletopTheme(id),seed=[...String(id??'')].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,0);
 return tabletopProps(points,radius).map((p,i)=>({...p,kind:theme.props[(i+seed%theme.props.length)%theme.props.length]}));
}
