// A private, disposable presentation simulation. Never a campaign checkpoint.
import {fresh,boardFor,tileAt,build,start,step,PLAN_BUILD_SECONDS} from './sim.mjs?v=20261209-replace1';
import {validateLevel} from './level-codec.mjs?v=20261208-25';
export function createTitlePark(){
 const park=validateLevel({name:'Scoop Loop',width:11,height:7,money:8,path:[[-4,0],[2,0],[2,2],[4,2]],obstacles:[[-4,-2],[-1,-2],[3,-2],[-3,2],[0,2],[4,-1]],props:[{x:-4,z:-2,type:'tree'},{x:-1,z:-2,type:'fountain'},{x:3,z:-2,type:'tree'},{x:-3,z:2,type:'picnic'},{x:0,z:2,type:'flowers'},{x:4,z:-1,type:'tree'}],machines:['mango','apple','blueberry','cherry'],orders:[{recipe:['mango','apple','blueberry','cherry'],count:12,required:1,pace:1,phase:1,gap:4,par:8,cartPar:4,inputs:[{stack:[]}]}]});
 const g=fresh(0,park),b=boardFor(g);
 for(const [x,z,type] of [[-4,1,'mango'],[-3,-1,'apple'],[-2,1,'blueberry'],[-1,-1,'cherry']]){if(!build(g,tileAt(x,z,b).id,type))throw Error('Invalid title park stand');}
 step(g,PLAN_BUILD_SECONDS);start(g);return g;
}
export function advanceTitlePark(g,dt){step(g,dt);return g.phase==='run'?g:createTitlePark();}
