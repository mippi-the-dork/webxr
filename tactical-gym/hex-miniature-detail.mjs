// Cosmetic sculpt details, shared by the procedural miniatures and their previews.
const heavy=new Set(['vanguard','bulwark','pikeman','geomguard']),scout=new Set(['ranger','marksman','assassin','saboteur']);
export function miniatureDetail(kind){return heavy.has(kind)?{family:'armor',trim:0x87999a,boots:0x65777b}:scout.has(kind)?{family:'scout',trim:0xb69a69,boots:0x554332}:{family:'caster',trim:0xd9c6a0,boots:0x554332};}
export function equipmentDetail(kind){return ({vanguard:'roundShield',bulwark:'towerShield',ranger:'bow',marksman:'crossbow',geomancer:'crystalStaff',shaper:'crystalStaff',medic:'mendingStaff',pikeman:'pike',geomguard:'hammer',assassin:'daggers',saboteur:'crossbow',bombardier:'bomb'})[kind]??'none';}
