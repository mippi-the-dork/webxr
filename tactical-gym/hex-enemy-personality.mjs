// Cosmetic role profiles. No AI prediction, RNG, movement or timing changes.
const roles={titan:[.48,.55,1.55,.55,.75],hunter:[1.35,1.3,.85,1.35,1.15],sentinel:[.32,.35,1.25,.35,.8],skirmisher:[1.4,1.25,.7,1.35,1.2],warden:[.55,.65,1.35,.55,1],oracle:[.8,.85,.85,.9,1.4],breaker:[.75,.9,1.6,.8,1]};
export function enemyPersonality(role){const [tempo,sway,force,step,cast]=roles[role]??[1,1,1,1,1];return {tempo,sway,force,step,cast};}
export function enemyIdlePose(role,seconds,index=0){const p=enemyPersonality(role),phase=seconds*1.5*p.tempo+index*.73;return {rx:Math.sin(phase)*.022*p.sway,rz:Math.cos(phase*.83)*.028*p.sway,bodyX:Math.sin(phase*.5)*.018*p.sway,bodyZ:Math.cos(phase*.64)*.014*p.sway};}
export function enemyActionAccent(pose,role,family){const p=enemyPersonality(role),magic=['rise','sink','mud','rune','heal','shield','stone'].includes(family),force=magic?p.cast:p.force;return {...pose,lift:pose.lift*(magic?p.cast:p.step),lean:pose.lean*force,roll:pose.roll*p.sway,weapon:pose.weapon*force,scale:1+(pose.scale-1)*force};}
export function enemyWalkAccent(pose,role,style){if(style!=='walk')return pose;const p=enemyPersonality(role);return {...pose,lift:pose.lift*p.step,lean:pose.lean*p.force,roll:pose.roll*p.sway,scaleY:1+(pose.scaleY-1)*p.force};}
export function enemyActionLabel(name,actionName,wait=false){return name+' · '+(wait?'Holds position':actionName);}
