import assert from 'node:assert/strict';
import {enemyEquipment,enemyCue,enemySignalColor,enemyBossCues,ENEMY_KIT_CAP,ENEMY_SIGNAL_CAP} from './enemy-art.mjs';
import {enemyGuide,enemyGuideParts} from './enemy-guide.mjs';
import {enemyTypes} from './director.mjs';
import {chassis,parts} from './chassis.mjs';
import {KIT_CAP} from './combat-body.mjs';
import {enemyColor} from './enemy-data.mjs';
import {vehicleClearance} from './vehicle-drive.mjs';
import {VEHICLE_SCALE} from './driving.mjs';
assert.ok(ENEMY_KIT_CAP<=KIT_CAP,'reuse the existing static geometry batch');
assert.deepEqual([...enemyGuide.map(r=>r[0])].sort(),Object.keys(enemyTypes).sort());
const silhouettes=new Set();let maxParts=0,maxSignals=0;
for(const [kind,d] of Object.entries(enemyTypes)){
 const e={kind,size:d.size*VEHICLE_SCALE,hp:d.hp,maxHP:d.hp},before=JSON.stringify(e),clearance=vehicleClearance(e),c=chassis(null,kind),base=parts(null,kind);
 const kit=enemyEquipment(kind),guide=enemyGuideParts(kind);
 assert.ok(guide.length>=base.filter(p=>['paint','glass','rubber'].includes(p.role)).length);
 assert.ok(guide.every(p=>[p.x,p.y,p.z,p.w,p.h,p.l,p.color].every(Number.isFinite)));
 if(kit){
  assert.equal(enemyEquipment(kind),kit,'static kit cache');
  assert.ok(Object.isFrozen(kit)&&kit.parts.every(Object.isFrozen));
  assert.ok(kit.parts.length<=ENEMY_KIT_CAP&&kit.signals.length<=ENEMY_SIGNAL_CAP);
  const fingerprint=JSON.stringify([...kit.parts,...kit.signals].map(({x,y,z,w,h,l})=>[x,y,z,w,h,l]));
  assert.ok(!silhouettes.has(fingerprint),'geometry cannot be only a recolor: '+kind);silhouettes.add(fingerprint);
  for(const p of [...kit.parts,...kit.signals]){
   assert.ok(p.w>0&&p.h>0&&p.l>0&&p.y-p.h/2>=0);
   assert.ok(Math.abs(p.x)+p.w/2<=c.width*.75&&Math.abs(p.z)+p.l/2<=c.length*.75,kind+' equipment stays local');
   assert.ok(p.y+p.h/2<=4,kind+' remains inside conservative vehicle visibility bound');
  }
  for(const signal of kit.signals){
   assert.ok(['ability','boss','identity'].includes(signal.channel));
   assert.ok(Number.isInteger(enemySignalColor(signal,enemyCue(e),1)));
  }
  maxParts=Math.max(maxParts,kit.parts.length);maxSignals=Math.max(maxSignals,kit.signals.length);
 }
 assert.equal(JSON.stringify(e),before);assert.equal(vehicleClearance(e),clearance);
 assert.deepEqual(parts(null,kind),base,'friendly deployable and player body kits are unchanged');
}
assert.equal(silhouettes.size,10);
assert.equal(enemyEquipment('car'),null);assert.equal(enemyEquipment('truck'),null);
const redline={kind:'charger',hp:6,warning:.65};
const signal=enemyEquipment('charger').signals[0],idle=enemySignalColor(signal,enemyCue({kind:'charger'}),0);
assert.equal(enemyCue(redline).mode,'windup');
assert.notEqual(enemySignalColor(signal,enemyCue(redline),0),idle);
redline.warning=0;redline.chargeTime=1;assert.equal(enemyCue(redline).mode,'charge');
redline.frozen=1;assert.equal(enemyCue(redline).mode,'frozen');
assert.equal(enemyCue({kind:'repairer',abilityCooldown:4}).mode,'repair');
assert.equal(enemyCue({kind:'repairer',abilityCooldown:1}).mode,'idle');
assert.notEqual(enemyColor({kind:'charger',warning:.4}),enemyColor({kind:'jammer',warning:.4}),'winding-up chassis retain role hue');
const boss={kind:'overlord',hp:100,recycledAt:2},q={owner:boss,recycledAt:2,life:.5,total:1};
const state={bossWarnings:[q]};assert.equal(enemyBossCues(state).get(boss),.5);
assert.equal(enemyCue(boss,.5).mode,'boss');assert.equal(enemyCue({...boss,frozen:1},.5).mode,'frozen');
boss.recycledAt=3;assert.equal(enemyBossCues(state).size,0);
boss.recycledAt=2;boss.frozen=1;assert.equal(enemyBossCues(state).size,0);
boss.frozen=0;boss.hp=0;assert.equal(enemyBossCues(state).size,0);
console.log('Enemy art: '+silhouettes.size+' geometry identities, '+enemyGuide.length+' guide entries, peak '+maxParts+' equipment parts / '+maxSignals+' signal parts, state cues and unmodified chassis passed');
