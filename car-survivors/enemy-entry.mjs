import {trackPoint,trackCoords} from './track.mjs';
import {viewFor,visible} from './visibility.mjs';
import {roadBlocked} from './road-obstacles.mjs';
export const ENTRY_CAP=12;
export function garageAngle(i){return (i*8+.5)*Math.PI*2/96}
export function garageEntry(s,side,view=viewFor(s.p,s.view)){if(s.enemies.filter(e=>e.entry).length>=ENTRY_CAP)return null;const a=trackCoords(s.p.x,s.p.z).a;for(let j=0;j<12;j++){const g=garageAngle(j),delta=Math.atan2(Math.sin(g-a),Math.cos(g-a));if(delta*side<0||Math.abs(delta)>.5||Math.abs(delta)<.10)continue;const p=trackPoint(g,124),end=trackPoint(g,114);if(visible(view,p.x,p.z,48)||Math.hypot(end.x-s.p.x,end.z-s.p.z)<24||roadBlocked(end,s.roadObstacles,2))continue;return {...p,entry:{a:g,r:124}}}return null}
export function advanceEntry(e,dt){if(!e.entry)return false;const q=e.entry;q.r=Math.max(114,q.r-10*dt);const p=trackPoint(q.a,q.r);e.yaw=Math.atan2(p.x-e.x,p.z-e.z);Object.assign(e,p);if(q.r<=114){delete e.entry;e.headingReady=false;e.velocity=0}return true}
