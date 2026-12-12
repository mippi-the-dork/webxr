// Cumulative rank deltas are authored in world units and seconds.
const specs=[
['gun','Machine Gun','Nearest-target rapid fire','gun',{damage:1,interval:.32,count:1,speed:42,life:1.4,radius:.7,pierce:0},[{count:1},{damage:1},{interval:-.04},{damage:1},{count:1},{pierce:1},{damage:1}],['firepower','cooldown','amount','velocity']],
['rocket','Rocket Pod','Targeted explosive rockets','rocket',{damage:3,interval:1.25,count:1,speed:28,life:1.4,radius:3.5,pierce:0},[{damage:1},{radius:.6},{count:1},{interval:-.2},{damage:2},{radius:.7},{count:1}],['firepower','cooldown','amount','velocity','area','duration']],
['pulse','Shock Coil','Proximity electrical pulse','pulse',{damage:1,interval:1.1,count:1,speed:0,life:0,radius:5.5,pierce:0},[{radius:.8},{damage:1},{radius:.8},{interval:-.15},{damage:1},{radius:1},{damage:2}],['firepower','cooldown','area']],
['scatter','Scattergun','Automatic short-range spread','scatter',{damage:2,interval:.8,count:4,speed:32,life:.75,radius:.7,pierce:0},[{count:1},{damage:1},{interval:-.1},{count:1},{pierce:1},{damage:1},{count:2}],['firepower','cooldown','amount','velocity','duration']],
['mine','Road Mines','Proximity-triggered traps','mine',{damage:2,interval:1.2,count:1,speed:0,life:12,radius:3.25,pierce:0},[{damage:1},{radius:.5},{life:3},{interval:-.15},{damage:2},{radius:.75},{interval:-.15}],['firepower','cooldown','area','duration']],
['drone','Defense Drones','Orbiting damage emitters','drone',{damage:1,interval:.3,count:2,speed:2,life:0,radius:1.7,pierce:0},[{count:1},{radius:.25},{damage:1},{speed:.4},{count:1},{radius:.35},{damage:1}],['firepower','cooldown','amount','area','velocity']],
['saw','Returning Saw','Blade returns toward vehicle','saw',{damage:2,interval:1.1,count:1,speed:22,life:2.2,radius:1,pierce:4},[{count:1},{damage:1},{speed:4},{pierce:2},{interval:-.15},{damage:2},{count:1}],['firepower','cooldown','amount','velocity','duration','area']],
['ricochet','Ricochet Cannon','Bounces off road boundaries','ricochet',{damage:2,interval:1.3,count:1,speed:25,life:3,radius:.8,pierce:5},[{count:1},{damage:1},{life:.5},{speed:5},{pierce:3},{damage:2},{count:1}],['firepower','cooldown','amount','velocity','duration','area']],
['tesla','Tesla Strike','Strikes random nearby enemies','tesla',{damage:3,interval:1.8,count:1,speed:0,life:0,radius:2.5,pierce:0},[{count:1},{radius:.5},{damage:2},{count:1},{interval:-.3},{radius:.7},{damage:3}],['firepower','cooldown','amount','area']],
['cleaver','Side Cleavers','Sweeps both sides of the vehicle; gains a wider sweep','cleaver',{damage:3,interval:.95,count:1,speed:0,life:0,radius:7,pierce:0},[{radius:1},{damage:2},{count:1},{interval:-.15},{damage:2},{radius:1},{damage:3}],['firepower','cooldown','area']],
['mortar','Mortar','Delayed ballistic area impacts','mortar',{damage:5,interval:1.8,count:1,speed:18,life:0,radius:3,pierce:0},[{damage:2},{radius:.5},{count:1},{interval:-.2},{damage:3},{radius:1},{count:1}],['firepower','cooldown','amount','velocity','area']],
['fuel','Burning Fuel Pools','Persistent incendiary damage zones','fuel',{damage:1,interval:1.4,count:1,speed:0,life:5,radius:3.5,pierce:0},[{life:1},{radius:.5},{count:1},{damage:1},{interval:-.3},{life:1},{radius:1}],['firepower','cooldown','amount','duration','area']],
['cryo','Cryo Projector','Rotating beam applies temporary stasis','cryo',{damage:0,interval:.65,count:1,speed:0,life:2,radius:14,pierce:0},[{life:.5},{radius:2},{interval:-.1},{life:.5},{radius:2},{interval:-.1},{life:1}],['cooldown','duration','area']],
['shield','Reactive Shield','Regenerates damage-blocking charges','shield',{damage:0,interval:8,count:1,speed:0,life:0,radius:0,pierce:0},[{interval:-1},{count:1},{interval:-1},{interval:-1},{count:1},{interval:-1},{interval:-1}],['cooldown']]

];
export const weapons=specs.map(([id,name,desc,behavior,base,ranks,flags])=>({id,name,desc,behavior,base,ranks,flags,max:ranks.length+1}));
const advanced=[
['buckshot-storm','Buckshot Storm','scatter',{damage:6,interval:.55,count:10,life:.85,pierce:2}],
['minefield','Minefield','mine',{damage:9,interval:.55,radius:5,life:18}],
['absolute-zero','Absolute Zero','cryo',{interval:.28,radius:22,life:4.5}],
['aegis','Aegis Array','shield',{interval:2.5,count:4}],
['bulletstorm','Bulletstorm','gun',{damage:5,interval:.12,count:4,pierce:5}],
['inferno','Inferno Rockets','rocket',{damage:9,interval:.8,count:3,radius:7}],
['life-circuit','Life Circuit','pulse',{damage:5,interval:.65,radius:10}],
['fortress','Drone Fortress','drone',{damage:4,interval:.2,count:6,radius:2.8}],
['fortune','Fortune Cutter','saw',{damage:7,interval:.75,count:3,pierce:12}],
['reactor','Reactor Ricochet','ricochet',{damage:7,interval:.75,count:3,life:5,pierce:15}],
['thunder','Thunder Grid','tesla',{damage:10,interval:1,count:4,radius:5}],
['bloodsteel','Bloodsteel Blades','cleaver',{damage:12,interval:.7,count:2,radius:10}],
['demolition','Demolition Rain','mortar',{damage:18,interval:1.1,count:4,radius:6}],
['furnace','Furnace Pools','fuel',{damage:5,interval:1.2,count:3,life:8,radius:6}],['black-thunder','Black Thunder','tesla',{damage:22,interval:.7,count:7,radius:7}]
];
export const advancedWeapons=advanced.map(([id,name,parent,overrides])=>{const p=weapons.find(w=>w.id===parent);return {...p,id,name,desc:'Advanced weapon',base:{...p.base,...overrides},ranks:Array.from({length:5},(_,i)=>({...((overrides.damage??p.base.damage)>0?{damage:Math.max(1,Math.round((overrides.damage??p.base.damage)*.12))}:{}),interval:-(overrides.interval??p.base.interval)*.05,...((overrides.radius??p.base.radius)>0?{radius:(overrides.radius??p.base.radius)*.04}:{}),...(p.behavior==='cryo'?{life:.35}:{}),...(p.behavior==='shield'&&i===2?{count:1}:{})})),max:6,advanced:true}});
export const allWeapons=[...weapons,...advancedWeapons];
export function weaponStats(id,rank,stats){const d=allWeapons.find(w=>w.id===id);if(!d)throw Error('Unknown weapon '+id);const v={...d.base};for(const delta of d.ranks.slice(0,Math.max(0,rank-1)))for(const [k,n] of Object.entries(delta))v[k]+=n;const f=d.flags;if(f.includes('firepower'))v.damage*=stats.firepower;if(f.includes('cooldown'))v.interval*=stats.cooldown;if(f.includes('amount'))v.count+=stats.amount;if(f.includes('velocity'))v.speed*=stats.velocity;if(f.includes('duration'))v.life*=stats.duration;if(f.includes('area'))v.radius*=stats.area;const n=Math.max(0,Math.min(5,rank-d.max));if(n){if(v.damage>0)v.damage*=1+.12*n;v.interval*=1-.05*n;if(v.radius>0)v.radius*=1+.04*n;if(d.behavior==='cryo')v.life*=1+.1*n}v.interval=Math.max(.05,v.interval);return v}
export function rankDescription(id,rank){const d=allWeapons.find(w=>w.id===id);if(rank>d.max)return 'Overclock '+(rank-d.max)+' · '+(d.base.damage>0?'+12% base damage, ':'')+'−5% base cooldown'+(d.base.radius>0?', +4% radius':'')+(d.behavior==='cryo'?', +10% stasis duration':'');if(rank<=1)return d.desc;const delta=d.ranks[rank-2]||{};return Object.entries(delta).map(([k,v])=>(v>0?'+':'')+v+' '+({interval:'seconds cooldown',count:'attacks',life:'seconds lifetime',radius:'radius',speed:'velocity',pierce:'pierce',damage:'damage'}[k]||k)).join(', ')}
