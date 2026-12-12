import {chassis} from './chassis.mjs';
// Mass is relative to Outlaw, not a real-world weight. Nitro modifiers stack with equipment.
const families={muscle:[1,0,0,0,0],van:[1.25,15,.05,-.05,-.05],monster:[1.65,20,-.1,-.05,.05],bus:[2.1,30,-.15,-.1,-.05],tank:[2.5,25,-.2,-.1,-.1],bike:[.48,-20,.25,.2,.08],buggy:[.7,-5,.15,.1,.05],truck:[1.9,20,-.1,-.08,-.05],limo:[1.4,10,0,0,0],racer:[.8,-5,.1,.1,.15],utility:[1.3,5,.05,0,-.1],hover:[.65,10,.2,.15,.1]};
const special={roadkill:[1.8,20,-.1,0,.05],backfire:[.8,10,.05,.15,.15],'hell-rider':[.48,-15,.25,.2,.1],dragster:[.9,15,-.15,-.1,.3],steamroller:[2.8,20,-.2,-.1,-.15],'armored-locomotive':[3.2,40,-.2,-.1,0]};
export function traits(id,kind){const [mass,nitroCapacity,nitroEfficiency,nitroRecharge,boostPower]=special[id]||families[chassis(id,kind).family];return {mass,nitroCapacity,nitroEfficiency,nitroRecharge,boostPower}}
const ignition={muscle:[0,0],van:[.5,.15],monster:[1,.35],bus:[1.5,.55],tank:[1.5,.65],bike:[-1,-.35],buggy:[-.75,-.25],truck:[1,.4],limo:[.5,.2],racer:[-1,-.3],utility:[.75,.15],hover:[-.5,-.45]};
const ignitionOverrides={outlaw:[0,0],roadkill:[1,.3],'last-call':[.25,.05],backfire:[-.5,-.15],'hell-rider':[-1,-.35]};
export function ignitionTraits(id){const [shutdownDelay,crankDuration]=ignitionOverrides[id]||ignition[chassis(id).family];return {shutdownDelay,crankDuration}}
export function traitBonuses(id){const {mass,...bonus}=traits(id);return {...bonus,...ignitionTraits(id)}}
