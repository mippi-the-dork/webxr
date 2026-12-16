import test from 'node:test';
import assert from 'node:assert/strict';
import {BATTLEFIELD_ARCHETYPES} from '../hex-generation-archetypes.mjs';
import {generateTerrain,terrainScreen} from '../hex-generation-terrain.mjs';
import {deploymentScreen} from '../hex-generation-screen.mjs';
import {generateFormationLibrary,formationPlacements} from '../hex-generation-library.mjs';
import {authoredFootprint} from '../hex-layout-authoring.mjs';
import {hexDisk,hexKey,validHeight} from '../hex.mjs';

test('E7C3 generated terrain batch preserves ordinary connectivity',()=>{
 const keys=new Set(),rows=[];
 for(const [id,a] of Object.entries(BATTLEFIELD_ARCHETYPES))for(const radius of a.radii)for(const seed of [1,17,31,53]){
  const t=generateTerrain(id,radius,seed);assert.deepEqual(t,generateTerrain(id,radius,seed));
  assert.ok(t.screen.connected,id+':'+radius+':'+seed);
  assert.equal(t.screen.open,t.screen.reachable);
  assert.ok(t.cells.every(c=>validHeight(c.h)));
  assert.equal(t.screen.walls,Math.floor(t.cells.length*.06));
  const free=t.cells.filter(c=>!c.wall).map(c=>c.coord);
  assert.deepEqual(authoredFootprint({...t.layout,players:['v','r','g'].map((id,i)=>[id,...free[i],0])}),t.cells.map(c=>c.coord));
  keys.add(t.key);rows.push({id,radius,seed,open:t.screen.open,deadEnds:t.screen.deadEnds});
 }
 console.log('S05_E7C3_TERRAIN '+JSON.stringify({total:rows.length,unique:keys.size,rows}));
});
test('E7C3 deployment screen identifies invalid and distant configurations',()=>{
 const cells=hexDisk(4).map(coord=>({coord,h:0,wall:false,surface:'grass'}));
 const players=[[-3,0],[-3,1],[-2,0]],enemies=[[3,0],[3,-1],[2,1]];
 const s=deploymentScreen(cells,players,enemies);
 assert.ok(s.valid);assert.ok(s.flags.includes('distant-opening'));
 assert.ok(s.access.every(a=>a.engagement.every(Number.isInteger)));
 assert.ok(deploymentScreen(cells,players,[players[0]]).reasons.includes('overlap'));
 assert.ok(deploymentScreen(cells,players,[[9,9]]).reasons.includes('invalid-spawn'));
 const contact=deploymentScreen(cells,players,[[-1,0],[2,0]]);
 assert.ok(contact.valid);assert.ok(contact.flags.includes('immediate-contact'));
 const blocked=cells.map(c=>({...c,wall:Math.abs(c.coord[0])===1}));
 assert.equal(terrainScreen(blocked).connected,false);
 assert.ok(deploymentScreen(blocked,players,enemies).reasons.includes('hero-no-melee-approach'));
});
test('E7C3 sampled formation placements screen against generated terrain',()=>{
 const library=generateFormationLibrary(),summary=[];
 for(const id of Object.keys(BATTLEFIELD_ARCHETYPES)){
  const t=generateTerrain(id,3,17),cells=t.cells.filter(c=>!c.wall).map(c=>c.coord);
  const enemies=cells.slice().sort((a,b)=>b[0]-a[0]||a[1]-b[1]).slice(0,3);
  let tried=0,valid=0;const reasons={},flags={};
  for(const formation of library.filter((_,i)=>i%9===0)){
   const placements=formationPlacements(formation.points,cells,{occupied:enemies});
   for(const p of placements.filter((_,i)=>i%Math.max(1,Math.ceil(placements.length/8))===0)){
    const s=deploymentScreen(t.cells,p,enemies);tried++;if(s.valid)valid++;
    for(const k of s.reasons)reasons[k]=(reasons[k]??0)+1;
    for(const k of s.flags)flags[k]=(flags[k]??0)+1;
   }
  }
  assert.ok(tried>0);assert.ok(valid>0,id);
  summary.push({id,tried,valid,reasons,flags});
 }
 console.log('S05_E7C3_DEPLOYMENTS '+JSON.stringify(summary));
});
