// M01: authored spatial footprint, not observed combat utilization.
import {hexDisk,hexDistance,makeHexBoard} from './hex.mjs';
import {ENCOUNTERS,encounterState} from './hex-encounters.mjs';
export function spatialProfile(s){
 const radius=Math.max(...s.coordinates.map(p=>hexDistance([0,0],p))),board=makeHexBoard(s.coordinates);
 const ring=s.coordinates.map((p,i)=>hexDistance([0,0],p)===radius?i:-1).filter(i=>i>=0);
 const heroes=s.units.filter(u=>u.team==='player'&&u.hp>0),enemies=s.units.filter(u=>u.team==='enemy'&&u.hp>0),sites=s.objective?.zone??[];
 const occupied=new Set([...heroes,...enemies].map(u=>u.pos)),marked=new Set(sites);
 const authored=i=>occupied.has(i)||marked.has(i)||s.tiles[i].h!==0||s.tiles[i].wall||s.tiles[i].surface!=='grass'||s.tiles[i].immutable;
 const open=s.tiles.flatMap((t,i)=>t.wall?[]:[i]),remaining=new Set(open);let components=0;
 while(remaining.size){components++;const queue=[remaining.values().next().value];remaining.delete(queue[0]);for(let j=0;j<queue.length;j++)for(const k of board.neighbors(queue[j]))if(remaining.delete(k))queue.push(k);}
 const d=(a,b)=>hexDistance(s.coordinates[a],s.coordinates[b]);
 const span=ps=>Math.max(0,...ps.flatMap(a=>ps.map(b=>d(a,b))));
 const positions=us=>us.map(u=>u.pos);
 return {id:s.encounter,radius,tiles:s.tiles.length,missing:hexDisk(radius).length-s.tiles.length,outerTiles:ring.length,outerAuthored:ring.filter(authored).length,outerHeroes:heroes.filter(u=>ring.includes(u.pos)).length,outerEnemies:enemies.filter(u=>ring.includes(u.pos)).length,outerObjectives:sites.filter(i=>ring.includes(i)).length,components,heroSpan:span(positions(heroes)),enemySpan:span(positions(enemies)),objectiveSpan:span(sites),nearestEnemy:heroes.length&&enemies.length?Math.min(...heroes.flatMap(h=>enemies.map(e=>d(h.pos,e.pos)))):null,heroDeployment:heroes.map(u=>u.id+':'+s.coordinates[u.pos].join(',')+':'+u.face).sort().join('|')};
}
export function spatialCatalog(){return Object.keys(ENCOUNTERS).map(id=>spatialProfile(encounterState(id)));}
export function spatialSummary(rows){
 const group=radius=>rows.filter(r=>r.radius===radius);
 return {encounters:rows.length,deployments:new Set(rows.map(r=>r.heroDeployment)).size,byRadius:[...new Set(rows.map(r=>r.radius))].sort((a,b)=>a-b).map(radius=>{const g=group(radius);return {radius,count:g.length,emptyOuterRing:g.filter(r=>!r.outerAuthored).length,noOuterDeploymentOrObjective:g.filter(r=>!r.outerHeroes&&!r.outerEnemies&&!r.outerObjectives).length,missingCells:g.filter(r=>r.missing>0).length,meanOuterAuthored:Math.round(g.reduce((n,r)=>n+r.outerAuthored/r.outerTiles,0)/g.length*100)};})};
}
