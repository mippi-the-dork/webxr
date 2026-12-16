// Ring-specific combat geometry retained for historical regression fixtures.
import {constrain,inside,trackOffset,normal} from './track.mjs';
export const legacyCombatPoint=(x,z,margin)=>constrain(x,z,margin);
export const legacyCombatInside=(x,z)=>inside(x,z,0);
export function advanceLegacyRicochet(b,dt,inner,outer){
 b.x+=b.vx*dt;b.z+=b.vz*dt;const contacts=[];
 const r=trackOffset(b.x,b.z);
 if(r<inner||r>outer){const n=normal(Math.atan2(b.z,b.x),r<inner?inner:outer),nx=n.x,nz=n.z,d=b.vx*nx+b.vz*nz;
 if((r<inner&&d<0)||(r>outer&&d>0)){b.vx-=2*d*nx;b.vz-=2*d*nz;contacts.push({point:{x:b.x,z:b.z},vx:b.vx,vz:b.vz})}
 Object.assign(b,constrain(b.x,b.z,.01))}
 return {point:{x:b.x,z:b.z},vx:b.vx,vz:b.vz,contacts};
}
