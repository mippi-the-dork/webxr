import {waves} from './wave-data.mjs';
// Explicit minute-by-minute encounter identities and population targets for each stage.
// Each row references the established behavior archetypes, but has its own pacing.
const templates={
mixed:{weights:{car:8,bike:2,truck:0,interceptor:0},floor:.65,interval:.55,batch:2},
swarm:{weights:{car:6,bike:3,truck:1,interceptor:0},floor:.7,interval:.35,batch:3},
heavy:{weights:{car:2,bike:1,truck:6,interceptor:1},floor:.7,interval:.45,batch:3},
pursuit:{weights:{car:1,bike:5,truck:0,interceptor:4},floor:.65,interval:.32,batch:3},
pincer:{weights:{car:1,bike:3,truck:2,interceptor:4},floor:.8,interval:.28,batch:4},
relief:{weights:{car:9,bike:1,truck:0,interceptor:0},floor:.35,interval:.6,batch:2}
};
const plans={
'scrap-city':[
['Foundry Shift','mixed',12],['Freight Arrivals','heavy',20],['Loading Bay','heavy',30],['Hauler Convoy','heavy',40],['Assembly Line','pincer',55],['Foundry Lockdown','heavy',75],['Shift Change','relief',40],['Scrap Haulers','heavy',85],['Industrial Escort','heavy',100],['Welding Crew','heavy',115],['Smelter Siege','pincer',150],['Break Time','relief',75],['Heavy Haul','heavy',130],['Forklift Rush','swarm',150],['Armor Convoy','heavy',180],['Factory Lockdown','pincer',220],['Coolant Break','relief',110],['Night Shift','heavy',180],['Fuel Tankers','heavy',210],['Freight Blockade','pincer',230],['Foundry Overload','heavy',260],['Salvage Shift','relief',140],['Iron Convoy','heavy',240],['Demolition Crew','heavy',260],['Scrap Avalanche','swarm',280],['Iron Siege','pincer',310],['Emergency Shutdown','relief',200],['Last Shipment','heavy',280],['Factory Gates','pincer',320],['Total Meltdown','heavy',350]],
terminal:[
['Service Road','mixed',10],['Bike Patrol','pursuit',18],['Speed Trap','pursuit',30],['Interceptor Team','pursuit',40],['Crosswind','pincer',55],['Terminal Pursuit','pursuit',75],['Refueling Lane','relief',40],['Express Patrol','pursuit',85],['Rapid Response','pursuit',100],['Dual Pursuit','pincer',115],['Runway Sweep','pursuit',150],['Service Window','relief',75],['Fast Response','pursuit',130],['Interception','pincer',150],['Redline Patrol','pursuit',180],['High-Speed Lockdown','pincer',220],['Maintenance Lane','relief',110],['Hot Pursuit','pursuit',180],['Speed Formation','pursuit',210],['Runway Cutoff','pincer',230],['Terminal Siege','pursuit',260],['Pit Window','relief',140],['Interceptor Grid','pincer',240],['Redline Swarm','pursuit',260],['No Escape','pincer',280],['Express Siege','pursuit',310],['Last Service','relief',200],['Final Pursuit','pursuit',280],['Terminal Closure','pincer',320],['Maximum Velocity','pursuit',350]],
gridlock:[
['Morning Traffic','mixed',15],['City Commute','swarm',25],['Traffic Jam','swarm',40],['Intersection','pincer',55],['Blocked Avenue','heavy',70],['Downtown Surge','swarm',90],['Clear Intersection','relief',45],['Packed Streets','swarm',100],['Cross Traffic','pincer',115],['Rush Hour','swarm',135],['Urban Lockdown','pincer',165],['Green Light','relief',90],['Delivery Rush','heavy',150],['Boulevard Jam','swarm',175],['Road Closure','pincer',200],['City Siege','swarm',235],['Open Lane','relief',130],['Crossroads','pincer',190],['Bus Convoy','heavy',215],['Traffic Flood','swarm',245],['Evening Rush','swarm',275],['Quiet Block','relief',160],['Downtown Grid','pincer',250],['Full Streets','swarm',280],['Intersection Siege','pincer',300],['City Overflow','swarm',330],['Final Green Light','relief',220],['Traffic Wall','heavy',300],['All Streets Closed','pincer',330],['Total Gridlock','swarm',350]],
final:[
['Outer Defense','mixed',16],['Patrol Surge','pursuit',25],['Heavy Screen','heavy',40],['Crossfire','pincer',55],['Armor Wave','heavy',75],['First Lockdown','pincer',100],['Repair Window','relief',65],['Hunter Squadron','pursuit',110],['Iron Screen','heavy',130],['Pincer Grid','pincer',150],['Second Lockdown','pincer',180],['Salvage Window','relief',105],['Hunter Surge','pursuit',160],['Armor Battalion','heavy',185],['Disruption Grid','pincer',215],['Third Lockdown','pincer',245],['Emergency Window','relief',155],['Heavy Pursuit','pursuit',210],['Iron Battalion','heavy',235],['Electronic Siege','pincer',255],['Fourth Lockdown','pincer',290],['Last Repair','relief',180],['Final Hunters','pursuit',260],['Final Armor','heavy',280],['Final Crossfire','pincer',300],['Fifth Lockdown','pincer',330],['Final Breather','relief',240],['Outer Collapse','heavy',310],['Inner Collapse','pincer',340],['Last Stand','pincer',350]],
training:[
['Practice Traffic','mixed',6],['First Chase','pursuit',10],['Heavy Practice','heavy',14],['Recovery Lap','relief',8],['Mixed Traffic','mixed',18],['Pursuit Practice','pursuit',22],['Clearance','relief',12],['Heavy Traffic','heavy',26],['Final Practice','pincer',32],['Graduation','mixed',38]]
};
export const stageSchedules=Object.fromEntries(Object.entries(plans).map(([id,rows])=>[id,rows.map(([name,identity,population],minute)=>{const t=templates[identity],progress=minute/Math.max(1,rows.length-1);return {...t,name,identity,population,minute,interval:Math.max(.1,t.interval*(1-.65*progress)),batch:t.batch+Math.floor(progress*3),weights:{...t.weights}}})]));
export function stageWave(s,local){const rows=stageSchedules[s.rules.stage]||waves;return rows[Math.min(rows.length-1,Math.max(0,Math.floor(local/60)))]}
export const stageBosses={
'scrap-city':[[60,'elite'],[180,'elite'],[300,'warden'],[540,'warden'],[780,'elite'],[960,'warden'],[1200,'overlord'],[1440,'warden'],[1740,'warden']],
terminal:[[45,'elite'],[150,'elite'],[300,'overlord'],[480,'elite'],[660,'overlord'],[900,'overlord'],[1140,'warden'],[1380,'overlord'],[1740,'overlord']],
gridlock:[[45,'elite'],[120,'elite'],[240,'elite'],[300,'warden'],[480,'elite'],[660,'elite'],[840,'warden'],[1020,'elite'],[1200,'overlord'],[1440,'warden'],[1740,'overlord']],
training:[[120,'elite'],[300,'elite'],[540,'warden']],
final:[[45,'elite'],[120,'elite'],[240,'warden'],[300,'overlord'],[420,'warden'],[600,'overlord'],[780,'warden'],[960,'overlord'],[1140,'warden'],[1320,'overlord'],[1500,'warden'],[1740,'overlord']]
};
export function stageEvents(s,fallback){return stageBosses[s.rules.stage]?.map(([time,kind])=>({time,kind}))||fallback}
