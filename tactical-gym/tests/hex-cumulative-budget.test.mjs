import test from 'node:test';import assert from 'node:assert/strict';
import {committedParticleBudget,particleBudget} from '../hex-presentation-budget.mjs';
import {divineFX} from '../hex-divine-fx.mjs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('all divine actions reserve particles without raising original limits',()=>{
 for(const coarse of [false,true])for(const action of ['strike','worldhammer','starfall','genesis','secondwind','gravitywell','rebirth']){
 const original=particleBudget(coarse),b=committedParticleBudget(coarse,divineFX(action)?.count??0);
 assert.equal(b.generic+b.divine,original.generic);assert.equal(b.environment,original.environment);
 assert.equal(b.total,coarse?40:70);assert.ok(b.divine<=(coarse?8:12));
 }
});
test('browser entrypoints parse even when WebGL is unavailable',()=>{
 for(const file of ['hex-view.mjs','hex-ui.mjs','hex-combat.mjs','audio.mjs'])execFileSync(process.execPath,['--check',fileURLToPath(new URL('../'+file,import.meta.url))]);
});
