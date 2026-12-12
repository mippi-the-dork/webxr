import {weaponDesigns,weaponArt} from './weapon-art.mjs';
// Local chassis fittings; no gameplay dimensions are modified.
export function fittings(c){const p=[];for(const side of [-1,1]){p.push({role:'head',x:side*c.width*.31,y:c.bodyY,z:c.length*.505,w:c.width*.22,h:c.height*.32,l:.07});p.push({role:'tail',x:side*c.width*.32,y:c.bodyY,z:-c.length*.505,w:c.width*.19,h:c.height*.28,l:.07})}for(const side of [-1,1])p.push({role:'bumper',x:0,y:c.bodyY-c.height*.33,z:side*c.length*.51,w:c.width*.94,h:.12,l:.14});return p}
export function mountFor(behavior){return (weaponDesigns[behavior]||weaponDesigns.gun).slice(0,3)}

// Secondary visible chassis details, sized from the existing chassis.
export function armorFittings(c){const parts=[{x:0,y:c.bodyY+.06,z:c.length*.515,w:c.width*.62,h:c.height*.32,l:.09,role:'grille'},{x:0,y:c.cabinY+c.cabinHeight*.5,z:c.cabinZ,w:c.cabinWidth*.94,h:.065,l:c.cabinLength*.88,role:'roof'}];for(const side of [-1,1]){parts.push({x:side*c.width*.49,y:c.bodyY-.04,z:0,w:.12,h:c.height*.42,l:c.length*.72,role:'armor'});parts.push({x:side*c.width*.32,y:c.bodyY-c.height*.2,z:-c.length*.54,w:.15,h:.14,l:.24,role:'exhaust'})}return parts}
export function weaponParts(behavior,advanced=false){return weaponArt(behavior,advanced)}
