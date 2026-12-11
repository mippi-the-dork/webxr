// Weapon motion is local to the miniature; facing and combat coordinates stay authoritative.
export function weaponPose(family,t,impact=.5){
 t=Math.max(0,Math.min(1,t));impact=Math.max(.1,Math.min(.9,impact));
 if(t===0||t===1)return {x:0,y:0,z:0,rx:0,ry:0,rz:0};
 const prep=t<impact,phase=prep?t/impact:(t-impact)/(1-impact),s=prep?Math.sin(phase*Math.PI/2):Math.cos(phase*Math.PI/2),wind=prep?Math.sin(phase*Math.PI):0;
 const zero={x:0,y:0,z:0,rx:0,ry:0,rz:0};
 if(['slash','sweep'].includes(family))return {...zero,rx:-.5*wind,ry:(family==='sweep'?1.5:1.05)*s,rz:-.6*s};
 if(family==='thrust'||family==='hook')return {...zero,z:-.20*s,rx:-.4*s};
 if(family==='bash'||family==='shield')return {...zero,z:-.16*s,x:-.04*s,ry:.16*s};
 if(['arrow','heavyArrow','volley','pin','flare'].includes(family))return {...zero,z:.10*wind,rx:-.34*s,y:.08*s};
 if(['rise','sink','mud','rune','heal','stone'].includes(family))return {...zero,y:.16*s,rx:.24*s,rz:.15*wind};
 return zero;
}
export function weaponSlot(family){return ['bash','shield'].includes(family)?'shield':['arrow','heavyArrow','volley','pin','flare'].includes(family)?'bow':['rise','sink','mud','rune','heal','stone'].includes(family)?'staff':['slash','sweep','thrust','hook'].includes(family)?'blade':null;}
