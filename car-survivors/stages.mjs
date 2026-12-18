import { STAGES, MODES } from './tuning.mjs';
export const stages=STAGES;
export const modes=MODES;
export function stageById(id){return stages.find(x=>x.id===id)||stages[0]}
export function modeById(id){return modes.find(x=>x.id===id)||modes[0]}
export function available(p,item){return p.best>=item.unlock}
export function rulesFor(stageId,modeId){const stage=stageById(stageId),mode=modeById(modeId);return {stage:stage.id,mode:mode.id,duration:stage.duration,pressure:stage.pressure,weights:stage.weights,clock:mode.clock,speed:mode.speed,threat:mode.threat,endless:mode.endless,slots:mode.slots}}
export function circuitTime(s){return s.rules.endless?s.time%s.rules.duration:Math.min(s.time,s.rules.duration)}
export function cycleIndex(s){return s.rules.endless?Math.floor(s.time/s.rules.duration):0}
export function stageColor(s,i){return '#'+stageById(s.rules.stage).palette[i].toString(16).padStart(6,'0')}
