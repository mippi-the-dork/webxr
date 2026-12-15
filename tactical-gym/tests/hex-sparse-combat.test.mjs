import test from 'node:test';import assert from 'node:assert/strict';
import {encounterState} from '../hex-encounters.mjs';
import {unit,targets,routes,act,reason,previewAction,beginEnemy,enemyAction,validState,checkpoint} from '../hex-combat.mjs';
import {hexDistance} from '../hex.mjs';
const layout={radius:3,omit:[[0,0]],players:[['v',-1,0,0],['r',-2,0,0],['g',-1,1,0]],enemies:[['b',1,0,9,'breaker'],['as',2,-1,7]],h:[],walls:[],mud:[],objective:null};
const fixture=(overrides={})=>encounterState('ridge',null,[],10,{...layout,...overrides});
const at=(s,q,r)=>s.coordinates.findIndex(p=>p[0]===q&&p[1]===r);
test('M03 conventional movement detours around a void without jumping it',()=>{
 const s=fixture(),v=unit(s,'v'),dest=at(s,1,-1);
 const route=routes(s,v,'move').get(dest);assert.ok(route);assert.ok(route.path.length>=2);
 let previous=v.pos;for(const i of route.path){assert.ok(s.tiles[i]);assert.equal(hexDistance(s.coordinates[previous],s.coordinates[i]),1);previous=i;}
 assert.ok(act(s,'v','move',dest).ok);assert.equal(v.pos,dest);assert.ok(validState(s));
 v.ap=2; // Isolate target validity from AP validation.
 for(const action of ['move','climb','raise','lower'])assert.equal(reason(s,action==='raise'||action==='lower'?'g':'v',action,-1),'Outside battlefield');
});
test('M03 ranged attacks cross a void and preserve preview parity',()=>{
 const s=fixture(),b=unit(s,'b'),r=unit(s,'r');r.pos=at(s,-1,0);unit(s,'v').pos=at(s,-2,1);
 assert.ok(targets(s,'r','shoot').includes(b.pos));const before=b.hp,p=previewAction(s,'r','shoot',b.pos);assert.ok(p.ok);assert.ok(act(s,'r','shoot',b.pos).ok);assert.equal(before-b.hp,p.targetDamage);
});
test('M03 internal void and external edge use identical non-displacing shove impact',()=>{
 for(const [omit,source,target] of [[[[0,0]],[-2,0],[-1,0]],[[],[2,0],[3,0]]]){
  const s=fixture({omit,players:[['v',...source,0],['r',-2,1,0],['g',-1,1,0]],enemies:[['b',...target,9,'breaker'],['as',1,-2,7]]}),b=unit(s,'b'),pos=b.pos,hp=b.hp;
  const p=previewAction(s,'v','shove',pos);assert.ok(p.ok);assert.ok(act(s,'v','shove',pos).ok);assert.equal(b.pos,pos);assert.equal(hp-b.hp,p.targetDamage);assert.ok(s.events.some(e=>e.kind==='edge'||e.type==='edge'||JSON.stringify(e).includes('Edge impact')));assert.ok(validState(s));
 }
});
test('M03 Shade can leap over missing terrain but cannot land in the void',()=>{
 const s=fixture({players:[['v',-2,0,0],['r',-2,1,0],['g',-1,1,0]],enemies:[['as',1,0,7]]});assert.ok(beginEnemy(s));
 const dest=at(s,-1,0);assert.ok(targets(s,'as','leap').includes(dest));assert.equal(reason(s,'as','leap',-1),'Outside battlefield');assert.ok(act(s,'as','leap',dest).ok);assert.equal(unit(s,'as').pos,dest);assert.ok(validState(s));
});
test('M03 sparse checkpoints preserve coordinate identity and legal movement',()=>{
 const s=fixture(),copy=JSON.parse(JSON.stringify(checkpoint(s)));assert.ok(validState(copy));assert.deepEqual(copy.coordinates,s.coordinates);assert.deepEqual(targets(copy,'v','move'),targets(s,'v','move'));
});

test('M03-B mobile melee enemy follows a long legal detour around a missing strip',()=>{
 const s=fixture({omit:Array.from({length:6},(_,i)=>[0,i-3]),players:[['v',-1,0,0],['r',-2,0,0],['g',-2,1,0]],enemies:[['b',1,0,9,'breaker']]});
 unit(s,'r').hp=0;unit(s,'g').hp=0;
 const v=unit(s,'v'),b=unit(s,'b'),startHP=v.hp;let attacked=false;
 for(let round=0;round<6&&!s.outcome&&!attacked;round++){
  assert.ok(beginEnemy(s));let count=0;
  while(s.phase==='enemy'&&!s.outcome&&count++<10){
   const a=enemyAction(s);assert.ok(validState(s));
   if(a?.action==='strike'||a?.action==='shove')attacked=true;
  }
  assert.ok(count<10);
 }
 assert.ok(attacked,'mobile enemy must reach melee contact through the connected crossing');
 assert.ok(v.hp<startHP);
});
