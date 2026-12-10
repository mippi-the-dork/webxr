// Isolated hex expedition. Reward contract reuses the frozen Catalog 14 selector.
import {encounterState,ENCOUNTERS} from './hex-encounters.mjs';
import {CLASSES,MODIFIERS,validState,unit,checkpoint} from './hex-combat.mjs';
import {rewardOptions as catalogRewards,chooseReward as catalogChoose} from './expedition.mjs';
export const EXPEDITION_KEY='tectonic-tactics.hex.expedition.v1';
const ids=['v','r','g'],kinds={v:'vanguard',r:'ranger',g:'geomancer'};
const hpFull=()=>Object.fromEntries(ids.map(id=>[id,CLASSES[kinds[id]].hp]));
function battle(id,hp,mods){const s=encounterState(id,hp,mods);s.expedition=true;return s;}
export const JOBS=Object.keys(MODIFIERS).filter(id=>MODIFIERS[id].job);
export function expeditionLength(r){return r.length??4;}
export function newExpedition(seed=1,startingJob=null){if(startingJob!==null&&!JOBS.includes(startingJob))throw Error('Invalid starting job');const hp=hpFull(),modifiers=startingJob?[startingJob]:[];return {version:1,catalog:14,length:12,startingJob,seed:seed>>>0,stage:0,node:'ridge',status:'battle',hp,modifiers,history:[],rewards:[],battle:battle('ridge',hp,modifiers)};}
export function rewardOptions(r){return catalogRewards(r).filter(id=>id==='recover'||id==='skip'||Object.hasOwn(MODIFIERS,id));}
const pools=[['ford','watchtower','orchard','spillway'],['quarry','causeway','switchback','terraces'],['redoubt','ravine','citadel','crownpath']];
export function routeOptions(r){if(r.status!=='route'||r.stage+1>=expeditionLength(r))return [];const next=r.stage+1,act=Math.floor(next/4);if(next%4===3)return [['warden','oracle','titan'][act]];if(next%4===1)return ['survive','defend','capture',...(r.hp.g>0?['escort']:[])];return pools[act].filter(id=>!r.history.some(h=>h.node===id));}
export function settleBattle(r){if(r.status!=='battle'||!r.battle.outcome)return false;r.hp=Object.fromEntries(ids.map(id=>[id,unit(r.battle,id).hp]));r.history.push({node:r.node,outcome:r.battle.outcome,hp:{...r.hp},round:r.battle.round});r.status=r.battle.outcome==='victory'?'reward':'defeat';return true;}
export function chooseReward(r,id){if(!rewardOptions(r).includes(id)||!catalogChoose(r,id))return false;if(r.stage===expeditionLength(r)-1)r.status='victory';return true;}
export function enterNode(r,id){if(!routeOptions(r).includes(id))return false;r.stage++;r.node=id;r.battle=battle(id,r.hp,r.modifiers);r.status='battle';return true;}
export function validExpedition(r){try{return r?.version===1&&r.catalog===14&&Number.isInteger(r.seed)&&r.seed>=0&&r.seed<=0xffffffff&&Number.isInteger(r.stage)&&r.stage>=0&&[4,12].includes(expeditionLength(r))&&r.stage<expeditionLength(r)&&Object.hasOwn(ENCOUNTERS,r.node)&&['battle','reward','route','victory','defeat'].includes(r.status)&&ids.every(id=>Number.isInteger(r.hp[id])&&r.hp[id]>=0&&r.hp[id]<=CLASSES[kinds[id]].hp)&&Array.isArray(r.modifiers)&&new Set(r.modifiers).size===r.modifiers.length&&r.modifiers.every(id=>Object.hasOwn(MODIFIERS,id))&&Array.isArray(r.history)&&Array.isArray(r.rewards)&&r.history.length===r.stage+(r.status==='battle'?0:1)&&r.rewards.length===r.stage+(['route','victory'].includes(r.status)?1:0)&&validState(r.battle)&&r.battle.expedition===true&&r.battle.encounter===r.node&&ids.every(id=>unit(r.battle,id)?.kind===kinds[id])&&JSON.stringify(r.battle.modifiers)===JSON.stringify(r.status==='route'||r.status==='victory'?r.battle.modifiers:r.modifiers);}catch{return false;}}
export function expeditionCheckpoint(r){return {...structuredClone(r),battle:checkpoint(r.battle)};}
