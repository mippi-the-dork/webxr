import test from 'node:test';
import assert from 'node:assert/strict';
import {encounterState} from '../hex-encounters.mjs';
import {compactCandidate,tunedCompactCandidate,irregularCandidate,tunedIrregularCandidate,largeCandidate,tunedLargeCandidate} from '../hex-spatial-candidates.mjs';
import {routes,actionSpec,unitActions,reason,copy,unit,MAX_AP,validState} from '../hex-combat.mjs';

const cases=[
 ['ironbridge','bridge',irregularCandidate,tunedIrregularCandidate],
 ['stormcourt','court',largeCandidate,tunedLargeCandidate],
 ['outerwatch','watch',largeCandidate,tunedLargeCandidate],
 ['farhaven','haven',largeCandidate,tunedLargeCandidate],
 ['refuge','refuge',compactCandidate,tunedCompactCandidate],
 ['threepaths','paths',irregularCandidate,tunedIrregularCandidate]
];
const heroes=['v','r','g'];
const key=(p,ap)=>p+':'+ap;
// Static terrain lower bound. Other units either remain fixed or allies vacate;
// enemies never move. No damaging drops, terrain manipulation, AP reserves or Stones.
// AP refresh is an abstract next round, not a simulated enemy phase.
function traverse(source,id,vacateAllies=false){
 const s=copy(source),u=unit(s,id),start=u.pos;
 if(vacateAllies)for(const w of s.units)if(w.team==='player'&&w.id!==id)w.hp=0;
 const dist=new Map([[key(start,MAX_AP),0]]),queue=[{p:start,ap:MAX_AP,cost:0}],byTile=new Map(),attack=new Map();
 const moves=unitActions(s,id).filter(a=>['move','reposition','climb'].includes(a));
 const push=(p,ap,cost)=>{const k=key(p,ap);if(cost>=(dist.get(k)??Infinity))return;dist.set(k,cost);queue.push({p,ap,cost});};
 while(queue.length){
  queue.sort((a,b)=>a.cost-b.cost);const cur=queue.shift();
  if(cur.cost!==dist.get(key(cur.p,cur.ap)))continue;
  u.pos=cur.p;u.ap=cur.ap;
  byTile.set(cur.p,Math.min(byTile.get(cur.p)??Infinity,cur.cost));
  if(id==='v')for(const e of s.units.filter(w=>w.team==='enemy'&&w.hp>0))if(reason(s,id,'strike',e.pos)===null)attack.set(e.id,Math.min(attack.get(e.id)??Infinity,cur.cost));
  if(cur.ap<MAX_AP)push(cur.p,MAX_AP,cur.cost+cur.ap);
  for(const a of moves){const cost=actionSpec(s,id,a).cost;if(cost>cur.ap)continue;
   for(const [p,r] of routes(s,u,a))if(!r.damage)push(p,cur.ap-cost,cur.cost+cost);
  }
 }
 return {reachable:byTile.size,tiles:byTile,attack};
}
function audit(s){
 assert.ok(validState(s));const before=JSON.stringify(s);
 const objectives=s.objective?.zone??[];
 const rows=Object.fromEntries(heroes.map(id=>{
  const fixed=traverse(s,id),vacated=traverse(s,id,true);
  const strikes=t=>Object.fromEntries(s.units.filter(w=>w.team==='enemy').map(w=>[w.id,t.attack.has(w.id)?Math.floor(t.attack.get(w.id)/MAX_AP)+1:null]));
  const sites=t=>objectives.map(p=>({coord:s.coordinates[p],round:t.tiles.has(p)?Math.max(1,Math.ceil(t.tiles.get(p)/MAX_AP)):null}));
  return [id,{fixed:fixed.reachable,vacated:vacated.reachable,sitesFixed:sites(fixed),sitesVacated:sites(vacated),...(id==='v'?{strikeFixed:strikes(fixed),strikeVacated:strikes(vacated)}:{})}];
 }));
 assert.equal(JSON.stringify(s),before);
 return {tiles:s.tiles.length,open:s.tiles.filter(t=>!t.wall).length,objective:s.objective?.kind??'elimination',limit:s.objective?.limit??null,heroes:rows};
}
test('E6C static conventional traversal and objective access diagnostic',()=>{
 let count=0;
 for(const [id,k,initial,tuned] of cases)for(const [variant,make] of Object.entries({production:()=>encounterState(id,null,[],11),historical:()=>encounterState(id,null,[],10),initial:()=>initial(k),tuned:()=>tuned(k)})){
  console.log('S05_E6C '+JSON.stringify({id,variant,...audit(make())}));count++;
 }
 assert.equal(count,24);
});

