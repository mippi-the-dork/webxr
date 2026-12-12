import test from 'node:test';import assert from 'node:assert/strict';import {CONDITIONS,applyCondition} from '../hex-conditions.mjs';import {encounterState,ENCOUNTERS} from '../hex-encounters.mjs';import {STONE_SETS,activeStoneSets,actionSpec,validState} from '../hex-combat.mjs';
test('all twenty conditions preserve structural validity and objective sites across catalog',()=>{assert.equal(Object.keys(CONDITIONS).length,20);for(const node of Object.keys(ENCOUNTERS)){const s=encounterState(node);for(const id of Object.keys(CONDITIONS)){const a=applyCondition(s,id,17);assert.ok(validState(a),node+' '+id);assert.deepEqual(a.objective,s.objective);for(const p of s.objective?.zone??[])assert.deepEqual(a.tiles[p],id==='dry'&&s.tiles[p].surface==='mud'?{...s.tiles[p],surface:'grass'}:s.tiles[p]);}}});
test('twenty-one sets activate only with complete requirements',()=>{assert.equal(Object.keys(STONE_SETS).length,21);for(const [id,set] of Object.entries(STONE_SETS)){assert.ok(activeStoneSets(set.requires).includes(id));assert.ok(!activeStoneSets(set.requires.slice(1)).includes(id));}const a=encounterState('ridge',null,['lancer','piercinglance']),b=encounterState('ridge',null,STONE_SETS.lance.requires);assert.equal(actionSpec(b,'v','lunge').damage,actionSpec(a,'v','lunge').damage+1);});

import {attritionStudy} from '../tools/audit-hex-attrition.mjs';
// Hex-133: controlled damage, not actual combat results. First-boss study
// 49017216980: Iron Warden 8/8, Rust Warden 3/8 (bounded searches).
test('controlled expedition attrition trajectories retain valid recovery and reward bounds',()=>{
 const maxima={v:12,r:8,g:9},summary=[];
 for(const length of [12,24,36])for(const seed of [1,43,211])for(const [profile,damage] of Object.entries({moderate:{v:3,r:2,g:2},heavy:{v:5,r:3,g:4},geomancer:{v:2,r:2,g:7}}))for(const policy of ['skip','build','recovery']){
  const a=attritionStudy(seed,length,damage,policy);
  assert.ok(a.rows.length>0&&a.rows.length<=length);
  for(const row of a.rows)for(const phase of ['entry','post','recovered','departure'])if(row[phase])for(const [id,hp] of Object.entries(row[phase]))assert.ok(Number.isInteger(hp)&&hp>=0&&hp<=maxima[id],JSON.stringify({seed,length,profile,policy,row,phase}));
  summary.push({seed,length,profile,policy,completed:a.status==='victory',battles:a.rows.length,bossEntries:a.rows.filter(r=>r.boss).map(r=>r.entry),finalStones:a.rows.filter(r=>!r.exhausted).at(-1)?.stones??0});
 }
 assert.equal(summary.length,81);
 console.log('HEX133_ATTRITION '+JSON.stringify(summary));
});
