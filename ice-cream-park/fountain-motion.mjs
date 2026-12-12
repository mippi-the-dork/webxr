// Ambient fountain samples, independent of production. All dimensions are tile units.
export const FOUNTAIN_DROPLETS=12;
export const FOUNTAIN_RIPPLES=2;
const wrap=n=>((n%1)+1)%1;
export function fountainDrop(clock,index,seed=0){
 const arm=Math.floor(index/3),u=wrap(clock*.74+(index%3)/3+arm*.11+seed*.137);
 const angle=arm*Math.PI/2+.12*Math.sin(seed+arm),r=.095+.205*u;
 // Launch from the upper bowl, arch outward and land inside the lower basin.
 const y=.79+.23*u-.735*u*u;
 const speedY=.23-1.47*u,tilt=-Math.atan2(.205,Math.abs(speedY)+.08);
 const size=.65+.35*Math.sin(Math.PI*u);
 return {x:Math.cos(angle)*r,y,z:Math.sin(angle)*r,angle,tilt:tilt*(speedY<0?1:-1),width:.62*size,height:(1.05+.75*Math.abs(speedY))*size};
}
export function fountainRipple(clock,index,seed=0){
 const u=wrap(clock*.44+index/FOUNTAIN_RIPPLES+seed*.137);
 return {radius:.12+.195*u,alpha:.27*Math.sin(Math.PI*u)*(1-.30*u)};
}
