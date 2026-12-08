import {serviceSites,servicePaverCells,paintServiceTile,pathBeatColorHex} from './path-visuals.mjs?v=20261208-visual1';
import {deliveryPoint} from './delivery.mjs?v=20261208-25';
// Small static preview using the same tile and prop art as the workshop.
import {fresh,boardFor,pathDirection,pathAt} from './sim.mjs?v=20261208-25';
import {tilePreview} from './park-2d.mjs?v=20261208-visual1';
export function drawParkThumbnail(ctx,level,cell=20){
 const g=fresh(0,level),b=boardFor(g),service=new Set(servicePaverCells(serviceSites(b,pathAt,(board,lane)=>deliveryPoint(board,lane,g.machines))).filter(site=>site.id!==undefined&&!g.machines[site.id]).map(site=>site.id));ctx.canvas.width=b.width*cell;ctx.canvas.height=b.height*cell;
 for(const t of b.tiles){const dir=pathDirection(t,b)??pathDirection(b.tiles.find(q=>q.route===t.route&&q.s===t.s-1),b)??{dx:1,dz:0},fixture=g.machines[t.id],prop=b.props?.find(p=>p.x===t.x&&p.z===t.z);
  ctx.setTransform(cell,0,0,cell,(t.x-b.minX+.5)*cell,(t.z-b.minZ+.5)*cell);
  tilePreview(ctx,{kind:t.bare?'bare':t.kind==='obstacle'?'empty':t.kind,base:Number.isInteger(t.s)?pathBeatColorHex(t.s):undefined,index:t.id,prop:t.kind==='obstacle'?prop?.type??['tree','statue','picnic','fountain'][(b.index+Math.max(0,b.obstacles.findIndex(([x,z])=>x===t.x&&z===t.z)))%4]:undefined,fixture:fixture?.type,route:t.route,dx:dir.dx,dz:dir.dz,gate:['entrance','exit'].includes(t.kind)?t.kind:undefined,log:b.logs.some(l=>l.tile===t.id),bird:b.birds.some(v=>v.route===t.route&&v.drops.includes(t.s))});if(service.has(t.id))paintServiceTile(ctx);
 }ctx.setTransform(1,0,0,1,0,0);
}
export function parkThumbnail(level){const c=document.createElement('canvas');c.className='park-thumbnail';c.setAttribute('aria-hidden','true');drawParkThumbnail(c.getContext('2d'),level);return c;}
