import {composites} from './composite-data.mjs';
// Cumulative rank deltas are authored in world units and seconds.
const specs=[
['gun','Machine Gun','Nearest-target rapid fire','gun',{damage:1,interval:.32,count:1,speed:42,life:1.4,radius:.7,pierce:0},[{count:1},{damage:1},{interval:-.04},{damage:1},{count:1},{pierce:1},{damage:1}],['firepower','cooldown','amount','velocity']],
['rocket','Rocket Pod','Targeted explosive rockets','rocket',{damage:3,interval:1.25,count:1,speed:28,life:1.4,radius:3.5,pierce:0},[{damage:1},{radius:.6},{count:1},{interval:-.2},{damage:2},{radius:.7},{count:1}],['firepower','cooldown','amount','velocity','area','duration']],
['pulse','Shock Coil','Proximity electrical pulse','pulse',{damage:1,interval:1.1,count:1,speed:0,life:0,radius:5.5,pierce:0},[{radius:.8},{damage:1},{radius:.8},{interval:-.15},{damage:1},{radius:1},{damage:2}],['firepower','cooldown','area']],
['scatter','Scattergun','Automatic short-range spread','scatter',{damage:2,interval:.8,count:4,speed:32,life:.75,radius:.7,pierce:0},[{count:1},{damage:1},{interval:-.1},{count:1},{pierce:1},{damage:1},{count:2}],['firepower','cooldown','amount','velocity','duration']],
['mine','Road Mines','Proximity-triggered traps','mine',{damage:2,interval:1.2,count:1,speed:0,life:12,radius:3.25,pierce:0},[{damage:1},{radius:.5},{life:3},{interval:-.15},{damage:2},{radius:.75},{interval:-.15}],['firepower','cooldown','area','duration']],
['drone','Defense Drones','Orbiting damage emitters','drone',{damage:2,interval:.25,count:2,speed:2,life:0,radius:2.4,pierce:0},[{count:1},{radius:.25},{damage:1},{speed:.4},{count:1},{radius:.35},{damage:1}],['firepower','cooldown','amount','area','velocity']],
['saw','Returning Saw','Blade returns toward vehicle','saw',{damage:2,interval:1.1,count:1,speed:22,life:2.2,radius:1,pierce:4},[{count:1},{damage:1},{speed:4},{pierce:2},{interval:-.15},{damage:2},{count:1}],['firepower','cooldown','amount','velocity','duration','area']],
['ricochet','Ricochet Cannon','Bounces off road boundaries','ricochet',{damage:2,interval:1.3,count:1,speed:25,life:3,radius:.8,pierce:5},[{count:1},{damage:1},{life:.5},{speed:5},{pierce:3},{damage:2},{count:1}],['firepower','cooldown','amount','velocity','duration','area']],
['tesla','Tesla Strike','Strikes random nearby enemies','tesla',{damage:3,interval:1.8,count:1,speed:0,life:0,radius:2.5,pierce:0},[{count:1},{radius:.5},{damage:2},{count:1},{interval:-.3},{radius:.7},{damage:3}],['firepower','cooldown','amount','area']],
['cleaver','Side Cleavers','Sweeps both sides of the vehicle; gains a wider sweep','cleaver',{damage:3,interval:.95,count:1,speed:0,life:0,radius:7,pierce:0},[{radius:1},{damage:2},{count:1},{interval:-.15},{damage:2},{radius:1},{damage:3}],['firepower','cooldown','area']],
['mortar','Mortar','Delayed ballistic area impacts','mortar',{damage:5,interval:1.8,count:1,speed:18,life:0,radius:3,pierce:0},[{damage:2},{radius:.5},{count:1},{interval:-.2},{damage:3},{radius:1},{count:1}],['firepower','cooldown','amount','velocity','area']],
['fuel','Burning Fuel Pools','Persistent incendiary damage zones','fuel',{damage:1,interval:1.4,count:1,speed:0,life:5,radius:3.5,pierce:0},[{life:1},{radius:.5},{count:1},{damage:1},{interval:-.3},{life:1},{radius:1}],['firepower','cooldown','amount','duration','area']],
['cryo','Cryo Projector','Rotating beam applies temporary stasis','cryo',{damage:0,interval:.65,count:1,speed:0,life:2,radius:14,pierce:0},[{life:.5},{radius:2},{interval:-.1},{life:.5},{radius:2},{interval:-.1},{life:1}],['cooldown','duration','area']],
['shield','Reactive Shield','Regenerates damage-blocking charges','shield',{damage:0,interval:8,count:1,speed:0,life:0,radius:0,pierce:0},[{interval:-1},{count:1},{interval:-1},{interval:-1},{count:1},{interval:-1},{interval:-1}],['cooldown']],
["rail-lance","Rail Lance","Piercing beam along your driving direction","rail",{"damage":7,"interval":2.1,"count":1,"speed":0,"life":0,"radius":19,"pierce":0},[{"damage":2},{"radius":3},{"interval":-0.25},{"damage":3},{"radius":4},{"interval":-0.25},{"damage":4}],["firepower","cooldown","area"]],
["tailgun","Tailgun","Rear-facing bursts punish pursuing traffic","rear",{"damage":3,"interval":0.95,"count":3,"speed":35,"life":0.9,"radius":0.7,"pierce":0},[{"count":1},{"damage":1},{"interval":-0.15},{"pierce":1},{"count":2},{"damage":2},{"interval":-0.15}],["firepower","cooldown","amount","velocity","duration"]],
["shock-ram","Shock Ram","Nitro-powered frontal electrical impacts","boost-arc",{"damage":6,"interval":0.7,"count":1,"speed":0,"life":0,"radius":5,"pierce":0},[{"damage":2},{"radius":1},{"interval":-0.1},{"damage":3},{"radius":1},{"interval":-0.1},{"damage":4}],["firepower","cooldown","area"]],
["harpoon","Harpoon Winch","Pulls a distant enemy toward your vehicle","harpoon",{"damage":4,"interval":1.9,"count":1,"speed":0,"life":0,"radius":20,"pierce":0},[{"damage":2},{"radius":3},{"count":1},{"interval":-0.25},{"damage":3},{"count":1},{"interval":-0.25}],["firepower","cooldown","amount","area"]],
["oil-slick","Oil Slick","Slows pursuing enemies in a persistent trail","oil",{"damage":1,"interval":1.3,"count":1,"speed":0,"life":5,"radius":3,"pierce":0},[{"life":1},{"radius":0.5},{"damage":1},{"interval":-0.2},{"count":1},{"radius":0.75},{"life":2}],["firepower","cooldown","amount","duration","area"]],
["crossfire","Crossfire","Alternating broadside projectile volleys","broadside",{"damage":3,"interval":1.2,"count":3,"speed":30,"life":1,"radius":0.7,"pierce":1},[{"count":1},{"damage":1},{"interval":-0.15},{"pierce":1},{"count":1},{"damage":2},{"interval":-0.2}],["firepower","cooldown","amount","velocity","duration"]],
["seeker","Seeker Missiles","Homing missiles track moving targets","seeker",{"damage":4,"interval":1.65,"count":2,"speed":21,"life":2.8,"radius":2.5,"pierce":0},[{"damage":1},{"count":1},{"life":0.5},{"interval":-0.2},{"radius":0.5},{"damage":2},{"count":1}],["firepower","cooldown","amount","velocity","duration","area"]],
["repulsor","Repulsor","Wide knockback pulse creates escape space","repulsor",{"damage":2,"interval":2.2,"count":1,"speed":0,"life":0,"radius":7,"pierce":0},[{"radius":1},{"damage":1},{"interval":-0.25},{"radius":1},{"damage":2},{"interval":-0.25},{"radius":2}],["firepower","cooldown","area"]],
["road-drill","Road Drill","Distance-traveled attacks cut a path ahead","distance",{"damage":5,"interval":7,"count":1,"speed":0,"life":0,"radius":5,"pierce":0},[{"damage":2},{"radius":1},{"interval":-0.5},{"damage":2},{"radius":1},{"interval":-0.5},{"damage":3}],["firepower","area"]],
["capacitor","Capacitor","Accumulates charge while driving fast and discharges in a burst","charge",{"damage":12,"interval":3,"count":1,"speed":0,"life":0,"radius":7,"pierce":0},[{"damage":3},{"radius":1},{"interval":-0.25},{"damage":4},{"radius":1},{"interval":-0.25},{"damage":5}],["firepower","area","cooldown"]],
["sentry","Sentry Turret","Deploys autonomous stationary guns","sentry",{"damage":3,"interval":3,"count":1,"speed":0,"life":8,"radius":13,"pierce":0},[{"damage":1},{"life":2},{"interval":-0.4},{"radius":2},{"damage":2},{"count":1},{"interval":-0.4}],["firepower","area","cooldown","duration","amount"]],
["revenge","Retaliator","Discharges accumulated damage received","revenge",{"damage":6,"interval":0.8,"count":1,"speed":0,"life":0,"radius":7,"pierce":0},[{"damage":2},{"radius":1},{"interval":-0.1},{"damage":3},{"radius":1},{"interval":-0.1},{"damage":4}],["firepower","area","cooldown"]],
["arc-chain","Arc Chain","Electricity jumps between neighboring enemies","chain",{"damage":4,"interval":1.5,"count":4,"speed":0,"life":0,"radius":8,"pierce":0},[{"damage":1},{"count":1},{"radius":1},{"interval":-0.2},{"damage":2},{"count":2},{"interval":-0.2}],["firepower","area","cooldown","amount"]],
["wreck-bomb","Wreck Bomb","Marks a vehicle to explode when destroyed","mark",{"damage":8,"interval":1.8,"count":1,"speed":0,"life":8,"radius":5,"pierce":0},[{"damage":2},{"radius":1},{"count":1},{"interval":-0.2},{"damage":3},{"life":3},{"count":1}],["firepower","area","cooldown","duration","amount"]],
["magnetic-cutter","Magnetic Cutter","Pulls nearby enemies toward a point ahead, then cuts them","vortex",{"damage":4,"interval":1.7,"count":1,"speed":0,"life":0,"radius":6,"pierce":0},[{"damage":2},{"radius":1},{"interval":-0.2},{"damage":2},{"radius":1},{"interval":-0.2},{"damage":3}],["firepower","area","cooldown"]],
["flare-barrage","Flare Barrage","Timed radial projectile waves from your vehicle","radial",{"damage":2,"interval":1.2,"count":8,"speed":26,"life":1.2,"radius":0.8,"pierce":1},[{"count":2},{"damage":1},{"interval":-0.15},{"pierce":1},{"count":2},{"damage":2},{"interval":-0.15}],["firepower","cooldown","amount","velocity","duration"]]
];
export const weapons=specs.map(([id,name,desc,behavior,base,ranks,flags])=>({id,name,desc,behavior,base,ranks,flags,max:ranks.length+1}));
const advanced=[
['buckshot-storm','Buckshot Storm','scatter',{damage:6,interval:.55,count:10,life:.85,pierce:2}],
['minefield','Minefield','mine',{damage:9,interval:.55,radius:5,life:18}],
['absolute-zero','Absolute Zero','cryo',{interval:.28,radius:22,life:4.5}],
['aegis','Aegis Array','shield',{interval:2.5,count:4}],
['bulletstorm','Bulletstorm','gun',{damage:5,interval:.18,count:3,pierce:3}],
['inferno','Inferno Rockets','rocket',{damage:9,interval:.8,count:3,radius:7}],
['life-circuit','Life Circuit','pulse',{damage:5,interval:.65,radius:10}],
['fortress','Drone Fortress','drone',{damage:6,interval:.22,count:6,radius:3.8}],
['fortune','Fortune Cutter','saw',{damage:7,interval:.75,count:3,pierce:12}],
['reactor','Reactor Ricochet','ricochet',{damage:7,interval:.75,count:3,life:5,pierce:15}],
['thunder','Thunder Grid','tesla',{damage:10,interval:1,count:4,radius:5}],
['bloodsteel','Bloodsteel Blades','cleaver',{damage:12,interval:.7,count:2,radius:10}],
['demolition','Demolition Rain','mortar',{damage:18,interval:1.1,count:4,radius:6}],
['furnace','Furnace Pools','fuel',{damage:4,interval:1.4,count:2,life:7,radius:5.5}],['black-thunder','Black Thunder','tesla',{damage:22,interval:.7,count:7,radius:7}],
["dead-rail","Dead Rail","rail-lance",{"damage":25,"interval":1.2,"radius":32}],
["rear-reaper","Rear Reaper","tailgun",{"damage":9,"interval":0.48,"count":8,"pierce":3}],
["nitro-wrath","Nitro Wrath","shock-ram",{"damage":22,"interval":0.35,"radius":9}],
["chain-gang","Chain Gang","harpoon",{"damage":14,"interval":1,"count":4,"radius":28}],
["black-ice","Black Ice","oil-slick",{"damage":5,"interval":0.7,"count":3,"life":9,"radius":5}],
["iron-curtain","Iron Curtain","crossfire",{"damage":10,"interval":0.6,"count":7,"pierce":4}],
["hellhound","Hellhound Swarm","seeker",{"damage":12,"interval":0.75,"count":5,"radius":5,"life":4}],
["shock-front","Shock Front","repulsor",{"damage":9,"interval":1.1,"radius":13}],
["asphalt-reaper","Asphalt Reaper","road-drill",{"damage":18,"interval":4,"radius":8}],
["overcharge","Overcharge","capacitor",{"damage":36,"interval":1.8,"radius":12}],
["gun-nest","Gun Nest","sentry",{"damage":9,"interval":1.8,"count":2,"life":12,"radius":18}],
["payback","Payback","revenge",{"damage":22,"interval":0.4,"radius":12}],
["chain-storm","Chain Storm","arc-chain",{"damage":12,"interval":0.8,"count":10,"radius":12}],
["mass-extinction","Mass Extinction","wreck-bomb",{"damage":28,"interval":0.9,"count":3,"life":12,"radius":8}],
["singularity","Singularity","magnetic-cutter",{"damage":15,"interval":0.9,"radius":11}],
["sunburst","Sunburst","flare-barrage",{"damage":7,"interval":0.65,"count":16,"pierce":4}]
];
const singleEvolutions=advanced.map(([id,name,parent,overrides])=>{const p=weapons.find(w=>w.id===parent);return {...p,id,name,desc:'Advanced weapon',base:{...p.base,...overrides},ranks:Array.from({length:5},(_,i)=>({...((overrides.damage??p.base.damage)>0?{damage:Math.max(1,Math.round((overrides.damage??p.base.damage)*.12))}:{}),interval:-(overrides.interval??p.base.interval)*.05,...((overrides.radius??p.base.radius)>0?{radius:(overrides.radius??p.base.radius)*.04}:{}),...(p.behavior==='cryo'?{life:.35}:{}),...(p.behavior==='shield'&&i===2?{count:1}:{})})),max:6,advanced:true}});
export const advancedWeapons=[...singleEvolutions,...composites.map(c=>{const parent=[...weapons,...singleEvolutions].find(w=>w.id===c.components[0]);return {...parent,id:c.id,name:c.name,desc:c.desc,behavior:parent.behavior,components:c.components,tier:c.tier,base:{...parent.base},ranks:Array.from({length:5},()=>({damage:Math.max(1,Math.round(parent.base.damage*.1)),interval:-parent.base.interval*.035})),max:6,advanced:true}})];
export const allWeapons=[...weapons,...advancedWeapons];
export function componentStats(id,rank,stats){const d=allWeapons.find(w=>w.id===id);if(!d?.components)return [];return d.components.map(part=>{const def=allWeapons.find(w=>w.id===part),v=weaponStats(part,Math.min(def.max,Math.max(1,rank)),stats);v.damage*=1.15+.08*Math.max(0,rank-1);v.interval*=Math.max(.5,1-.035*Math.max(0,rank-1));return {id:part,behavior:def.behavior,stats:v}})}
export function weaponStats(id,rank,stats){const d=allWeapons.find(w=>w.id===id);if(!d)throw Error('Unknown weapon '+id);const v={...d.base};for(const delta of d.ranks.slice(0,Math.max(0,rank-1)))for(const [k,n] of Object.entries(delta))v[k]+=n;const f=d.flags;if(f.includes('firepower'))v.damage*=stats.firepower;if(f.includes('cooldown'))v.interval*=stats.cooldown;if(f.includes('amount'))v.count+=stats.amount;if(f.includes('velocity'))v.speed*=stats.velocity;if(f.includes('duration'))v.life*=stats.duration;if(f.includes('area'))v.radius*=stats.area;const n=Math.max(0,Math.min(5,rank-d.max));if(n){if(v.damage>0)v.damage*=1+.12*n;v.interval*=1-.05*n;if(v.radius>0)v.radius*=1+.04*n;if(d.behavior==='cryo')v.life*=1+.1*n}v.interval=Math.max(.05,v.interval);return v}
export function rankDescription(id,rank){const d=allWeapons.find(w=>w.id===id);if(rank>d.max)return 'Overclock '+(rank-d.max)+' · '+(d.base.damage>0?'+12% base damage, ':'')+'−5% base cooldown'+(d.base.radius>0?', +4% radius':'')+(d.behavior==='cryo'?', +10% stasis duration':'');if(rank<=1)return d.desc;if(d.components)return 'All component attacks: increased damage and activation frequency';const delta=d.ranks[rank-2]||{};return Object.entries(delta).map(([k,v])=>(v>0?'+':'')+v+' '+({interval:'seconds cooldown',count:'attacks',life:'seconds lifetime',radius:'radius',speed:'velocity',pierce:'pierce',damage:'damage'}[k]||k)).join(', ')}
