import test from 'node:test';
import assert from 'node:assert/strict';
import {practice,copy,endRound,unit,targets,act} from '../hex-combat.mjs';
import {forecast,actionOverlay,combatCues} from '../hex-presentation.mjs';
test('forecast matches committed enemy phase and leaves state unchanged',()=>{const s=practice(),before=copy(s),f=forecast(s),next=copy(s);endRound(next);assert.deepEqual(s,before);for(const u of s.units.filter(u=>u.team==='player'))assert.equal(f.damage.find(d=>d.id===u.id)?.amount??0,u.hp-unit(next,u.id).hp);assert.equal(f.outcome,next.outcome);});
test('move and terrain overlays use authoritative previews',()=>{const s=practice(),before=copy(s),move=targets(s,'v','move')[0],raise=targets(s,'g','raise')[0];assert.equal(actionOverlay(s,'v','move',move).path.at(-1),move);assert.ok(actionOverlay(s,'g','raise',raise).terrain.some(t=>t.pos===raise&&t.to===t.from+1));assert.equal(actionOverlay(s,'v','move',-1),null);assert.deepEqual(s,before);});

test('committed movement cues contain actual route without mutating state',()=>{const s=practice(),before=copy(s),p=targets(s,'v','move')[0];assert.ok(act(s,'v','move',p).ok);const after=copy(s),c=combatCues(before,s);assert.equal(c.moves[0].id,'v');assert.equal(c.moves[0].path.at(-1),p);assert.equal(c.events[0].type,'action');assert.deepEqual(s,after);});
test('terrain feedback reports exact committed elevation',()=>{const s=practice(),before=copy(s),p=targets(s,'g','raise')[0];assert.ok(act(s,'g','raise',p).ok);assert.ok(combatCues(before,s).terrain.some(t=>t.pos===p&&t.to===t.from+1));});
