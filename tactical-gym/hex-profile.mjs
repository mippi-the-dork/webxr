// Local profile. Only expedition settlements are eligible; sandbox outcomes never enter this ledger.
import {ENCOUNTERS} from './hex-encounters.mjs';
export const PROFILE_KEY='tectonic-tactics.hex.profile.v1';
export const ACCOMPLISHMENTS=[
 {id:'first',name:'First Victory',description:'Win an expedition encounter.',test:p=>p.victories>=1},
 {id:'intact',name:'Everyone Home',description:'Win with all three heroes alive.',test:p=>Object.values(p.encounters).some(e=>e.intact)},
 {id:'flawless',name:'Untouched',description:'Win with all three heroes at full HP.',test:p=>Object.values(p.encounters).some(e=>e.flawless)},
 {id:'warden',name:'Break the Line',description:'Defeat Iron Warden.',test:p=>!!p.encounters.warden?.wins},
 {id:'oracle',name:'Weather the Storm',description:'Defeat Storm Oracle.',test:p=>!!p.encounters.oracle?.wins},
 {id:'titan',name:'Topple the Titan',description:'Defeat Stone Titan.',test:p=>!!p.encounters.titan?.wins},
 {id:'expedition',name:'Expedition Complete',description:'Complete a twelve-, twenty-four- or thirty-six-battle expedition.',test:p=>p.completed>=1},
 {id:'variety',name:'Field Experience',description:'Win ten different expedition encounters.',test:p=>Object.keys(p.encounters).length>=10}
];
export function newProfile(){return {version:1,recorded:[],completedRuns:[],victories:0,defeats:0,completed:0,encounters:{}};}
export function validProfile(p){return !!p&&p.version===1&&Array.isArray(p.recorded)&&p.recorded.every(x=>typeof x==='string')&&new Set(p.recorded).size===p.recorded.length&&Array.isArray(p.completedRuns)&&p.completedRuns.every(x=>typeof x==='string')&&['victories','defeats','completed'].every(k=>Number.isInteger(p[k])&&p[k]>=0)&&p.encounters&&Object.entries(p.encounters).every(([id,e])=>Object.hasOwn(ENCOUNTERS,id)&&Number.isInteger(e.wins)&&e.wins>0&&Number.isInteger(e.bestRound)&&e.bestRound>0&&Number.isInteger(e.bestHP)&&e.bestHP>=0&&e.bestHP<=29&&typeof e.intact==='boolean'&&typeof e.flawless==='boolean');}
export function recordExpedition(p,r){if(!r?.runId)return false;let changed=false;for(const [i,b] of r.history.entries()){const key=r.runId+':'+i;if(p.recorded.includes(key)||!Object.hasOwn(ENCOUNTERS,b.node))continue;p.recorded.push(key);changed=true;if(b.outcome!=='victory'){p.defeats++;continue;}p.victories++;const hp=b.hp.v+b.hp.r+b.hp.g,intact=Object.values(b.hp).every(n=>n>0),flawless=b.hp.v===12&&b.hp.r===8&&b.hp.g===9;const old=p.encounters[b.node];p.encounters[b.node]={wins:(old?.wins??0)+1,bestRound:Math.min(old?.bestRound??Infinity,b.round),bestHP:Math.max(old?.bestHP??0,hp),intact:!!old?.intact||intact,flawless:!!old?.flawless||flawless};}
 if(r.status==='victory'&&[12,24,36].includes(r.length)&&!p.completedRuns.includes(r.runId)){p.completedRuns.push(r.runId);p.completed++;changed=true;}return changed;}
export function accomplishments(p){return ACCOMPLISHMENTS.map(a=>({id:a.id,name:a.name,description:a.description,earned:a.test(p)}));}
export function mastery(p,id){const e=p.encounters[id];return !e?'Uncleared':e.flawless?'Flawless':e.intact?'Squad intact':'Cleared';}