test('E6C2 Refuge isolated deployment traversal experiment',async()=>{
 const {REFUGE_EXPERIMENTS,refugeExperiment}=await import('../hex-refuge-experiments.mjs');
 const control=refugeExperiment('control');
 assert.deepEqual(control,encounterState('refuge',null,[],11));
 for(const variant of REFUGE_EXPERIMENTS){
  const s=refugeExperiment(variant);
  assert.equal(s.tiles.length,19);
  assert.deepEqual(s.objective,control.objective);
  assert.deepEqual(s.units.filter(u=>u.team==='enemy'),control.units.filter(u=>u.team==='enemy'));
  console.log('S05_E6C2 '+JSON.stringify({variant,...audit(s)}));
 }
});

// Isolate melee height and enemy composition from the crossing footprint.
test('E6D6 Iron Bridge isolated melee access diagnostic',async()=>{
 const {IRREGULAR_CANDIDATES}=await import('../hex-spatial-candidates.mjs');
 const base=IRREGULAR_CANDIDATES.bridge.layout;
 const prod=encounterState('ironbridge',null,[],12);
 const initial=irregularCandidate('bridge');
 const make=(change)=>{const layout=structuredClone(base);change(layout);return encounterState('ironbridge',null,[],12,layout);};
 const variants={
  production:prod,initial,
  'hunter-height-one':make(l=>{l.h=l.h.map(([q,r,h])=>[q,r,q===3&&r===-1?1:h]);}),
  'hunter-adjacent-step':make(l=>{l.h.push([3,0,1]);}),
  'production-composition':make(l=>{l.enemies=l.enemies.map(e=>e[0]==='b2'?['pk',e[1],e[2],8,'pikeman',e[5]]:e);}),
  'step-and-composition':make(l=>{l.h.push([3,0,1]);l.enemies=l.enemies.map(e=>e[0]==='b2'?['pk',e[1],e[2],8,'pikeman',e[5]]:e);})
 };
 for(const [variant,s] of Object.entries(variants)){
  assert.ok(validState(s));
  if(variant!=='production')assert.deepEqual(s.coordinates,initial.coordinates);
  const hunter=unit(s,'m');
  console.log('S05_E6D6 '+JSON.stringify({variant,hunter:{coord:s.coordinates[hunter.pos],height:s.tiles[hunter.pos].h},...audit(s)}));
 }
});

test('E6D12 Storm Court isolated production elevation diagnostic',()=>{
 const control=encounterState('stormcourt',null,[],12);
 const baseline=audit(control);
 const inaccessible=Object.entries(baseline.heroes.v.strikeVacated).filter(([,round])=>round===null).map(([id])=>id);
 const variants=[['production',control],['initial',largeCandidate('court')],['tuned',tunedLargeCandidate('court')]];
 // Change only one existing unoccupied adjacent tile per inaccessible enemy.
 // Preserve all unit positions, enemy composition, footprint and walls.
 const neighbors=(s,p)=>{const [q,r]=s.coordinates[p];return s.coordinates.map(([x,y],i)=>({i,d:Math.max(Math.abs(x-q),Math.abs(y-r),Math.abs(x+y-q-r))})).filter(x=>x.d===1).map(x=>x.i);};
 for(const id of inaccessible){
  const enemy=unit(control,id),h=control.tiles[enemy.pos].h;
  for(const p of neighbors(control,enemy.pos)){
   const tile=control.tiles[p];
   if(tile.wall||control.units.some(u=>u.hp>0&&u.pos===p)||Math.abs(tile.h-h)<=1)continue;
   const s=copy(control);s.tiles[p].h=h>tile.h?h-1:h+1;
   assert.ok(validState(s));
   variants.push(['step:'+id+':'+control.coordinates[p].join(','),s]);
  }
 }
 for(const [variant,s] of variants){
  assert.deepEqual(s.coordinates,control.coordinates);
  console.log('S05_E6D12 '+JSON.stringify({variant,units:s.units.map(u=>({id:u.id,coord:s.coordinates[u.pos],height:s.tiles[u.pos].h,hp:u.hp})),...audit(s)}));
 }
});

 // Patrol sites only register at the end of a round. Enumerate reachable
 // end-of-round positions and cumulative site masks, not independent arrivals.
