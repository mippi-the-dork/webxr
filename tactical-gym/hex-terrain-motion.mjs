// Presentation only: the committed terrain height and collision state remain authoritative.
const clamp=t=>Math.max(0,Math.min(1,t));
export function terrainTransformPose(progress,descending=false){const p=clamp(progress),travel=descending?p*p*(3-2*p):1-Math.pow(1-p,3),settle=Math.sin(Math.PI*p)*Math.sin(Math.PI*p)*(descending?.5:1);return {travel,settle};}
const profiles={rise:[.36,.58,.9,'chunk'],sink:[.45,.22,.8,'chunk'],collapse:[.64,.52,1,'brick'],build:[.45,.48,.8,'brick'],splash:[.68,.42,1.2,'drop'],mud:[.40,.12,.9,'clod'],grass:[.32,.24,.75,'leaf'],surface:[.38,.18,.8,'chunk']};
export function terrainFragmentProfile(kind){const [spread,height,ring,shape]=profiles[kind]??[.38,.23,.85,'chunk'];return {spread,height,ring,shape};}
export function terrainFragmentPose(kind,t,i=0,count=6){t=clamp(t);const p=terrainFragmentProfile(kind),a=i/Math.max(1,count)*Math.PI*2+.23,variation=.8+(i%3)*.2,build=kind==='build',sink=kind==='sink',collapse=kind==='collapse',radius=build?.13+p.spread*(1-t):sink?.12+p.spread*(1-t):.10+p.spread*t,arc=4*t*(1-t),y=collapse?.48*(1-t)+arc*p.height*variation:build?(.35*(1-t)+arc*p.height*.6):sink?arc*p.height*variation-.06*t:arc*p.height*variation;return {x:Math.cos(a)*radius,z:Math.sin(a)*radius,y,scale:Math.max(0,(1-t)*(kind==='collapse'?1.2:1)),ring:.8+t*p.ring,rx:t*(i%2?3:-3),ry:a+t*2,rz:t*(i%3-1)*4};}
export function terrainEffectOrigin(effect,beforeHeight,afterHeight){return ['collapse','sink'].includes(effect)?beforeHeight:afterHeight;}
export function surfaceReveal(progress){const p=clamp(progress);return 1-p*p*(3-2*p);}
