export const START_RADIUS=6,STALL_DELAY=5,CRANK_TIME=1.15;
export function engineState(s,input,dt){const moving=Math.hypot(input.x,input.y)>.05;if(!s.started){s.engine='running';return true}if(s.engine==='off'&&moving){s.engine='cranking';s.crank=s.stats?.crankDuration??CRANK_TIME}if(s.engine==='cranking'){s.crank=Math.max(0,s.crank-dt);if(!s.crank){s.engine='running';s.slowTime=0}else return false}if(s.engine==='off')return false;if((s.p.velocity||0)<2)s.slowTime=(s.slowTime||0)+dt;else s.slowTime=0;if(s.slowTime>=(s.stats?.shutdownDelay??STALL_DELAY)){s.engine='off';return false}return true}
export function startGate(s){if(s.started)return true;if(Math.hypot(s.p.x-s.startPoint.x,s.p.z-s.startPoint.z)>=START_RADIUS){s.started=true;s.slowTime=0;return true}return false}
export function cameraTarget(p,a){return p.x*Math.cos(a)+p.z*Math.sin(a)}
export function cameraDistance(speed){return 29+Math.min(1,Math.max(0,speed||0)/24)*12}
export function smoothValue(a,b,dt,rate=5){return a+(b-a)*(1-Math.exp(-dt*rate))}