test('E6D21 patrol sequencing and casualty resilience diagnostic',()=>{
 for(const [id,k,initial,tuned] of cases.filter(x=>['outerwatch','threepaths'].includes(x[0])))for(const [variant,make] of Object.entries({production:()=>encounterState(id,null,[],13),initial:()=>initial(k),tuned:()=>tuned(k)})){
  const start=make(),zone=start.objective.zone,limit=start.objective.limit,full=(1<<zone.length)-1;
  assert.equal(start.objective.kind,'patrol');assert.equal(zone.length,3);
  const rows=[];
  // Static enemies, no damage, no terrain changes. Allies vacated for solo
  // routes. Parallel assignment below is optimistic: it ignores ally collisions.
  for(const hero of heroes){
   const s=copy(start),u=unit(s,hero);
   for(const w of s.units)if(w.team==='player'&&w.id!==hero)w.hp=0;
   const moves=unitActions(s,hero).filter(a=>['move','reposition','climb'].includes(a)),cache=new Map();
   function destinations(pos){
    if(cache.has(pos))return cache.get(pos);
    const seen=new Set(),out=new Set(),queue=[{pos,ap:MAX_AP}];
    for(let i=0;i<queue.length;i++){
     const cur=queue[i],k=key(cur.pos,cur.ap);if(seen.has(k))continue;seen.add(k);out.add(cur.pos);
     u.pos=cur.pos;u.ap=cur.ap;
     for(const a of moves){const cost=actionSpec(s,hero,a).cost;if(cost>cur.ap)continue;
      for(const [p,r] of routes(s,u,a))if(!r.damage)queue.push({pos:p,ap:cur.ap-cost});
     }
    }
    cache.set(pos,out);return out;
   }
   const initialPos=unit(start,hero).pos,earliest=Array(full+1).fill(null),orders=new Map();
   earliest[0]=0;
   let frontier=[{pos:initialPos,mask:0,order:[]}];
   for(let round=1;round<=limit;round++){
    const next=new Map();
    for(const cur of frontier)for(const pos of destinations(cur.pos)){
     const i=zone.indexOf(pos),bit=i<0?0:1<<i,mask=cur.mask|bit;
     const order=bit&&!(cur.mask&bit)?[...cur.order,i]:cur.order;
     const k=pos+':'+mask+':'+order.join(',');
     if(!next.has(k))next.set(k,{pos,mask,order});
     if(earliest[mask]===null)earliest[mask]=round;
     if(mask===full&&!orders.has(order.join(',')))orders.set(order.join(','),round);
    }
    frontier=[...next.values()];
   }
   rows.push({hero,earliest,orders:Object.fromEntries(orders)});
  }
  const groups=[];
  for(const ids of [[0],[1],[2],[0,1],[0,2],[1,2],[0,1,2]]){
   let best=null,assignments=0;
   function assign(i,mask,time){
    if(i===ids.length){if(mask===full){assignments++;best=best===null?time:Math.min(best,time);}return;}
    for(let m=0;m<=full;m++){const t=rows[ids[i]].earliest[m];if(t!==null&&!(m&mask))assign(i+1,mask|m,Math.max(time,t));}
   }
   assign(0,0,0);groups.push({heroes:ids.map(i=>heroes[i]),earliest:best,assignments});
  }
  console.log('S05_E6D21 '+JSON.stringify({id,variant,limit,sites:zone.map(p=>start.coordinates[p]),rows,groups}));
 }
});
