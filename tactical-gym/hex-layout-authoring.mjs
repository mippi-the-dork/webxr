// M02: sparse authored footprints. Preserve canonical coordinate order.
import {hexDisk,hexKey,makeHexBoard,validHeight} from './hex.mjs';
export const DEFAULT_HERO_DEPLOYMENT=Object.freeze([Object.freeze(['v',-2,0,0]),Object.freeze(['r',-2,1,0]),Object.freeze(['g',-1,1,0])]);
export function authoredFootprint(layout){
 const radius=layout.radius??3;
 if(!Number.isInteger(radius)||radius<1||radius>5)throw Error('Invalid authored radius');
 const disk=hexDisk(radius),all=new Set(disk.map(hexKey)),removed=new Set();
 for(const p of layout.omit??[]){
  if(!Array.isArray(p)||p.length!==2||!p.every(Number.isInteger)||!all.has(hexKey(p))||removed.has(hexKey(p)))throw Error('Invalid or duplicate omitted coordinate');
  removed.add(hexKey(p));
 }
 const coords=disk.filter(p=>!removed.has(hexKey(p))),board=makeHexBoard(coords);
 if(!coords.length)throw Error('Empty battlefield');
 const index=(q,r)=>{const i=board.index([q,r]);if(i<0)throw Error('Authored feature on missing tile');return i;};
 const walls=new Set();
 for(const [q,r,h] of layout.h??[]){index(q,r);if(!validHeight(h))throw Error('Invalid authored elevation');}
 for(const [q,r] of layout.walls??[])walls.add(index(q,r));
 for(const [q,r] of layout.mud??[])index(q,r);
 const players=layout.players??DEFAULT_HERO_DEPLOYMENT;
 if(players.length!==3||new Set(players.map(p=>p[0])).size!==3||players.some(p=>!['v','r','g'].includes(p[0])))throw Error('Invalid hero deployment');
 const occupied=new Set(),ids=new Set();
 const spawn=(id,q,r,face)=>{
  const i=index(q,r);
  if(ids.has(id)||occupied.has(i)||walls.has(i)||!Number.isInteger(face)||face<0||face>5)throw Error('Invalid deployment');
  occupied.add(i);ids.add(id);
 };
 for(const [id,q,r,face=0] of players)spawn(id,q,r,face);
 for(const [id,q,r,hp,role,face=3] of layout.enemies??[])spawn(id,q,r,face);
 for(const [q,r] of layout.objective?.[1]??[]){if(walls.has(index(q,r)))throw Error('Objective on wall');}
 const open=coords.map((_,i)=>i).filter(i=>!walls.has(i)),seen=new Set(open.slice(0,1)),queue=[...seen];
 for(let j=0;j<queue.length;j++)for(const n of board.neighbors(queue[j]))if(!walls.has(n)&&!seen.has(n)){seen.add(n);queue.push(n);}
 if(seen.size!==open.length)throw Error('Disconnected playable terrain');
 return coords;
}
