import assert from 'node:assert/strict';
import {contact,ramContact,ramMassMultiplier} from './ramming.mjs';
import {createCampaignFixture} from './test-campaign-fixture.mjs';
import {directionToFrame} from './vehicle-drive.mjs';
import {step} from './sim.mjs';

function collide(mass,enemyMass){
 const s=createCampaignFixture();Object.assign(s.p,{yaw:0,velocity:12,mass,size:mass<1?.5:1});s.boosting=true;
 const e={x:s.p.x,z:s.p.z+1,hp:100,size:enemyMass>1?2:.5,mass:enemyMass,kind:'boss'};
 assert.ok(contact(s,e,1/60));assert.equal(s.rams,1);
 const damage=100-e.hp;assert.equal(s.metrics.ramDamage,damage);
 assert.equal(contact(s,e,1/60),false);assert.equal(e.hp,100-damage);assert.equal(s.rams,1);
 return {damage,force:e.kz};
}
const lightHeavy=collide(.5,2),equal=collide(1,1),heavyLight=collide(2,.5),heavyHeavy=collide(2,2);
assert.ok(lightHeavy.damage>0&&lightHeavy.damage<equal.damage&&equal.damage<heavyHeavy.damage&&heavyHeavy.damage<heavyLight.damage);
assert.ok(lightHeavy.force<equal.force&&equal.force<heavyLight.force);
assert.equal(ramMassMultiplier(1,1),1);
assert.equal(ramMassMultiplier(.01,10),.35);assert.equal(ramMassMultiplier(10,.01),2.5);
{
 const s=createCampaignFixture();Object.assign(s.p,{yaw:0,velocity:12});s.boosting=true;
 const e={x:s.p.x,z:s.p.z+1.8,yaw:0,hp:20,kind:'car',size:.72};
 assert.ok(Math.hypot(e.x-s.p.x,e.z-s.p.z)>.9*(s.p.size+e.size));
 assert.ok(ramContact(s,e),'nose-to-bumper contact beyond old radius');
 assert.ok(!ramContact(s,{...e,x:s.p.x+1.7}));
 assert.ok(!ramContact(s,{...e,z:s.p.z-1.8}));
 assert.ok(!ramContact(s,{...e,z:s.p.z+5}));
 s.boosting=false;assert.ok(!ramContact(s,e));
 s.boosting=true;s.p.velocity=5;assert.ok(!ramContact(s,e));
}
// Exercise the production step, not only the standalone damage function.
{
 const s=createCampaignFixture();s.started=true;s.p.velocity=12;s.p.mass=.5;s.weapons=[];
 const a=s.p.yaw,fx=Math.sin(a),fz=Math.cos(a);
 const e={x:s.p.x+fx*1.5,z:s.p.z+fz*1.5,yaw:a,hp:100,maxHP:100,kind:'truck',size:1.2,mass:2,contact:10,speed:0,frozen:3,trafficId:1};
 s.enemies=[e];
 const forward=directionToFrame(fx,fz,s.roadSession.camera.angle);
 step(s,{...forward,boost:true},1/60);
 assert.equal(s.rams,1);assert.ok(e.hp<100&&e.hp>0);assert.ok(s.metrics.ramDamage>0);
}
console.log('Relative-mass ramming, actual chassis contact, eligibility, cooldown and live simulation passed');
