import test from 'node:test';
import assert from 'node:assert/strict';
import {hexDisk,hexNeighbor} from '../hex.mjs';
import {createBattlefield,distance,facing,frontal,rear,movementRoutes,hexRayInterval,clearLine,shoveLanding,encodeBattlefield,decodeBattlefield} from '../hex-battlefield.mjs';
const field=(coords=hexDisk(2))=>createBattlefield(coords.map(coord=>({coord,h:0})));
const at=(f,q,r)=>f.board.index([q,r]);
const hero=(f,q=0,r=0)=>({id:'v',pos:at(f,q,r),hp:12,face:0});
test('six-direction movement, holes, blockers and mud cost',()=>{
 const f=field(hexDisk(2).filter(([q,r])=>q!==0||r!==-1)),u=hero(f),blocker={id:'b',pos:at(f,1,0),hp:1};
 f.tiles[at(f,0,1)].surface='mud';f.tiles[at(f,-1,0)].wall=true;
 const routes=movementRoutes(f,[u,blocker],u,{budget:1});
 assert.equal(routes.size,2);assert.ok(routes.has(at(f,-1,1)));assert.ok(routes.has(at(f,1,-1)));
 assert.ok(movementRoutes(f,[u],u,{budget:1,ignoreMud:true}).has(at(f,0,1)));
});
test('safe steps, damaging drops terminate and Reposition climbs two',()=>{
 const f=field([[0,0],[1,0],[2,0],[-1,1]]),u=hero(f);
 f.tiles[u.pos].h=2;f.tiles[at(f,1,0)].h=0;f.tiles[at(f,2,0)].h=-2;f.tiles[at(f,-1,1)].h=1;
 const routes=movementRoutes(f,[u],u,{budget:3});
 assert.deepEqual(routes.get(at(f,1,0)),{cost:1,path:[at(f,1,0)],damage:1,terminal:true});
 assert.equal(routes.has(at(f,2,0)),false);assert.equal(routes.get(at(f,-1,1)).damage,0);
 const low=hero(f,1,0);assert.equal(movementRoutes(f,[low],low,{budget:1}).has(u.pos),false);
 assert.equal(movementRoutes(f,[low],low,{budget:1,maxClimb:2}).has(u.pos),true);
});
test('cheaper terminal route does not suppress a longer safe route',()=>{
 const f=field([[0,0],[1,0],[0,1],[1,1],[2,0]]),u=hero(f);
 f.tiles[u.pos].h=2;f.tiles[at(f,0,1)].h=1;f.tiles[at(f,1,1)].h=0;
 const routes=movementRoutes(f,[u],u,{budget:3});
 assert.equal(routes.get(at(f,1,0)).terminal,true);
 assert.equal(routes.get(at(f,2,0)).terminal,false);
 assert.equal(routes.get(at(f,2,0)).cost,3);
});
test('frontal and rear across all six directions',()=>{
 const f=field(),u=hero(f);
 for(let d=0;d<6;d++){u.face=d;const a={pos:f.board.index(hexNeighbor([0,0],d))},b={pos:f.board.index(hexNeighbor([0,0],(d+3)%6))};assert.equal(distance(f,u.pos,a.pos),1);assert.equal(facing(f,u.pos,a.pos),d);assert.equal(frontal(f,u,a),true);assert.equal(rear(f,u,b),true);assert.equal(rear(f,u,a),false);}
});
test('solid-column occlusion is symmetric and honors negative heights and walls',()=>{
 const f=field(),a=at(f,-2,0),b=at(f,2,0),mid=at(f,0,0);
 assert.equal(clearLine(f,a,b),true);f.tiles[mid].h=1;assert.equal(clearLine(f,a,b),false);assert.equal(clearLine(f,b,a),false);
 f.tiles[mid].h=-1;assert.equal(clearLine(f,a,b),true);f.tiles[mid].wall=true;assert.equal(clearLine(f,a,b),true);
 f.tiles[mid].h=0;assert.equal(clearLine(f,a,b),false);
 f.tiles[a].h=2;f.tiles[b].h=2;assert.equal(clearLine(f,a,b),true);
});
test('ray includes both cells along exact shared boundary',()=>{
 const a=[0,0],b=[1,1];
 for(const c of [[1,0],[0,1]]){const interval=hexRayInterval(a,b,c);assert.ok(interval);assert.ok(interval[1]>interval[0]);}
 const f=field(),i=at(f,0,0),j=at(f,1,1);
 for(const c of [[1,0],[0,1]]){const t=f.tiles[f.board.index(c)];t.wall=true;assert.equal(clearLine(f,i,j),false);assert.equal(clearLine(f,j,i),false);t.wall=false;}
});
test('shove direction, safe descent, damaging drop, edge and collision',()=>{
 const f=field(),u=hero(f),v={id:'b',pos:at(f,1,0),hp:9},dest=at(f,2,0);
 f.tiles[v.pos].h=2;f.tiles[dest].h=1;assert.deepEqual(shoveLanding(f,[u,v],u,v),{kind:'push',dest,drop:1,damage:0});
 f.tiles[dest].h=-2;assert.equal(shoveLanding(f,[u,v],u,v).damage,3);
 assert.equal(shoveLanding(f,[u,v,{id:'m',pos:dest,hp:1}],u,v).kind,'collision');
 f.tiles[dest].wall=true;assert.equal(shoveLanding(f,[u,v],u,v).kind,'collision');
 f.tiles[dest].wall=false;f.tiles[dest].h=2;f.tiles[v.pos].h=1;assert.equal(shoveLanding(f,[u,v],u,v).kind,'collision');
 assert.equal(shoveLanding(f,[u,v],v,{...u,pos:dest}).kind,'edge');
});
test('geometry payload roundtrips and rejects legacy or malformed data',()=>{
 const f=field();f.tiles[0].h=-2;const data=encodeBattlefield(f);
 assert.deepEqual(encodeBattlefield(decodeBattlefield(data)),data);
 assert.equal(decodeBattlefield({version:1,tiles:Array(49)}),null);
 assert.equal(decodeBattlefield({...data,cells:[...data.cells,data.cells[0]]}),null);
 assert.equal(decodeBattlefield({...data,cells:[{...data.cells[0],h:3}]}),null);
});
