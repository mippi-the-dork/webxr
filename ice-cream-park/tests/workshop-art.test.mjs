import assert from 'node:assert/strict';
import {tilePreview,coneArt,cartArt2D,propArt2D,gateArt2D,logArt2D,birdArt2D} from '../park-2d.mjs';
import {TYPES} from '../sim.mjs?v=20261207-4';
import {findLayout} from '../creative-solver.mjs';
import {newPark,replayOrder} from '../creative-core.mjs';
import {validateLevel} from '../level-codec.mjs?v=20261207-4';
const calls=new Set(),ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];return (...args)=>{calls.add(k);assert.ok(args.filter(v=>typeof v==='number').every(Number.isFinite));};}});
for(const t of Object.keys(TYPES)){cartArt2D(ctx,t,0,0);cartArt2D(ctx,t,0,0,true);tilePreview(ctx,{fixture:t});}
for(const p of ['tree','statue','picnic','fountain','shrub'])propArt2D(ctx,p,0,0);
for(const kind of ['empty','lawn','path','approach','entrance','exit'])tilePreview(ctx,{kind,gate:kind==='entrance'||kind==='exit'?kind:null,log:true,bird:true});
for(const dx of [0,1]){gateArt2D(ctx,0,0,dx,true);logArt2D(ctx,0,0,dx);}
birdArt2D(ctx,0,0);coneArt(ctx,0,0,['mango','dirty:apple','cherry'],{flavor:k=>k.replace('dirty:',''),dirty:k=>k.startsWith('dirty:'),bounce:i=>i*.01});assert.ok(calls.has('ellipse'));assert.ok(calls.has('clip'));
const p=validateLevel(newPark()),r=await findLayout(p,0,{limit:100});assert.ok(r.perfect);assert.ok(replayOrder(p,0,r.layout).mastery.perfect);
const impossible=validateLevel({...newPark(),machines:[]});const no=await findLayout(impossible,0,{limit:10});assert.equal(no.layout,null);assert.ok(no.checked<=10);
console.log('Shared illustrated fallback assets, valid coordinates, bounded solution search and real-simulation replay passed.');
