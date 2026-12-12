import {characterProfile} from './hex-character-motion.mjs';
// Presentation-only reactions derived from committed changes.
export function reactionPose(t,{fallen=false,drop=false,pushed=false}={}){t=Math.max(0,Math.min(1,t));return {lift:drop?Math.sin(Math.PI*t)*.16:0,tilt:fallen?Math.min(1,t*1.6)*1.35:pushed?Math.sin(Math.PI*t)*.24:Math.sin(Math.PI*t)*.13,scale:fallen?Math.max(.02,1-Math.max(0,t-.65)/.35):1};}
export function actorPose(t,family){t=Math.max(0,Math.min(1,t));const pulse=Math.sin(Math.PI*t);return {lift:['rise','sink','mud','rune','heal','shield'].includes(family)?pulse*.11:0,lean:['arrow','heavyArrow','volley','pin','flare','stone'].includes(family)?-pulse*.12:0,scale:1+pulse*(family==='heavyArrow'?.07:.025)};}

 // Reactions use actual committed damage relative to maximum health, not a new combat rule.
 export function hitReaction(t,{kind,amount=1,maxHP=10,fallen=false,drop=false,pushed=false,guarded=false}={}){
 t=Math.max(0,Math.min(1,t));const p=characterProfile(kind),severity=Math.min(1,Math.max(0,amount/Math.max(1,maxHP)*2)),strength=(.55+.45*severity)/p.weight*(guarded?.65:1);
 if(fallen){const fall=Math.min(1,t/.62),ease=fall*fall*(3-2*fall);return {recoil:0,tilt:1.45*ease,lift:drop?.20*Math.sin(Math.PI*t):0,scale:Math.max(.02,1-Math.max(0,t-.58)/.42),squash:1,weapon:.35*ease};}
 if(t===0||t===1)return {recoil:0,tilt:0,lift:0,scale:1,squash:1,weapon:0};
 const pulse=t<.22?Math.sin(t/.22*Math.PI/2):Math.pow(1-(t-.22)/.78,2),settle=t>.38?Math.sin((t-.38)/.62*Math.PI)*.16:0;
 return {recoil:pushed?0:.12*strength*pulse,tilt:(pushed?.26:.19)*strength*(pulse-settle),lift:drop?.13*Math.sin(Math.PI*t):0,scale:1,squash:1-.065*strength*pulse,weapon:.15*strength*(pulse-settle)};
 }
 export function hitDirection(from,to,fallback=[1,0]){let dx=to[0]-from[0],dz=to[1]-from[1];if(Math.hypot(dx,dz)<1e-6){[dx,dz]=fallback;}const length=Math.hypot(dx,dz)||1;return {x:dx/length,z:dz/length};}
 export function flatHitFrames(options,direction){return [0,.22,.45,.72,1].map(t=>{const q=hitReaction(t,options);return {offset:t,transform:'translate('+(direction.x*q.recoil*55)+'px,'+(direction.z*q.recoil*55)+'px) rotate('+(direction.x*q.tilt*57.3)+'deg) scale(1,'+q.squash+')'};});}
