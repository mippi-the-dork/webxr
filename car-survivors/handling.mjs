import {chassis} from './chassis.mjs';
import {DRIVING} from './tuning.mjs';
// Multipliers relative to the baseline Outlaw. Speed bonuses remain separate in stats.mjs.
const families={muscle:[1,1,1,1],van:[.78,.85,.9,.78],monster:[.85,.9,.75,.8],bus:[.52,.75,.64,.57],tank:[.58,.7,.85,.65],bike:[1.4,1.1,1.25,1.32],buggy:[1.25,1.02,1.2,1.25],truck:[.65,.82,.72,.7],limo:[.76,.92,.8,.72],racer:[1.28,1.12,1.12,1.1],utility:[.82,.78,1.15,1.05],hover:[1.15,1.05,.85,1.2]};
const overrides={outlaw:[1,1,1,1],roadkill:[.8,.88,.85,.75],'last-call':[.95,1.02,1.15,.95],backfire:[1.25,1.08,1.05,1.12],'hell-rider':[1.45,1.05,1.3,1.4],dragster:[1.65,1.18,.72,.62],'formula-car':[1.35,1.15,1.35,1.28],steamroller:[.42,.72,.9,.48],forklift:[.78,.75,1.25,1.3],'remote-controlled-car':[1.6,1.05,1.4,1.5],'armored-locomotive':[.4,.9,.55,.45]};
export function handling(id,kind){const [acceleration,topSpeed,braking,turning]=overrides[id]||families[chassis(id,kind).family];return {acceleration,topSpeed,braking,turning}}
export const DRIVE_ACCELERATION=DRIVING.baseAcceleration, DRIVE_BRAKING=DRIVING.baseBraking, DRIVE_TURNING=DRIVING.baseTurning;
export function handlingValues(vehicle,garage={}){const h=handling(vehicle?.id);return {acceleration:DRIVE_ACCELERATION*h.acceleration*(1+(garage.acceleration||0)+(vehicle?.bonus?.acceleration||0)),topSpeed:DRIVING.baseTopSpeed*h.topSpeed*(1+(vehicle?.bonus?.speed||0)+(garage.speed||0)),braking:DRIVE_BRAKING*h.braking*(1+(garage.braking||0)+(vehicle?.bonus?.braking||0)),turning:DRIVE_TURNING*h.turning*(1+(garage.turning||0)+(vehicle?.bonus?.turning||0))}}
export function approach(value,target,rate,dt){return value+Math.max(-rate*dt,Math.min(rate*dt,target-value))}
