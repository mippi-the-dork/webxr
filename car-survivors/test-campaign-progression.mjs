import assert from 'node:assert/strict';
import {create,step} from './sim.mjs';
import {stages,modes,rulesFor,available} from './stages.mjs';
import {freshProfile,saveProfile,loadProfile,settle,KEY,vehicles,isUnlocked,buy,garageBonus} from './profile.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
const data=new Map([['other-game.save','preserve']]);
const storage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null};
let p=freshProfile();
const input={x:0,y:0,boost:false},dt=1/60;
const rows=[];
function checkGates(profile){
 for(const item of [...stages,...modes])assert.equal(available(profile,item),profile.best>=item.unlock,item.id+' gate');
}
function reload(){
 assert.ok(saveProfile(storage,p));const next=loadProfile(storage);
 for(const key of ['scrap','runs','wins','best','kills','earned','stage','mode','stageRecords','vehicleRecords','history','challenges','unlocked','owned','weaponUnlocks','ranks','disabled','selected'])assert.deepEqual(next[key],p[key],key+' round trip');
 p=next;checkGates(p);assert.equal(data.get('other-game.save'),'preserve');
}
checkGates(p);
assert.deepEqual(stages.filter(x=>available(p,x)).map(x=>x.id),['dead-end','training']);
assert.deepEqual(modes.filter(x=>available(p,x)).map(x=>x.id),['normal']);
// A single cumulative profile, not six unrelated fresh profiles. Controlled
// end states test settlement and unlock thresholds, not full-run difficulty.
for(const seconds of [179,180,299,300,599,600,1799,1800]){
 const stage=seconds===1800?'dead-end':seconds>=600?'gridlock':seconds>=300?'terminal':seconds>=180?'scrap-city':'dead-end';
 // Choose only a stage already unlocked by the previous settled run.
 const chosen=stages.find(x=>x.id===stage&&available(p,x))||stages[0];
 p.stage=chosen.id;p.mode='normal';
 const s=create(123,vehicles[0],garageBonus(p),rulesFor(p.stage,p.mode),{manualEncounters:true});
 assert.equal(s.roadSession.road.id,p.stage);assert.ok(s.roadSession.road.contains(s.p,vehicleClearance(s.p)));
 s.started=true;s.invuln=100;s.time=seconds-dt/2;
 if(seconds===1800){step(s,input,dt);assert.ok(s.victory)}else{s.time=seconds;s.p.hp=0;step(s,input,dt);assert.equal(s.time,seconds);assert.equal(s.victory,false)}
 const priorRuns=p.runs,priorWins=p.wins,priorScrap=p.scrap,earned=settle(p,s);
 assert.equal(p.runs,priorRuns+1);assert.equal(p.wins,priorWins+Number(s.victory));assert.equal(p.scrap,priorScrap+earned);assert.equal(p.best,seconds);
 const snapshot=JSON.stringify(p);assert.equal(settle(p,s),0);assert.equal(JSON.stringify(p),snapshot);
 reload();rows.push({seconds,stage:p.stage,availableStages:stages.filter(x=>available(p,x)).length,availableModes:modes.filter(x=>available(p,x)).length,runs:p.runs,wins:p.wins});
}
assert.equal(p.wins,1);assert.equal(p.runs,8);assert.ok(stages.every(x=>available(p,x)));assert.ok(modes.every(x=>available(p,x)));
// Verify all unlocked stage/mode combinations initialize from persisted selection.
for(const stage of stages)for(const mode of modes){
 p.stage=stage.id;p.mode=mode.id;reload();
 const rules=rulesFor(p.stage,p.mode),s=create(123,vehicles.find(v=>v.id===p.selected),garageBonus(p),rules,{manualEncounters:true});
 assert.equal(s.roadSession.road.id,stage.id);assert.deepEqual(s.rules,rules);assert.ok(s.roadSession.road.contains(s.p,vehicleClearance(s.p)));
 s.started=true;s.invuln=100;s.time=rules.duration-dt/2;step(s,input,dt);assert.equal(s.victory,!rules.endless,stage.id+' '+mode.id);
}
const corrupt={getItem:()=>'{invalid'};assert.deepEqual(loadProfile(corrupt),freshProfile());
assert.equal(saveProfile({setItem(){throw Error('quota')}},p),false);
const locked=freshProfile();locked.stage='final';locked.mode='endless';storage.setItem(KEY,JSON.stringify(locked));const repaired=loadProfile(storage);assert.equal(repaired.stage,'dead-end');assert.equal(repaired.mode,'normal');
assert.equal(data.get('other-game.save'),'preserve');
console.log('FF15.8h.2 cumulative progression '+JSON.stringify(rows));
console.log('FF15.8h.2 all 36 persisted stage/mode combinations, terminal states and storage recovery passed');
