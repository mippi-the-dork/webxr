// Private decorative canvas, never the campaign renderer.
import {createTitlePark,advanceTitlePark} from './title-park.mjs?v=1';
import {boardFor,pathAt,isPath,flavorOf} from './sim.mjs?v=20261209-replace1';
import {tileArt,cartArt2D,propArt2D,gateArt2D,coneArt} from './park-2d.mjs?v=20261208-previewhop1';
export function mountTitlePresentation(canvas){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Title canvas unavailable');
 let g=createTitlePark(),frame=0,last=0,stopped=false;
 const flashes=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 for(let i=0;i<120;i++)g=advanceTitlePark(g,1/15);
 function draw(){
  const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;
  const d=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*d),h=Math.round(r.height*d);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,r.width,r.height);
  const b=boardFor(g),k=Math.min(r.width/(b.width+1.1),r.height/(b.height+1.3));
  const cx=b.minX+(b.width-1)/2,cz=b.minZ+(b.height-1)/2;
  ctx.save();ctx.translate(r.width/2-cx*k,r.height/2-cz*k);ctx.scale(k,k);
  ctx.save();ctx.shadowColor='#405e4b55';ctx.shadowBlur=.5*k;ctx.shadowOffsetY=.18*k;ctx.fillStyle='#8b6244';ctx.beginPath();ctx.roundRect(b.minX-.57,b.minZ-.57,b.width+.14,b.height+.24,.22);ctx.fill();ctx.restore();
  for(const t of b.tiles)tileArt(ctx,t.x,t.z,t.kind,isPath(t)?'#dfb37b':t.kind==='approach'?'#c8b08a':'#95bc68',t.id);
  for(const p of g.customLevel.props||[])propArt2D(ctx,p.type,p.x,p.z);
  for(const t of b.tiles){const m=g.machines[t.id];if(m)cartArt2D(ctx,m.type,t.x,t.z,(flashes.get(m.uid)||0)>0);}
  for(const c of g.carriers){const p=pathAt(c.s,b.routes[c.route]);coneArt(ctx,p.x,p.z,c.stack,{flavor:flavorOf,scale:1.1,lift:reduced?0:Math.sin(g.beatTime*Math.PI)*.08});}
  for(const t of b.tiles)if(t.kind==='entrance'||t.kind==='exit'){const route=b.routes[t.route],p=pathAt(t.kind==='entrance'?0:route.length-.01,route);gateArt2D(ctx,t.x,t.z,p.dx,t.kind==='entrance',t.route);}
  ctx.restore();canvas.dataset.ready='true';
 }
 function tick(t){if(stopped)return;try{const dt=last?Math.min(.1,(t-last)/1000):0;last=t;if(!reduced&&!document.hidden){for(const [id,v] of flashes)if(v<=dt)flashes.delete(id);else flashes.set(id,v-dt);g=advanceTitlePark(g,dt);for(const e of g.events)if(e.kind==='process')flashes.set(e.uid,.18);}if(!document.hidden)draw();frame=requestAnimationFrame(tick);}catch(error){stopped=true;console.warn('Title presentation stopped',error);}}
 draw();frame=requestAnimationFrame(tick);
 return ()=>{stopped=true;cancelAnimationFrame(frame);delete canvas.dataset.ready;};
}
