// Sundae School uses ordinary, editable custom parks with their own money and layout.
// A training game has no connection to campaign saves, community progress or proofs.
import {fresh,boardFor,tileAt,build} from './sim.mjs?v=20261208-25';
import {validateLevel} from './level-codec.mjs?v=20261208-25';
const f=(x,z,type,pattern='area')=>({x,z,type,pattern});
const practice=[
 {id:'timing',level:0,title:'Catch the beat',prompt:'Build one Mango stand and serve both cones.',tip:'Mango triggers on beat 1. The cone must be inside the stand’s colored reach when that beat happens.',goal:['mango'],money:1,machines:['mango'],lots:[[-2,1],[-1,1],[0,1]]},
 {id:'coverage',level:0,title:'Reach the path',prompt:'Move the Mango stand closer to the path so it can serve the cones.',tip:'Select the stand to see its reach. Tap a light grass plot to move it for free. A stand cannot serve a cone outside its pattern.',goal:['mango'],money:1,machines:['mango'],lots:[[-3,2],[-3,1],[-1,1]],initial:[f(-3,2,'mango')]},
 {id:'stack',level:0,minOrder:1,title:'Scoop in order',prompt:'Build two stands. Serve Mango on the bottom and Apple on top.',tip:'Read OUT left to right, from bottom scoop to top scoop. The order of stand triggers determines the order of the scoops.',goal:['mango','apple'],money:2,machines:['mango','apple'],lots:[[-3,1],[-2,-1],[1,1],[1,-1]]},
 {id:'speed',level:0,minOrder:3,title:'Take it slow',prompt:'Make two Mango scoops with just one stand. The ticket shows ½×: half a tile per beat.',tip:'Slow cones hop on the same beat, but travel a shorter distance. A stand can trigger again four beats later while the cone is nearby.',goal:['mango','mango'],pace:.5,money:1,machines:['mango'],lots:[[-3,1],[-2,1],[0,1]]},
 {id:'cherry',level:1,title:'Top it off',prompt:'Add a Cherry to each incoming Mango cone. The stone-base Mango stand farther down the path stays where it is.',tip:'A Cherry blocks additional scoops, but not hazards or removal. This park includes a fixed stand (you’ll meet them later) that cannot be moved.',goal:['mango','cherry'],input:['mango'],money:1,machines:['cherry'],fixed:[f(1,-1,'mango')],lots:[[0,1],[3,1],[1,-1]]},
 {id:'fast',level:1,minOrder:4,title:'Keep up!',prompt:'Serve Apple to 2× cones. Find a plot that reaches them on beat 2.',tip:'Fast cones travel two tiles between hops. Compare the stand’s reach with the cone’s position when it triggers.',goal:['apple'],pace:2,money:1,machines:['apple'],lots:[[-3,1],[-1,1],[2,1]]},
 {id:'clash',level:2,title:'Give each stand a turn',prompt:'Serve Mango, then Blackberry. Both stands trigger on beat 1.',tip:'Stands that target the same cone on the same beat cancel each other. Give the flavors separate opportunities.',goal:['mango','blackberry'],money:3,machines:['mango','blackberry'],lots:[[-3,1],[-3,-1],[1,1],[1,-1]]},
 {id:'unscoop',level:4,title:'One scoop too many',prompt:'The cones arrive with Mango and Apple. Remove only the Apple.',tip:'The Unscooper removes the top layer, including a Cherry, on beat 4.',goal:['mango'],input:['mango','apple'],money:2,machines:['reclaim'],lots:[[-3,1],[0,1],[3,1]]},
 {id:'fixed',level:5,title:'Work with the park',prompt:'A fixed Mango stand is already here. Complete the order without moving it.',tip:'Fixed Ice Cream Stands follow the same trigger rules as other stands, but cannot be moved, sold, or upgraded.',goal:['mango','apple'],money:1,machines:['apple'],fixed:[f(-3,1,'mango')],lots:[[-3,1],[-2,-1],[1,-1]]},
 {id:'patterns',level:6,title:'Reach across the grass',prompt:'The Mango stand is two tiles from the path. Upgrade its pattern to serve the cones.',tip:'Hold the stand to choose a pattern for $2 extra. The map’s compass letters match pattern directions. Reach changes; the trigger beat does not.',goal:['mango'],money:3,machines:['mango'],upgrades:true,lots:[[-3,2],[-1,2]],initial:[f(-3,2,'mango')]},
 {id:'hazard',level:7,title:'Log before scoop',prompt:'The incoming Mango will be knocked off by a log. Serve Apple after the hazard.',tip:'A log removes one top layer as the cone crosses it, before Ice Cream Stands trigger on that beat.',goal:['apple'],input:['mango'],money:1,machines:['apple'],logs:[{route:0,s:1}],lots:[[-2,1],[-3,1],[2,1]]},
 {id:'bird',level:8,title:'Save the spoiled scoop',prompt:'Remove the spoiled Mango and add a fresh one before the cones leave the park.',tip:'Hazards trigger before Ice Cream Stands on a beat. A spoiled scoop must be removed, not covered up.',goal:['mango'],input:['mango'],money:3,machines:['reclaim','mango'],birds:[{route:0,phase:1,period:4,drops:[3]}],lots:[[0,1],[1,-1],[-3,1],[3,1]]},
 {id:'lanes',level:9,title:'Choose a path',prompt:'Choose the path that delivers Mango. The fixed stand can only reach one path.',tip:'Green IN is Path A; blue IN is Path B. Select the stand to see its reach, then choose a path above Start Order. Watch the waiting cones move to its entrance.',goal:['mango'],money:1,machines:[],height:7,extraPaths:[[[-3,-2],[3,-2]]],fixed:[f(-3,-3,'mango')],lots:[[-3,-3]]}
];
export const PRACTICE=Object.freeze(practice);
export function availablePractice(level,order=0,all=false){return PRACTICE.filter(e=>all||e.level<level||e.level===level&&(e.minOrder??0)<=order);}
export function practicePark(id){
 const e=PRACTICE.find(e=>e.id===id);if(!e)throw RangeError('Unknown practice park');
 // Scenery uses the same production art as the campaign. Avoid training lots and both paths.
 const scenery=[[4,1,'tree'],[-4,2,'picnic'],[3,-2,'fountain'],[0,-2,'flowers']].filter(([x,z])=>!e.lots.some(([a,b])=>a===x&&b===z)&&!(e.extraPaths&&z===-2));
 return validateLevel({name:e.title,width:9,height:e.height??5,money:e.money,path:[[-3,0],[3,0]],extraPaths:structuredClone(e.extraPaths||[]),obstacles:scenery.map(([x,z])=>[x,z]),props:scenery.map(([x,z,type])=>({x,z,type})),lots:structuredClone(e.lots),fixtures:structuredClone(e.fixed||[]),logs:structuredClone(e.logs||[]),birds:structuredClone(e.birds||[]),machines:[...e.machines],upgrades:!!e.upgrades,orders:[{recipe:[...e.goal],count:2,required:2,pace:e.pace??1,gap:4,par:e.money,cartPar:e.machines.length||0,inputs:[{stack:[...(e.input||[])],...(e.extraPaths?{route:'choice'}:{})}]}]});
}
export function createPracticeGame(id){
 const park=practicePark(id),g=fresh(0,park),board=boardFor(g),e=PRACTICE.find(x=>x.id===id);
 for(const m of e.initial||[]){if(!build(g,tileAt(m.x,m.z,board).id,m.type,m.pattern))throw Error('Invalid training layout');}
 return g;
}
// A lesson may be launched only from a stable park, never by interrupting production.
export function practiceAllowed(game,{paused=false,debug=false,test=false,pending=false,creator=false}={}){
 return !!game&&['plan','failed','complete','won'].includes(game.phase)&&!paused&&!debug&&!test&&!pending&&!creator;
}
