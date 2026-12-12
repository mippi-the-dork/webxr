// Presentation-only selection of aiming and light sources.
export function playerMarker(p){return Math.max(1.15,(p.size||1)*1.65)}
export function weaponYaw(behavior,heading,fx){if(behavior==='rear')return heading+Math.PI;if(!['gun','rocket','scatter','ricochet','saw','cryo','tesla','seeker','broadside','harpoon','mark','chain'].includes(behavior))return heading;for(let i=fx.length-1;i>=0;i--){const q=fx[i];if(q.kind===behavior&&Number.isFinite(q.angle)&&(q.shape==='line'||q.shape==='beam'))return Math.PI/2-q.angle}return heading}
export function fuelLights(zones,p,count=3){return zones.filter(z=>z.kind==='fuel'&&z.life>0).sort((a,b)=>(a.x-p.x)**2+(a.z-p.z)**2-((b.x-p.x)**2+(b.z-p.z)**2)).slice(0,count)}
