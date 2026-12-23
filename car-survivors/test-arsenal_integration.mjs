import assert from 'node:assert/strict';
import {allWeapons,weaponStats,rankDescription} from './weapon-data.mjs';
import {baseStats,derive,equipment} from './stats.mjs';
import {exercise,benchmarkArsenal} from './arsenal-benchmark.mjs';
import {compatibleWeapons,weaponUpgradePreview} from './item-help.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
let transitions=0;
for(const w of allWeapons){
 for(let rank=1;rank<=w.max+5;rank++){
  const v=weaponStats(w.id,rank,baseStats);
  assert.ok(Object.values(v).every(Number.isFinite),w.id+' R'+rank+' nonfinite');
  assert.ok(v.interval>0&&v.damage>=0,w.id+' invalid damage/interval');
  if(rank>1){const before=weaponStats(w.id,rank-1,baseStats);assert.ok(Object.keys(v).some(k=>v[k]!==before[k]),w.id+' inert rank '+rank);assert.ok(rankDescription(w.id,rank));transitions++}
  const state={weapons:[{id:w.id,rank:rank-1}],stats:baseStats};
  if(rank>1)assert.ok(weaponUpgradePreview(w.id,state).length,w.id+' missing preview '+rank);
 }
 for(const e of equipment.filter(e=>['equipment-high-caliber-rounds','equipment-quick-loader','equipment-twin-mount','equipment-blast-amplifier','equipment-velocity-kit','equipment-extended-battery'].includes(e.id))){
  const v=weaponStats(w.id,1,baseStats),changed=weaponStats(w.id,1,derive({[e.id]:1})),effective=Object.keys(v).some(k=>v[k]!==changed[k]);
  assert.equal(compatibleWeapons(e.id,{weapons:[{id:w.id,rank:1}]}).length>0,effective,w.id+' '+e.id);
 }
}
const rows=benchmarkArsenal({seconds:12});assert.equal(rows.length,207);
for(const row of rows){
 assert.ok(row.targets>0);
 const id=row.loadout[0][0];assert.ok(row.metrics.some(m=>m.id===id));
 assert.ok(row.metrics.every(m=>m.id===id),id+' attribution to another weapon');
 assert.ok(row.metrics.reduce((n,m)=>n+m.kills,0)+row.ramKills+row.externalKills<=row.kills,id+' double counted kills');
}
const stress=exercise([['bulletstorm',11],['afterburn',11],['final-verdict',11],['black-thunder',11],['minefield',11],['sunburst',11]],{seconds:30,dense:true,gear:{'equipment-high-caliber-rounds':5,'equipment-quick-loader':5,'equipment-twin-mount':5,'equipment-extended-battery':5,'equipment-blast-amplifier':5}});
assert.ok(stress.metrics.every(m=>stress.loadout.some(([id])=>id===m.id)));
console.log('Arsenal integration:',transitions,'rank transitions;',rows.length,'controlled combat cases; dense six-weapon stress peaks',JSON.stringify(stress.peaks));
assert.deepEqual(exercise([['crosswind',6]],{seconds:4}),exercise([['crosswind',6]],{seconds:4}),'seeded replay mismatch');
const inactive=rows.filter(r=>!r.metrics.some(m=>m.damage||m.absorbed||m.healed||m.freezeSeconds)).map(r=>r.loadout[0].join(':'));
assert.deepEqual(inactive,[],'No measured contribution in scripted encounter');
console.log('All 207 controlled cases registered damage, absorption, healing or freeze; deterministic replay passed');







