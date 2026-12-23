// Integration housings are fixed to the chassis, not rotating with individual weapons.
export const compositeDesigns=Object.freeze({"weapon-road-hammer":["Integrated cutting ram",10333105,"front"],"weapon-crosswind":["Linked rear and broadside ammunition feeds",12034168,"rear"],"weapon-kill-switch":["Demolition and arc control bus",12951791,"roof"],"weapon-siege-engine":["Artillery and emplacement command deck",14000493,"roof"],"weapon-event-horizon":["Magnetic compression and demolition bus",10082760,"roof"],"weapon-redline":["Powertrain-fed cutting and discharge system",8571647,"front"],"weapon-afterburn":["Rear pursuit-denial distribution manifold",16750422,"rear"],"weapon-final-verdict":["Integrated siege and compression command deck",14201599,"roof"]});
export function compositeSupports(mounts,c){
 const groups=new Map();
 for(const m of mounts){if(!compositeDesigns[m.owner])continue;if(!groups.has(m.owner))groups.set(m.owner,[]);groups.get(m.owner).push(m)}
 const out=[];
 for(const [owner,modules] of groups){
 const [label,color,region]=compositeDesigns[owner];
 // One fixed base and power/feed bus in each occupied region. Cross-region systems
 // receive short chassis-following connectors; no geometry crosses unrelated mounts.
 const regions=new Map();for(const m of modules){if(!regions.has(m.region))regions.set(m.region,[]);regions.get(m.region).push(m)}
 for(const [r,list] of regions){
 const xs=list.map(m=>m.x),zs=list.map(m=>m.z),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2;
 const y=Math.min(...list.map(m=>m.y))-.12;
 const w=Math.max(.26,Math.max(...xs)-Math.min(...xs)+.28),l=Math.max(.25,Math.max(...zs)-Math.min(...zs)+.36);
 const parts=[{x:0,y:0,z:0,w,h:.12,l,role:'mount',color:0x454852},{x:0,y:.075,z:0,w:w*.86,h:.055,l:.11,role:'core',color}];
 out.push({id:owner,owner,behavior:'integration',region:r,x,y,z,scale:1,fixed:true,yawOffset:0,parts});
 }
 }
 return out;
}



