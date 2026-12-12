export const VEHICLE_SCALE=.72,WEAPON_SCALE=.88,NITRO_MAX=100;
export function boost(s,input,dt){const moving=Math.hypot(input.x,input.y)>.05;const active=!!input.boost&&moving&&s.nitro>0&&!s.nitroLocked;s.boosting=active;if(active){s.nitro=Math.max(0,s.nitro-24*dt);s.nitroDelay=1.5;if(s.nitro===0)s.nitroLocked=true}else{s.nitroDelay=Math.max(0,(s.nitroDelay||0)-dt);if(!s.nitroDelay)s.nitro=Math.min(100,s.nitro+12*dt);if(!input.boost&&s.nitro>=10)s.nitroLocked=false}return active?1.65:1}
export function easeAngle(a,b,dt){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-dt*8))}
