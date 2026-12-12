// Camera-only timing. No simulation or persistent settings changes.
export const IDLE_ORBIT_DELAY=5000,IDLE_ORBIT_SPEED=Math.PI/90; // 2 degrees per second
export function idleOrbitDelta(now,lastFrame,lastInteraction,allowed){
 if(!allowed||now<=lastInteraction+IDLE_ORBIT_DELAY)return 0;
 return Math.max(0,Math.min(100,now-Math.max(lastFrame,lastInteraction+IDLE_ORBIT_DELAY)))*IDLE_ORBIT_SPEED/1000;
}
