import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {beatBob} from '../presentation.mjs';
import {carrierPose} from '../cone-motion.mjs';
import {PATH_BEAT_COLORS,pathBeatColorHex,PATH_IDENTITIES} from '../path-visuals.mjs';
import {modifierVisual} from '../onboarding.mjs';
import {coneArt,ghostCone2D,flyingBird2D} from '../park-2d.mjs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('path contrast is increased in lightness and shared by all views',()=>{
 const luma=n=>.2126*((n>>16)&255)+.7152*((n>>8)&255)+.0722*(n&255);
 const old=[0xe5bf86,0xe1b981,0xddb47d,0xd9af79].map(luma),now=PATH_BEAT_COLORS.map(luma);
 for(let i=1;i<4;i++)assert.ok(now[i-1]-now[i]>=2*(old[i-1]-old[i]),'adjacent beat separation '+i);
 assert.equal(pathBeatColorHex(4),pathBeatColorHex(0));
 assert.match(read('park-art.mjs'),/pathBeatColors=PATH_BEAT_COLORS/);
 for(const f of ['main.mjs','creative.mjs','park-card.mjs'])assert.match(read(f),/pathBeatColorHex\(/);
});
test('route B gate colors reverse consistently and four text-independent swatches render',()=>{
 assert.deepEqual(PATH_IDENTITIES.map(x=>[x.entrance,x.exit]),[['#75af8e','#d65d6b'],['#558ecb','#e89a48']]);
 const h=modifierVisual('lane',()=>''),colors=[...h.matchAll(/--gate-dot:(#[a-f0-9]+)/g)].map(m=>m[1]);
 assert.deepEqual(colors,PATH_IDENTITIES.flatMap(x=>[x.entrance,x.exit]));
 assert.match(h,/Blue entrance to orange exit/);assert.match(h,/Green entrance to pink exit/);
 assert.match(read('style.css'),/--gate-in:#558ecb;--gate-out:#e89a48/);
 assert.match(read('modifier-guide.mjs'),/Path B \(blue IN, orange OUT\)/);
 assert.match(read('help-content.mjs'),/Blue entrance to orange exit/);
});
test('all three bar divisions remain visible over the fill',()=>{
 assert.equal((read('index.html').match(/class="segment-notch"/g)||[]).length,3);
 for(const [i,p] of [[1,25],[2,50],[3,75]])assert.match(read('style.css'),new RegExp('segment-notch:nth-of-type\\('+i+'\\)\\{left:'+p+'%\\}'));
});
test('beat hop has a planted trigger moment and ballistic flight, with distance depending on speed',()=>{
 for(const amplitude of [.20,.18]){
  assert.equal(beatBob(0,amplitude),0);assert.equal(beatBob(1,amplitude),0);
  assert.equal(beatBob(.5,amplitude),amplitude);
  for(const f of [.03,.06,.95,.97])assert.equal(beatBob(f,amplitude),0);
  assert.ok(beatBob(.15,amplitude)>amplitude*.35);
  assert.ok(beatBob(.90,amplitude)>0);
  for(let n=0;n<=100;n++){const y=beatBob(n/100,amplitude);assert.ok(y>=0&&y<=amplitude);}
  assert.ok(Math.abs(beatBob(.25,amplitude)-beatBob(.75,amplitude))<1e-9);
 }
 for(const speed of [.5,1,2])for(let n=0;n<8;n++){
  const s=n*speed;assert.equal(beatBob(s/speed%1),0);
  assert.equal(beatBob((s+speed/2)/speed%1),.20);
 }
 const main=read('main.mjs');assert.match(main,/carrierPose\(game.beatTime\/BEAT,\{ghost:c.ghost,delivery:c.delivery,reduced\}\)/);
 assert.match(main,/v.body.position.y=pose.lift/);
 for(let i=0;i<=100;i++){const f=i/100;assert.equal(carrierPose(f).lift,beatBob(f));assert.equal(carrierPose(f,{ghost:true}).lift,beatBob(f));}
 assert.match(main,/2\.13\+\(reduced\?0:beatBob\(game.beatTime\/BEAT,.20\)\)/);assert.match(main,/flyingBird2D\(ctx,t.x,t.z,t.dx,t.dz,reduced\?0:game.pulse\+game.beatTime\/BEAT\)/);assert.match(main,/pose=carrierPose\(f,\{ghost:c.ghost,reduced\}\)/);assert.match(main,/lift:pose.lift/);
 // 2D artwork translates the cone after painting its ground shadow.
 const calls=[];const ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>calls.push([k,...args]);}});
 coneArt(ctx,0,0,['mango'],{lift:.20});assert.ok(calls.some(c=>c[0]==='translate'&&c[1]===0&&c[2]===-.20));
 calls.length=0;flyingBird2D(ctx,0,0,1,0,.5);assert.ok(calls.some(c=>c[0]==='translate'&&c[1]===0&&Math.abs(c[2]+.28)<1e-9));
});
test('cheat presets leave the normal gameplay and progression HUD visually unmarked',()=>{
 const main=read('main.mjs');
 assert.doesNotMatch(read('index.html'),/debug-progress-flag/);assert.doesNotMatch(read('style.css'),/debug-progress-flag/);
 assert.doesNotMatch(main,/SIMULATED PROGRESS|ISOLATED PLAYTEST|debug-progress-flag|msg\('Playtest:/);
 assert.match(main,/dialog-kicker'\)\.textContent='PROGRESS'/);
 assert.match(main,/if\(practiceSession\|\|testOriginal\|\|debugSession\)return/);
});

test('staged cones share the live hop without moving their ground shadow or rebuilding sprites',()=>{
 const main=read('main.mjs');
 assert.match(main,/ghostCone2D\(ctx,x,y,c.stack,opts,rank\?\.32:\.62,rank\?\.84:1,pose.lift\)/);
 const calls=[],ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>calls.push([k,...args]);}});
 const oldDocument=globalThis.document;let canvases=0;
 globalThis.document={createElement(){canvases++;return {getContext:()=>ctx};}};
 try{
  for(const scale of [1,.84]){
   const samples=[];
   for(const fraction of [0,.5,1]){
    calls.length=0;
    ghostCone2D(ctx,3,4,['mango'],{rim:'#test-hop'},.62,scale,beatBob(fraction));
    const draw=calls.find(c=>c[0]==='drawImage'),shadow=calls.filter(c=>c[0]==='ellipse').at(-1);
    samples.push({draw,shadow});
   }
   const [low,high,land]=samples;
   assert.equal(low.draw[1],high.draw[1]);
   assert.equal(low.draw[2],high.draw[2]);
   assert.ok(Math.abs(low.draw[3]-high.draw[3]-.20*scale)<1e-9);
   assert.equal(low.draw[3],land.draw[3]);
   assert.deepEqual(low.shadow,high.shadow);
   assert.deepEqual(high.shadow,land.shadow);
  }
  assert.equal(canvases,1);
 }finally{if(oldDocument===undefined)delete globalThis.document;else globalThis.document=oldDocument;}
});
