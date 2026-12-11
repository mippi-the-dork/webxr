import {unitName} from './hex-combat.mjs';
export const ENEMY_TACTICS={
 bulwark:['Frontline pressure','Prefers vulnerable targets and damaging shoves. Frontal armor reduces direct damage.','Attack from the side or rear; avoid exposed ledges and collision lines.'],
 marksman:['Ranged pressure','Looks for firing lines and approaches from higher ground.','Break line of sight, change elevation or close the distance.'],
 shaper:['Terrain disruption','Prefers lowering occupied tiles of vulnerable heroes.','Spread out and avoid relying on a single raised position.'],
 medic:['Enemy sustain','Prioritizes healing wounded allies when possible.','Focus damage or isolate the Mender from its allies.'],
 assassin:['Mobile attacker','Leaps toward reachable adjacent attack positions.','Avoid isolating wounded heroes; account for leaps over obstacles.'],
 pikeman:['Extended melee','Uses Lunge against targets within two hexes.','Stay outside its reach or interrupt the approach.'],
 saboteur:['Movement disruption','Uses Pinning Shot and repositioning.','Avoid exposed firing lines and plan around muddy terrain.'],
 bombardier:['Area damage','Prefers Volley targets with nearby heroes at the same elevation.','Separate heroes or vary their elevation.'],
 geomguard:['Height defense','Raises its own position near threats, then attacks.','Lower its position or attack from favorable elevation.']
};
export function enemyIntel(u){const [identity,behavior,counter]=ENEMY_TACTICS[u.kind]??['Combatant','Approaches reachable targets.','Inspect its available abilities.'];return {name:unitName(u),identity,behavior,counter,role:u.role??null};}
