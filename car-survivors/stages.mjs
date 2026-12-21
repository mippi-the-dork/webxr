import { STAGES, MODES, SLOT_PROGRESSION } from './tuning.mjs';
export const stages=STAGES;
export const modes=MODES;
export function stageById(id){return stages.find(x=>x.id===id)||stages[0]}
export function modeById(id){return modes.find(x=>x.id===id)||modes[0]}
export function available(p,item){const u=item.unlock;if(typeof u==='string')return !!(p.stageRecords?.[u]?.wins);return p.best>=u}
export function rulesFor(stageId,modeId,slots={}){const stage=stageById(stageId),mode=modeById(modeId);const weaponSlots=Math.max(SLOT_PROGRESSION.base,Math.min(SLOT_PROGRESSION.max,slots.weaponSlots??SLOT_PROGRESSION.base)),equipmentSlots=Math.max(SLOT_PROGRESSION.base,Math.min(SLOT_PROGRESSION.max,slots.equipmentSlots??SLOT_PROGRESSION.base));return {stage:stage.id,mode:mode.id,duration:stage.duration,pressure:stage.pressure,weights:stage.weights,clock:mode.clock,speed:mode.speed,threat:mode.threat,endless:mode.endless,slots:mode.slots===1?1:weaponSlots,equipmentSlots}}
export function circuitTime(s){return s.rules.endless?s.time%s.rules.duration:Math.min(s.time,s.rules.duration)}
export function cycleIndex(s){return s.rules.endless?Math.floor(s.time/s.rules.duration):0}
export function stageColor(s,i){return '#'+stageById(s.rules.stage).palette[i].toString(16).padStart(6,'0')}
