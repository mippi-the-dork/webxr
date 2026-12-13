import assert from 'node:assert/strict';
import {MASTER_CATALOG} from '../../shared/procedural-audio/catalog.mjs';
import {weapons,advancedWeapons} from '../weapon-data.mjs';
import {events,weaponAudio,semanticEvent,eventPreset,resolvePresets,auditCatalog,evolutionLayerByBehavior} from './event-registry.mjs';
assert.equal(Object.keys(weaponAudio).length,30);
for(const w of weapons){assert.ok(weaponAudio[w.behavior],w.id);assert.ok(evolutionLayerByBehavior[w.behavior],w.id)}
for(const w of advancedWeapons){assert.ok(weaponAudio[w.behavior],w.id)}
for(const [key,e] of Object.entries(events)){assert.ok(e.gain>=0&&e.gain<=1);if(e.preset)assert.ok(resolvePresets(key,MASTER_CATALOG).length,key);else assert.equal(e.status,'fallback')}
assert.equal(semanticEvent('ram-blocked'),'vehicle.ram.blocked');assert.equal(eventPreset('gun'),weaponAudio.gun);assert.equal(eventPreset('not-a-real-event'),null);
const audit=auditCatalog(MASTER_CATALOG);assert.deepEqual(audit.missing,[]);assert.equal(audit.mapped.length+audit.unassigned.length,MASTER_CATALOG.length);console.log(JSON.stringify({mapped:audit.mapped.length,unassigned:audit.unassigned.length,events:Object.keys(events).length,base:weapons.length,advanced:advancedWeapons.length}));
