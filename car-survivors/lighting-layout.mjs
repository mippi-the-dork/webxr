import {presentationYaw} from './road-visual-yaw.mjs';
import {chassis} from './chassis.mjs';
import {fittings} from './miniature.mjs';
import {radialPoint} from './scenery.mjs';
// Shared local-to-world convention: local +Z is forward, +X is right.
export function vehiclePoint(e,x,y,z,yaw=e.yaw||0){const size=e.size||1,c=Math.cos(yaw),s=Math.sin(yaw);return {x:e.x+size*(x*c+z*s),y:size*y,z:e.z+size*(-x*s+z*c)}}
export function headlightLayout(e){const c=chassis(e.chassisId,e.kind);return fittings(c).filter(p=>p.role==='head').map(p=>{const yaw=presentationYaw(e),start=vehiclePoint(e,p.x,p.y,p.z+p.l*.5,yaw);return {start,yaw,length:7.5,width:2.7,dx:Math.sin(yaw),dz:Math.cos(yaw)}})}
export function lampFixture(p){return {...radialPoint(p.angle,p.radius-.85,0),y:3.035,angle:p.angle}}
export function closestFixtures(fixtures,p,count=4){return [...fixtures].sort((a,b)=>(a.x-p.x)**2+(a.z-p.z)**2-((b.x-p.x)**2+(b.z-p.z)**2)).slice(0,count)}
