import {bodyKit,kitColors} from './combat-body.mjs';
import {specialists} from './enemy-data.mjs';
// Visual-only dimensions, independent of gameplay collision and stats.
const families={
muscle:[1.55,.52,2.8,.95,.43,1.05,0,.80,.88,.30,.36,.62],
van:[1.7,.78,2.85,1.42,.78,1.85,-.18,.87,.90,.29,.36,.62],
monster:[1.65,.58,2.6,1.15,.55,1.1,.05,1.05,.88,.48,.55,.91],
bus:[1.68,.75,3.5,1.43,.82,2.9,0,.86,1.22,.30,.38,.65],
tank:[1.9,.72,2.8,1.35,.35,1.4,0,.88,.95,.26,.55,.95],
bike:[.57,.45,2.25,.44,.45,.7,-.1,0,.78,.35,.31,.70],
buggy:[1.3,.38,2.45,.8,.55,.86,0,.82,.83,.35,.4,.70],
truck:[1.7,.72,3.2,1.35,.8,1.0,.85,.9,1.05,.32,.42,.70],
limo:[1.5,.5,3.6,1.18,.48,2.3,-.15,.8,1.22,.28,.34,.6],
racer:[1.45,.34,2.9,.75,.32,.85,-.32,.81,.95,.25,.4,.65],
utility:[1.55,.65,2.35,1.08,.75,.9,-.2,.84,.76,.31,.43,.65],
hover:[1.85,.35,2.35,1.05,.42,1.1,0,.78,.76,.21,.45,.62]
};
const assignments={
outlaw:'muscle','brain-freeze':'van',roadkill:'monster','last-call':'muscle',flatline:'van',undertaker:'limo',backfire:'racer','dumpster-fire':'truck',wrecker:'truck',detention:'bus',overkill:'tank',jackpot:'limo','fast-food':'van',buzzkill:'buggy','short-circuit':'racer','hot-water':'truck','hell-rider':'bike',gridlock:'tank',payload:'van','delivery-doom':'truck',taxi:'muscle',steamroller:'utility',tractor:'utility','fuel-tanker':'truck',forklift:'utility','golf-cart':'buggy',snowplow:'truck','party-bus':'bus','street-sweeper':'utility','personnel-carrier':'tank','news-van':'van','combine-harvester':'utility','camper-van':'van','three-wheeler':'bike','monster-limousine':'limo','mobile-crane':'truck','logging-truck':'truck','lunar-rover':'buggy','armored-locomotive':'tank',dragster:'racer','formula-car':'racer','derby-car':'muscle','luxury-suv':'monster','mail-truck':'van','radar-station':'truck','cement-mixer':'truck','experimental-prototype':'racer','remote-controlled-car':'buggy','alien-hover-vehicle':'hover','junkyard-war-rig':'truck'};
export function chassis(id,kind){const family=assignments[id]||specialists[kind]?.family||({bike:'bike',truck:'truck',boss:'truck',interceptor:'racer',elite:'monster'}[kind]||'muscle');const [width,height,length,cabinWidth,cabinHeight,cabinLength,cabinZ,axleX,axleZ,wheelY,wheelWidth,wheelLength]=families[family];return {family,width,height,length,cabinWidth,cabinHeight,cabinLength,cabinZ,axleX,axleZ,wheelY,wheelWidth,wheelLength,bodyY:wheelY+.25,cabinY:wheelY+.25+height/2+cabinHeight/2}}
export function parts(id,kind){const c=chassis(id,kind),p=[{role:'paint',x:0,y:c.bodyY,z:0,w:c.width,h:c.height,l:c.length},{role:'glass',x:0,y:c.cabinY,z:c.cabinZ,w:c.cabinWidth,h:c.cabinHeight,l:c.cabinLength}];for(const x of c.family==='hover'?[]:c.family==='bike'?[0]:[-c.axleX,c.axleX])for(const z of [-c.axleZ,c.axleZ])p.push({role:'rubber',x,y:c.wheelY,z,w:c.wheelWidth,h:c.wheelY*2,l:c.wheelLength});return [...p,...bodyKit(c)]}
export function portrait(v){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 120 84');svg.setAttribute('width','500');svg.setAttribute('height','350');svg.setAttribute('aria-hidden','true');const color='#'+v.color.toString(16).padStart(6,'0'),project=(x,y,z)=>[60+18*(x-z*.65),47+8*(x+z*.65)-23*y];const poly=(points,fill)=>{const q=document.createElementNS(ns,'polygon');q.setAttribute('points',points.map(a=>project(...a).join(',')).join(' '));q.setAttribute('fill',fill);q.setAttribute('stroke','#1a211e');q.setAttribute('stroke-width','.7');svg.append(q)};const colors={paint:color,glass:'#7596a0',rubber:'#222725'};for(const p of parts(v.id).sort((a,b)=>a.y-b.y||b.z-a.z)){const x=p.x-p.w/2,X=p.x+p.w/2,y=p.y-p.h/2,Y=p.y+p.h/2,z=p.z-p.l/2,Z=p.z+p.l/2,c=colors[p.role]||'#'+(kitColors[p.role]||0x555158).toString(16).padStart(6,'0');poly([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],c);poly([[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]],c);poly([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]],c)}return svg}
export function bonusLabel(k,n){const names={hp:'Durability',speed:'Speed',armor:'Armor',recovery:'Auto Repair',firepower:'Firepower',area:'Area',velocity:'Velocity',duration:'Duration',amount:'Amount',cooldown:'Cooldown',luck:'Luck',growth:'XP Gain',greed:'Scrap Gain',threat:'Threat',magnet:'Pickup Radius'};const flat=['armor','recovery','amount'].includes(k);return (n>0?'+':'')+(flat?n:Math.round(n*100)+'%')+' '+(names[k]||k)}
