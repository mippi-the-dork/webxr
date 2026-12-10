// Private, disposable late-game presentation simulation.
import {fresh,boardFor,tileAt,build,start,step,PLAN_BUILD_SECONDS} from './sim.mjs?v=20261209-replace1';
import {validateLevel} from './level-codec.mjs?v=20261208-25';
const scenery=[[-6,-4,'tree'],[-3,-4,'flowers'],[0,-4,'tree'],[3,-4,'shrub'],[5,-4,'tree'],[-6,-1,'shrub'],[-4,0,'flowers'],[-2,0,'fountain'],[1,-1,'picnic'],[5,0,'tree'],[-6,2,'tree'],[-4,3,'picnic'],[-2,3,'flowers'],[1,3,'tree'],[4,3,'flowers'],[5,2,'shrub']];
export function createTitlePark(){
 const park=validateLevel({name:'Scoop Loop',width:13,height:9,money:24,path:[[-5,-2],[4,-2],[4,1],[-5,1],[-5,3]],obstacles:scenery.map(([x,z])=>[x,z]),props:scenery.map(([x,z,type])=>({x,z,type})),machines:['mango','apple','blueberry','cherry','strawberry','tangerine','reclaim'],upgrades:true,fixtures:[{x:-5,z:-3,type:'mango'}],logs:[{route:0,s:12}],orders:[{recipe:['mango','apple','blueberry','strawberry','tangerine','cherry'],count:12,required:1,pace:1,phase:1,gap:4,par:24,cartPar:7,inputs:[{stack:[]}]}]});
 const g=fresh(0,park),b=boardFor(g);
 for(const [x,z,type,pattern] of [[-4,-3,'apple','south'],[-3,-3,'blueberry','south'],[-2,-3,'strawberry','area'],[2,-3,'tangerine','area'],[3,0,'reclaim','area'],[-1,2,'cherry','area']])if(!build(g,tileAt(x,z,b).id,type,pattern))throw Error('Invalid title park stand '+type);
 step(g,PLAN_BUILD_SECONDS);if(!start(g))throw Error('Title park failed to start');return g;
}
export function advanceTitlePark(g,dt){step(g,dt);return g.phase==='run'?g:createTitlePark();}
