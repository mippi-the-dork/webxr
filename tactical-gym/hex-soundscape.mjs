// A quiet extra equipment accent, distinct from the primary action sound.
export function equipmentAccent(kind,action){if(['move','reposition','dash','leap'].includes(action))return ['vanguard','bulwark','pikeman','geomguard'].includes(kind)?'armorStep':['ranger','marksman','assassin','saboteur'].includes(kind)?'leatherStep':['geomancer','shaper','medic'].includes(kind)?'staffStep':null;return null;}
export function ambienceProfile(tiles){const water=tiles.filter(t=>t.surface==='water').length;return {frequency:water?430:230,level:water?.018:.009};}
