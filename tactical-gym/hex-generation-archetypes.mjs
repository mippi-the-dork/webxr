// Offline generation design constraints. Not registered in live campaign pools.
import {hexDisk,hexDistance,hexKey,hexNeighbors} from './hex.mjs';

export const BATTLEFIELD_ARCHETYPES=Object.freeze({
 compact:{radii:[2,3],min:19,max:37,objectives:['elimination','survive','defend','capture'],purpose:'Immediate contact; limited retreat.',keep:()=>true},
 corridor:{radii:[3,4,5],min:21,max:45,objectives:['elimination','escort','rescue','rallypoint'],purpose:'Depth and pursuit; multiple lateral lanes.',keep:([q,r])=>Math.abs(r)<=1},
 crossing:{radii:[3,4,5],min:23,max:71,objectives:['elimination','defend','capture','rescue'],purpose:'Contest two approaches between broad fronts.',keep:([q,r])=>q!==0||r===-1||r===0||r===1||r===3},
 void:{radii:[3,4,5],min:30,max:84,objectives:['elimination','patrol','capture','dominion'],purpose:'Alternative approaches around missing central terrain.',keep:p=>hexDistance(p,[0,0])>=2},
 branching:{radii:[3,4,5],min:25,max:80,objectives:['elimination','patrol','dominion','defend'],purpose:'Connected fronts and allocation decisions.',keep:([q,r])=>Math.abs(q)<=1||Math.abs(r)<=1||Math.abs(q+r)<=1},
 asymmetric:{radii:[3,4,5],min:24,max:85,objectives:['elimination','patrol','escort','rescue','construct','demolish'],purpose:'Unequal fronts and approach space.',keep:([q,r],radius)=>q>=-radius+1&&r<=radius-1&&!(q>=2&&r>=1)},
 basin:{radii:[3,4,5],min:37,max:91,objectives:['elimination','survive','construct','demolish'],purpose:'Height contrast and several safe approaches to low ground.',keep:()=>true},
 terrace:{radii:[3,4,5],min:37,max:91,objectives:['elimination','capture','assassinate','construct','demolish'],purpose:'Multiple elevation bands with shared conventional access.',keep:()=>true}
});
export function archetypeFootprint(id,radius){
 const a=BATTLEFIELD_ARCHETYPES[id];if(!a||!a.radii.includes(radius))throw Error('Unsupported archetype radius');
 const disk=hexDisk(radius),cells=disk.filter(p=>a.keep(p,radius));
 if(cells.length<a.min||cells.length>a.max)throw Error('Archetype size outside design envelope');
 const keys=new Set(cells.map(hexKey)),seen=new Set([hexKey(cells[0])]),queue=[cells[0]];
 for(let i=0;i<queue.length;i++)for(const n of hexNeighbors(queue[i])){const k=hexKey(n);if(keys.has(k)&&!seen.has(k)){seen.add(k);queue.push(n);}}
 if(seen.size!==cells.length)throw Error('Disconnected archetype');
 return {radius,omit:disk.filter(p=>!keys.has(hexKey(p))),cells};
}
// Spatial families describe spacing only. Threat-relative direction, role assignment,
// objective distance and terrain are separate placement checks during tuple screening.
export const FORMATION_FAMILIES=Object.freeze({
 cluster:{minSpan:1,maxSpan:2,maxNearest:1},
 line:{minSpan:2,maxSpan:5,maxNearest:3},
 wedge:{minSpan:2,maxSpan:4,maxNearest:2},
 staggered:{minSpan:3,maxSpan:5,maxNearest:3},
 flank:{minSpan:4,maxSpan:7,maxNearest:4},
 distributed:{minSpan:5,maxSpan:9,maxNearest:5}
});
export function formationMetrics(points){
 if(points.length<2||new Set(points.map(hexKey)).size!==points.length)throw Error('Invalid formation coordinates');
 const distances=points.map((p,i)=>points.filter((_,j)=>i!==j).map(q=>hexDistance(p,q)));
 const collinear=points.every(([q,r])=>(q-points[0][0])*(points[1][1]-points[0][1])===(r-points[0][1])*(points[1][0]-points[0][0]));
 return {count:points.length,span:Math.max(...distances.flat()),maxNearest:Math.max(...distances.map(row=>Math.min(...row))),collinear};
}
export function formationFitsFamily(points,id){
 const f=FORMATION_FAMILIES[id];if(!f)return false;
 const m=formationMetrics(points);
 return m.span>=f.minSpan&&m.span<=f.maxSpan&&m.maxNearest<=f.maxNearest&&(id==='line'?m.collinear:id==='wedge'?!m.collinear:true);
}
// Preliminary compatibility only, never a declaration of tactical validity.
export function archetypeAllowsObjective(id,objective){return BATTLEFIELD_ARCHETYPES[id]?.objectives.includes(objective)??false;}
