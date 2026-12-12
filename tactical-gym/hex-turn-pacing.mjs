import {impactSchedule} from './hex-impact-schedule.mjs';
// Presentation only. No changes to the order or outcomes of AI decisions.
export function turnLead(reduced=false){return reduced?60:240;}
export function enemyActionDelay(cues,result,reduced=false){if(!result)return 0;if(result.action==='wait')return reduced?0:70;if(reduced)return 60;return impactSchedule(cues).duration+32;}
export function turnStatus(phase,busy,outcome){return outcome?'ended':busy&&phase==='player'?'handoff':busy?'enemy':phase==='player'?'player':'enemy';}
