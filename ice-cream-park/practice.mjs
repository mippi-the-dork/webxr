// Practice parks are independent simulations. Nothing reads the current layout,
// consumes the player's money or writes progress. They never predict a live puzzle.
import {fresh,boardFor,step,start,machineCover,beatNumber} from './sim.mjs?v=20261208-25';
const fixture=(x,type,z=1,pattern='area')=>({x,z,type,pattern});
const exercises=[
 {id:'timing',level:0,title:'Catch the beat',prompt:'Mango triggers on beat 1. Which stand catches the normal-speed cone?',goal:['mango'],choices:[
  {label:'Stand A',stands:[fixture(-2,'mango')]},{label:'Stand B',stands:[fixture(-1,'mango')]}],tip:'A cone must be inside the pattern on the trigger beat, not just pass through it.'},
 {id:'coverage',level:0,title:'Reach the path',prompt:'Which stand has a pattern that can reach a cone on the path?',goal:['mango'],choices:[
  {label:'Near the path',stands:[fixture(-3,'mango')]},{label:'Far from the path',stands:[fixture(-3,'mango',2)]}],tip:'Colored squares show reach. A stand cannot add scoops outside its pattern.'},
 {id:'stack',level:0,title:'Scoop in order',prompt:'Mango goes on the bottom, Apple on top. Which arrangement serves the ticket?',goal:['mango','apple'],choices:[
  {label:'Mango near IN',stands:[fixture(-3,'mango'),fixture(-2,'apple',-1)]},{label:'Apple near IN',stands:[fixture(1,'mango'),fixture(-2,'apple',-1)]}],tip:'The order of the triggers determines the stack, from bottom to top.'},
 {id:'speed',level:0,minOrder:3,title:'Take it slow',prompt:'Which cone can collect two Mango scoops from this one stand?',goal:['mango','mango'],choices:[
  {label:'½× slow cone',pace:.5,stands:[fixture(-2,'mango')]},{label:'2× fast cone',pace:2,stands:[fixture(-2,'mango')]}],tip:'A slow cone travels half a tile per beat; it can still be in reach four beats later.'},
 {id:'cherry',level:1,title:'Top it off',prompt:'The cone needs Mango with a Cherry on top. Which arrangement protects it from the later Mango trigger?',goal:['mango','cherry'],input:['mango'],choices:[
  {label:'Cherry before Mango',stands:[fixture(0,'cherry'),fixture(1,'mango',-1)]},{label:'Cherry too far away',stands:[fixture(3,'cherry'),fixture(1,'mango',-1)]}],tip:'A Cherry blocks additional scoops, but does not protect against hazards.'},
 {id:'fast',level:1,minOrder:4,title:'Keep up!',prompt:'The fast cone travels two tiles each beat. Which Apple stand is in reach when beat 2 triggers?',goal:['apple'],choices:[
  {label:'Stand farther along',pace:2,stands:[fixture(-1,'apple')]},{label:'Stand by IN',pace:2,stands:[fixture(-3,'apple')]}],tip:'Fast cones still move through every tile, but may skip nearby trigger opportunities.'},
 {id:'clash',level:2,title:'Give each stand a turn',prompt:'Mango and Blackberry both trigger on beat 1. Which arrangement adds both scoops?',goal:['mango','blackberry'],choices:[
  {label:'Separate coverage',stands:[fixture(-3,'mango'),fixture(1,'blackberry')]},{label:'Overlapping coverage',stands:[fixture(-3,'mango'),fixture(-3,'blackberry',-1)]}],tip:'Two stands targeting the same cone on the same beat cancel each other, even if one would have done nothing.'},
 {id:'unscoop',level:4,title:'One scoop too many',prompt:'This cone has Mango and Apple, but the ticket only needs Mango. Which stand removes the extra scoop?',goal:['mango'],input:['mango','apple'],choices:[
  {label:'Unscooper',stands:[fixture(0,'reclaim')]},{label:'Cherry',stands:[fixture(0,'cherry')]}],tip:'The Unscooper removes exactly one top layer, including a Cherry.'},
 {id:'fixed',level:5,title:'Work with the park',prompt:'The fixed Mango stand already adds a scoop. Which second stand completes the order?',goal:['mango','apple'],choices:[
  {label:'Apple after Mango',stands:[fixture(-3,'mango'),fixture(-2,'apple',-1)]},{label:'Another Mango',stands:[fixture(-3,'mango'),fixture(1,'mango',-1)]}],tip:'Fixed Ice Cream Stands follow normal trigger rules. You cannot move or remove them.'},
 {id:'patterns',level:6,title:'Reach across the grass',prompt:'Which upgraded pattern reaches two tiles north to the path?',goal:['mango'],choices:[
  {label:'North reach',stands:[fixture(-3,'mango',2,'north')]},{label:'South reach',stands:[fixture(-3,'mango',2,'south')]}],tip:'An upgraded pattern changes the affected tiles. It does not change the trigger beat.'},
 {id:'hazard',level:7,title:'Log before scoop',prompt:'The log removes the incoming Mango. Which flavor should the stand add after the log?',goal:['apple'],input:['mango'],logs:[{route:0,s:1}],choices:[
  {label:'Apple on beat 2',stands:[fixture(-2,'apple')]},{label:'Mango on beat 1',stands:[fixture(-3,'mango')]}],tip:'The log acts as the cone crosses it, before a stand triggers on that beat.'},
 {id:'bird',level:8,title:'Save the spoiled scoop',prompt:'The bird spoils Mango on beat 4. Which stand can remove it before a fresh Mango is added?',goal:['mango'],input:['mango'],birds:[{route:0,phase:1,period:4,drops:[3]}],choices:[
  {label:'Unscooper on beat 4',stands:[fixture(0,'reclaim'),fixture(1,'mango',-1)]},{label:'Only add Mango',stands:[fixture(1,'mango',-1)]}],tip:'Birds trigger before stands on a beat. A spoiled layer must be removed, not covered up.'},
 {id:'lanes',level:9,title:'Choose a path',prompt:'The Mango stand reaches Path A, not Path B. Which path serves the order?',goal:['mango'],extraPaths:[[[-3,-2],[3,-2]]],choices:[
  {label:'Path A',route:0,stands:[fixture(-3,'mango')]},{label:'Path B',route:1,stands:[fixture(-3,'mango')]}],tip:'A cone follows its assigned path. A stand only serves cones in its pattern.'}
];
export const PRACTICE=Object.freeze(exercises);
export function availablePractice(level,order=0,all=false){return PRACTICE.filter(e=>all||e.level<level||e.level===level&&(e.minOrder??0)<=order);}
export function practicePark(id,choice){
 const e=PRACTICE.find(e=>e.id===id),c=e?.choices[choice];if(!c)throw RangeError('Unknown practice choice');
 return {name:e.title,width:9,height:5,money:4,path:[[-3,0],[3,0]],extraPaths:structuredClone(e.extraPaths||[]),obstacles:[],fixtures:structuredClone(c.stands),logs:structuredClone(e.logs||[]),birds:structuredClone(e.birds||[]),machines:[],upgrades:false,orders:[{recipe:[...e.goal],count:1,required:1,pace:c.pace??1,gap:4,par:0,cartPar:0,inputs:[{stack:[...(e.input||[])],...(e.extraPaths?{route:'choice'}:{})}]}]};
}
export function beginPractice(id,choice){const park=practicePark(id,choice),g=fresh(0,park);g.routeChoice=PRACTICE.find(e=>e.id===id).choices[choice].route??0;start(g);return {id,choice,g,beat:0,events:[]};}
export function advancePractice(p,finish=false){
 if(p.g.phase!=='run')return p;
 do{step(p.g,1-p.g.beatTime);p.beat++;p.events=p.g.events.filter(e=>['process','hazard','conflict','enter','exit'].includes(e.kind));}while(finish&&p.g.phase==='run'&&p.beat<24);
 return p;
}
export function practiceSnapshot(p){
 const g=p.g,b=boardFor(g),c=g.carriers[0],r=g.results[0],s=c?.s??(r?b.length:-1),stack=c?.stack??r?.stack??g.customLevel.orders[0].inputs[0].stack;
 return {beat:p.beat?beatNumber(g.pulse):0,tick:p.beat,done:g.phase!=='run',ok:r?.ok??false,position:s,route:c?.route??r?.route??g.routeChoice,paths:b.tiles.filter(t=>t.s!==undefined).map(t=>({x:t.x,z:t.z,s:t.s,route:t.route})),stack,expected:g.customLevel.orders[0].recipe,
  stands:g.machines.flatMap((m,id)=>m?[{type:m.type,x:b.tiles[id].x,z:b.tiles[id].z,reach:machineCover(id,m,b).map(t=>({s:t.s,route:t.route}))}]:[]),
  logs:b.logs.map(l=>l.s),birdDrops:b.birds.flatMap(b=>b.drops),history:c?.history??r?.history??[],events:p.events,pace:g.customLevel.orders[0].pace};
}
export function practiceOutcome(id,choice){const p=beginPractice(id,choice);advancePractice(p,true);return practiceSnapshot(p);}
