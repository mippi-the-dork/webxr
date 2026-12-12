// Class-specific cosmetic motion; tile position, facing and timing remain authoritative.
const profiles={vanguard:[.7,1.15,.8,.8,1.1,.85],bulwark:[.55,1.25,.65,.6,1.18,.75],pikeman:[.85,1.1,.9,.75,1.15,1.05],geomguard:[.45,1.3,.5,.7,1.2,.65],ranger:[1.1,.8,1.15,1.1,.85,1.05],marksman:[.8,.75,.9,.8,.85,.8],geomancer:[.85,.65,.9,1.3,.7,1.15],shaper:[.65,.9,.8,1.15,.9,.95],medic:[.85,.7,.8,1.05,.7,.85],assassin:[1.25,1.05,1.3,.8,.8,1.25],saboteur:[1.05,.85,1.2,.9,.85,1.1],bombardier:[.7,1.15,.75,1,.95,.85]};
const neutral={lift:0,lean:0,roll:0,scale:1,weapon:0};
export function characterProfile(kind){const [agility,weight,sway,cast,brace,tempo]=profiles[kind]??[1,1,1,1,1,1];return {agility,weight,sway,cast,brace,tempo};}
export function characterActionPose(kind,family,t,impact=.5){
 t=Math.max(0,Math.min(1,t));impact=Math.max(.1,Math.min(.9,impact));if(t===0||t===1)return {...neutral};
 const p=characterProfile(kind),prep=t<impact,phase=prep?t/impact:(t-impact)/(1-impact),envelope=prep?Math.sin(phase*Math.PI/2):Math.cos(phase*Math.PI/2),wind=prep?Math.sin(phase*Math.PI):0,recover=prep?0:Math.sin(phase*Math.PI),melee=['slash','sweep','thrust','hook','bash'].includes(family),ranged=['arrow','heavyArrow','volley','pin','flare','stone'].includes(family),magic=['rise','sink','mud','rune','heal','shield'].includes(family);
 if(melee)return {lift:wind*.025*p.agility,lean:-wind*.10*p.brace+envelope*.075*p.weight,roll:wind*.075*p.sway,scale:1-.035*wind*p.weight,weapon:wind*.08*p.agility};
 if(ranged)return {lift:0,lean:-envelope*.10*p.brace+recover*.025,roll:wind*.035*p.sway,scale:1+.025*envelope*p.weight,weapon:wind*.06*p.tempo};
 if(magic)return {lift:envelope*.085*p.cast,lean:-wind*.065*p.cast,roll:wind*.035*p.sway,scale:1+.025*envelope*p.cast,weapon:wind*.10*p.cast};
 return {...neutral};
}
export function characterWalkPose(pose,kind,style){if(style!=='walk')return pose;const p=characterProfile(kind);return {...pose,lift:pose.lift*p.agility,lean:pose.lean*p.weight,roll:pose.roll*p.sway,scaleY:1+(pose.scaleY-1)*p.weight};}
export function idleEquipmentPose(kind,seconds,index=0){const p=characterProfile(kind),phase=seconds*1.4*p.tempo+index*.73;return {rx:Math.sin(phase)*.018*p.sway,rz:Math.cos(phase)*.024*p.sway};}
