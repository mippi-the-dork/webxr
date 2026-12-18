import {enemyEquipment,enemyCue,enemySignalColor} from './enemy-art.mjs';
import {enemyColor,specialists} from './enemy-data.mjs';
import {chassis,parts} from './chassis.mjs';
import {kitColors} from './combat-body.mjs';
export const enemyGuide=[
 ['car','Street Traffic','Ordinary pursuit. Keep moving and use your weapons.'],
 ['bike','Motorcycle','Fast, light pursuit. Vulnerable to ramming.'],
 ['truck','Heavy Truck','Slow, heavy traffic. Avoid sustained contact.'],
 ['interceptor','Interceptor','Blue fins. Cuts ahead along a feasible road route.'],
 ['armored',specialists.armored.name,'Armored nose and side plates. Resists damage and ramming.'],
 ['charger',specialists.charger.name,'Twin orange boosters. Sidestep the announced charge lane, then attack during its slow recovery.'],
 ['repairer',specialists.repairer.name,'Green roof cross. Repairs nearby injured allies, so prioritize it.'],
 ['jammer',specialists.jammer.name,'Purple radar rack. Leave its warning ring before the Nitro-disabling pulse.'],
 ['bomber',specialists.bomber.name,'Paired amber explosive packs. Escape the blast ring during its fuse.'],
 ['elite','Elite','Heavy purple vehicle. Drops a reward crate.'],
 ['warden',specialists.warden.name,'Single mortar and side blast packs. Move across the staggered forward bombardment; avoid the close blast ring.'],
 ['overlord',specialists.overlord.name,'Triple launcher and red bumper. Dodge the three staggered missile lanes and committed charge.'],
 ['boss','Heavy Artillery','Twin mortar tubes bracket your route. Hold the clear center lane through the first pair, then move into a cleared lane before the center impact.']
];
// Top-down equipment preview uses the gameplay geometry, not an unrelated icon.
export function enemyGuideParts(kind){
 const kit=enemyEquipment(kind),e={kind,hp:1},colors={paint:enemyColor(e),glass:0x344b55,rubber:0x202423};
 const base=parts(null,kind).filter(p=>!kit||colors[p.role]!==undefined).sort((a,b)=>Number(b.role==='rubber')-Number(a.role==='rubber')).map(p=>({...p,color:colors[p.role]??kitColors[p.role]}));
 return [...base,...(kit?.parts||[]),...(kit?.signals||[]).map(p=>({...p,color:enemySignalColor(p,enemyCue(e))}))];
}
export function renderEnemyGuide(){
 const panel=document.createElement('details');panel.className='enemy-guide';
 const summary=document.createElement('summary');summary.textContent='Enemy field guide';panel.append(summary);
 const list=document.createElement('div');list.className='enemy-guide-list';
 for(const [kind,name,description] of enemyGuide){
  const row=document.createElement('div');row.className='enemy-guide-row';
  const canvas=document.createElement('canvas');canvas.width=144;canvas.height=120;canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d'),c=chassis(null,kind),scale=Math.min(26,99/c.length,110/c.width);
  for(const p of enemyGuideParts(kind)){ctx.fillStyle='#'+p.color.toString(16).padStart(6,'0');ctx.fillRect(72+(p.x-p.w/2)*scale,60+(-p.z-p.l/2)*scale,p.w*scale,p.l*scale)}
  const text=document.createElement('div'),title=document.createElement('strong'),desc=document.createElement('p');
  title.textContent=name;desc.textContent=description;text.append(title,desc);row.append(canvas,text);list.append(row);
 }
 panel.append(list);return panel;
}
