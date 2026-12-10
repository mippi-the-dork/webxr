import test from 'node:test';
import assert from 'node:assert/strict';
import {ENCOUNTERS,encounterState,objectiveInfo} from '../hex-encounters.mjs';
import {newExpedition,rewardOptions,routeOptions,settleBattle,chooseReward,enterNode,validExpedition,expeditionCheckpoint} from '../hex-expedition.mjs';
import {validState,unit,act,endRound} from '../hex-combat.mjs';
test('all first-act layouts validate with hex geometry',()=>{for(const id of Object.keys(ENCOUNTERS)){const s=encounterState(id);assert.ok(validState(s),id);assert.equal(s.encounter,id);assert.ok(objectiveInfo(s).goal);}});
test('objective outcomes use real hex combat',()=>{const escort=encounterState('escort');const g=unit(escort,'g');g.pos=escort.objective.zone[0];assert.ok(act(escort,'v','move',escort.coordinates.findIndex(([q,r])=>q===-2&&r===-1)).ok);assert.equal(escort.outcome,'victory');const defend=encounterState('defend');unit(defend,'b').pos=defend.objective.zone[0];assert.ok(act(defend,'v','move',defend.coordinates.findIndex(([q,r])=>q===-2&&r===-1)).ok);assert.equal(defend.outcome,'defeat');});
test('first act progression carries health and upgrades and round-trips saves',()=>{const r=newExpedition(7);assert.ok(validExpedition(r));for(const node of ['survive','ford','warden','quarry','survive','causeway','oracle','redoubt','survive','ravine','titan',null]){r.battle.outcome='victory';assert.ok(settleBattle(r));assert.ok(validExpedition(r));const pick=rewardOptions(r).find(x=>x!=='skip'&&x!=='recover')??'skip';assert.ok(chooseReward(r,pick));assert.ok(validExpedition(expeditionCheckpoint(r)));if(node){assert.ok(routeOptions(r).includes(node));assert.ok(enterNode(r,node));assert.ok(validExpedition(r));}}assert.equal(r.status,'victory');assert.equal(r.history.length,12);});

test('legacy four-battle saves retain their length',()=>{const r=newExpedition(1);delete r.length;assert.ok(validExpedition(r));});
