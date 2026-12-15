// Static SVG, based exclusively on public route intelligence.
import {battlefieldPalette} from './hex-battlefield-art.mjs';
import {tokenArt} from './art.mjs';
const NS='http://www.w3.org/2000/svg',R=24;
const center=(q,r)=>[Math.sqrt(3)*R*(q+r/2),1.5*R*r];
const ink=n=>'#'+n.toString(16).padStart(6,'0');
const polygon=(x,y,r)=>Array.from({length:6},(_,i)=>{const a=(60*i-30)*Math.PI/180;return [x+r*Math.cos(a),y+r*Math.sin(a)].join(',');}).join(' ');
export function miniatureScene(intel){
 if(intel.concealed)return {concealed:true,viewBox:[-64,-64,128,128],label:'Unscouted battlefield',tiles:[],units:[]};
 const tiles=intel.map.tiles.map((t,i)=>{const [x,y]=center(t.q,t.r),style=battlefieldPalette(t,i,intel.map.encounter);return {...t,x,y,points:polygon(x,y,R-1),fill:ink(style.cap),edge:ink(style.edge)};});
 const units=intel.map.units.map(u=>{const [x,y]=center(u.q,u.r),art=tokenArt(u),a=u.face*Math.PI/3;return {...u,x,y,fill:ink(art.color??0x777777),letter:art.letter??'?',facing:[x+Math.cos(a)*11,y+Math.sin(a)*11,x+Math.cos(a)*18,y+Math.sin(a)*18]};});
 const xs=tiles.map(t=>t.x),ys=tiles.map(t=>t.y),pad=R+3;
 return {concealed:false,viewBox:[Math.min(...xs)-pad,Math.min(...ys)-pad,Math.max(...xs)-Math.min(...xs)+2*pad,Math.max(...ys)-Math.min(...ys)+2*pad],label:intel.label+' battlefield, '+tiles.length+' playable tiles'+(units.some(u=>u.priorityTarget)?'; priority target marked with dashed outline':''),tiles,units};
}
export function renderRouteMiniature(intel,{document:doc=globalThis.document,detail=false}={}){
 const scene=miniatureScene(intel);
 const el=(tag,attrs={},text=null)=>{const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==null)n.textContent=text;return n;};
 const svg=el('svg',{class:'route-miniature',viewBox:scene.viewBox.join(' '),role:'img','aria-label':scene.label,'data-concealed':scene.concealed,preserveAspectRatio:'xMidYMid meet'});
 if(scene.concealed){svg.append(el('circle',{cx:0,cy:0,r:32,fill:'none',stroke:'currentColor','stroke-width':2,opacity:.6}),el('text',{x:0,y:15,'text-anchor':'middle','font-size':44,fill:'currentColor'},'?'));return svg;}
 const occupied=new Set(scene.units.map(u=>u.q+','+u.r));
 for(const t of scene.tiles){
  const g=el('g',{'data-coordinate':t.q+','+t.r});g.append(el('polygon',{points:t.points,fill:t.fill,stroke:t.edge,'stroke-width':1}));
  if(t.objective)g.append(el('polygon',{points:polygon(t.x,t.y,R-3),fill:'none',stroke:'#f6d78b','stroke-width':2.8}));
  if(t.wall)g.append(el('path',{d:'M'+(t.x-9)+' '+(t.y-7)+' h18 v14 h-18 Z M'+(t.x-9)+' '+t.y+' h18 M'+t.x+' '+(t.y-7)+' v7 M'+(t.x-4)+' '+t.y+' v7',fill:'none',stroke:'#263e40','stroke-width':2}));
  else if(detail||t.h!==0)g.append(el('text',{x:t.x,y:t.y+(occupied.has(t.q+','+t.r)?-13:4),'text-anchor':'middle','font-size':detail?11:10,fill:'#16383a','font-weight':600},t.h>0?'+'+t.h:t.h));
  if(detail)g.append(el('title',{},'Hex '+t.q+', '+t.r+'; elevation '+t.h+'; '+t.surface+(t.wall?'; wall':'')+(t.objective?'; objective':'')));
  svg.append(g);
 }
 for(const u of scene.units){
  const g=el('g',{'data-team':u.team}),[x1,y1,x2,y2]=u.facing,stroke=u.team==='player'?'#e0f7ed':'#ff9b8a';
  if(u.priorityTarget)g.append(el('polygon',{'data-priority-target':'true',points:polygon(u.x,u.y,R-3),fill:'none',stroke:'#ff927e','stroke-width':3,'stroke-dasharray':'5 3'}));
  g.append(el('line',{x1,y1,x2,y2,stroke,'stroke-width':3,'stroke-linecap':'round'}));
  g.append(u.team==='player'?el('circle',{cx:u.x,cy:u.y,r:10,fill:u.fill,stroke,'stroke-width':2}):el('rect',{x:u.x-9,y:u.y-9,width:18,height:18,rx:3,fill:u.fill,stroke,'stroke-width':2}));
  g.append(el('text',{x:u.x,y:u.y+4,'text-anchor':'middle','font-size':11,'font-weight':700,fill:'#fff1e6'},u.letter));
  if(detail)g.append(el('title',{},u.team+' '+u.kind+(u.role?' ('+u.role+')':'')+' at '+u.q+', '+u.r+(u.priorityTarget?'; priority target':'')));
  svg.append(g);
 }
 return svg;
}
