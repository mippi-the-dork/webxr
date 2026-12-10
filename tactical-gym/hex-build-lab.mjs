// Sandbox only: configurations never modify expedition rewards or saved battles.
import {ENCOUNTERS,encounterState} from './hex-encounters.mjs';
import {MODIFIERS,AP_STONES,CLASSES,unitActions,actionSpec,validState} from './hex-combat.mjs';
const ids=['v','r','g'];
export function validateBuild(c){if(!c||!Object.hasOwn(ENCOUNTERS,c.encounter)||!Array.isArray(c.modifiers)||new Set(c.modifiers).size!==c.modifiers.length||!c.capacity||Object.keys(c.capacity).some(id=>!ids.includes(id)))return false;
 if(!c.modifiers.every(id=>Object.hasOwn(MODIFIERS,id)&&(!MODIFIERS[id].requires||c.modifiers.includes(MODIFIERS[id].requires))))return false;
 if(ids.some(id=>c.modifiers.filter(m=>MODIFIERS[m].unit===id&&MODIFIERS[m].job).length>1||c.modifiers.filter(m=>AP_STONES[m]?.unit===id).length>1))return false;
 return ids.every(id=>{const x=c.capacity[id]??{};return Object.keys(x).every(k=>['baseAP','reserveCapacity'].includes(k))&&Number.isInteger(x.baseAP??2)&&(x.baseAP??2)>=1&&(x.baseAP??2)<=4&&Number.isInteger(x.reserveCapacity??1)&&(x.reserveCapacity??1)>=0&&(x.reserveCapacity??1)<=2;});}
export function changeBuild(config,id,enabled){if(!Object.hasOwn(MODIFIERS,id))throw Error('Unknown modifier');const c=structuredClone(config),set=new Set(c.modifiers);
 function remove(m){set.delete(m);for(const x of [...set])if(MODIFIERS[x].requires===m)remove(x);}
 function add(m){const mod=MODIFIERS[m];if(mod.requires)add(mod.requires);if(AP_STONES[m])for(const x of [...set])if(x!==m&&AP_STONES[x]?.unit===mod.unit)remove(x);if(mod.job)for(const x of [...set])if(x!==m&&MODIFIERS[x].job&&MODIFIERS[x].unit===mod.unit)remove(x);set.add(m);}
 if(enabled)add(id);else remove(id);c.modifiers=[...set];if(!validateBuild(c))throw Error('Invalid build');return c;}
export function buildState(c){if(!validateBuild(c))throw Error('Invalid build');const s=encounterState(c.encounter,null,c.modifiers);for(const u of s.units.filter(u=>u.team==='player')){u.baseAP=c.capacity[u.id]?.baseAP??u.baseAP??2;u.reserveCapacity=c.capacity[u.id]?.reserveCapacity??u.reserveCapacity??1;u.ap=u.baseAP;u.reserve=0;}if(!validState(s))throw Error('Invalid test state');return s;}
export function buildSummary(c){const s=buildState(c);return s.units.filter(u=>u.team==='player').map(u=>({name:CLASSES[u.kind].name,actions:unitActions(s,u.id).map(a=>actionSpec(s,u.id,a).name),baseAP:u.baseAP,reserveCapacity:u.reserveCapacity}));}
