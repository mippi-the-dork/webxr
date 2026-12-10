import test from 'node:test';
import assert from 'node:assert/strict';
import {practice,copy,endRound,unit,targets} from '../hex-combat.mjs';
import {forecast,actionOverlay} from '../hex-presentation.mjs';
test('forecast matches committed enemy phase and leaves state unchanged',()=>{const s=practice(),before=copy(s),f=forecast(s),next=copy(s);endRound(next);assert.deepEqual(s,before);for(const u of s.units.filter(u=>u.team==='player'))assert.equal(f.damage.find(d=>d.id===u.id)?.amount??0,u.hp-unit(next,u.id).hp);assert.equal(f.outcome,next.outcome);});
test('move and terrain overlays use authoritative previews',()=>{const s=practice(),before=copy(s),move=targets(s,'v','move')[0],raise=targets(s,'g','raise')[0];assert.equal(actionOverlay(s,'v','move',move).path.at(-1),move);assert.ok(actionOverlay(s,'g','raise',raise).terrain.some(t=>t.pos===raise&&t.to===t.from+1));assert.equal(actionOverlay(s,'v','move',-1),null);assert.deepEqual(s,before);});
