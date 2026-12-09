import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CameraGesture,FlatCamera,screenToTile,wheelZoomFactor} from '../camera-gestures.mjs';

const e=(id,x,y,button=0,extra={})=>({pointerId:id,clientX:x,clientY:y,button,...extra});
const base={k:40,x:480,y:300,width:12,height:8,frame:{cx:480,cy:300,w:600,h:400}};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test('stationary click or tap can edit, but a drag never becomes an edit when returning to its origin',()=>{
 const g=new CameraGesture(9);
 assert.equal(g.start(e(1,100,100)),true);
 assert.equal(g.move(e(1,105,102)),null);
 assert.equal(g.end(e(1,105,102)),true);
 g.start(e(1,100,100));
 assert.deepEqual(g.move(e(1,125,100)),{from:{x:100,y:100},to:{x:125,y:100},scale:1});
 g.move(e(1,100,100));
 assert.equal(g.end(e(1,100,100)),false);
 assert.equal(g.start(e(1,100,100,2)),false);
 assert.equal(g.end(e(1,100,100,2)),false);
 assert.equal(g.start(e(1,100,100,0,{shiftKey:true})),false);
 assert.equal(g.end(e(1,100,100)),false);
 assert.equal(g.start(e(1,100,100)),true);
 assert.equal(g.end(e(1,120,100)),false);
});

test('pinch pans and zooms around the midpoint; neither finger release edits a tile',()=>{
 const g=new CameraGesture();
 g.start(e(1,100,200));assert.equal(g.start(e(2,200,200)),false);
 assert.deepEqual(g.move(e(2,240,220)),{from:{x:150,y:200},to:{x:170,y:210},scale:Math.hypot(140,20)/100});
 assert.equal(g.end(e(2,240,220)),false);
 assert.deepEqual(g.move(e(1,115,215)),{from:{x:100,y:200},to:{x:115,y:215},scale:1});
 assert.equal(g.end(e(1,115,215)),false);
 assert.equal(g.start(e(3,100,200)),true);
 assert.equal(g.end(e(3,100,200)),true);
 g.start(e(4,100,200));g.reset();assert.equal(g.end(e(4,100,200)),false);
});

test('pan, zoom and picking share the same screen transform and restore on reset',()=>{
 const c=new FlatCamera();
 assert.deepEqual(c.layout(base),{k:40,x:480,y:300});
 const p={x:560,y:260},tile=screenToTile(c.layout(base),p.x,p.y);
 const layout=c.transform(base,p,p,2);
 assert.equal(layout.k,80);near(screenToTile(layout,p.x,p.y).x,tile.x);near(screenToTile(layout,p.x,p.y).z,tile.z);
 const to={x:620,y:310},pan=c.transform(base,p,to);
 near(screenToTile(pan,to.x,to.y).x,tile.x);near(screenToTile(pan,to.x,to.y).z,tile.z);
 const pinchTo={x:645,y:320},pinch=c.transform(base,to,pinchTo,1.25);
 near(screenToTile(pinch,pinchTo.x,pinchTo.y).x,tile.x);near(screenToTile(pinch,pinchTo.x,pinchTo.y).z,tile.z);
 c.reset();assert.deepEqual(c.layout(base),{k:40,x:480,y:300});
});

test('limits keep the board recoverable and wheel factors support pixel, line and page devices',()=>{
 const c=new FlatCamera(),p={x:480,y:300};
 assert.equal(c.transform(base,p,p,100).k,200);
 assert.equal(c.transform(base,p,p,.001).k,30);
 const off=c.transform(base,p,{x:100000,y:100000});
 assert.ok(off.x-base.width*off.k/2<=base.frame.cx+base.frame.w/2-48);
 assert.ok(off.y-base.height*off.k/2<=base.frame.cy+base.frame.h/2-48);
 assert.ok(wheelZoomFactor(-100)>1);
 assert.ok(wheelZoomFactor(100)<1);
 near(wheelZoomFactor(1,1),wheelZoomFactor(16));
 near(wheelZoomFactor(1,2,100),wheelZoomFactor(100));
});

test('both views use the same gesture arbitration and reset camera restores the fitted top-down view',()=>{
 const game=readFileSync(new URL('../main.mjs',import.meta.url),'utf8');
 const editor=readFileSync(new URL('../creative-preview.mjs',import.meta.url),'utf8');
 assert.match(editor,/controls\.enablePan=true/);
 assert.match(editor,/if\(!gesture\.end\(e\)\|\|host\.hidden\)return/);
 assert.match(game,/screenToTile\(fallbackLayout\(\),x,y\)/);
 assert.match(game,/const p=fallbackLayout\(\),k=p\.k/);
 assert.match(game,/if\(!tap\)\{clearCameraTap\(\);return;\}/);
 assert.match(game,/flatCamera\.reset\(\);flatGesture\.reset\(\);clearCameraTap\(\);fit\(\)/);
 assert.match(game,/const canNavigateFlat=\(\)=>!renderer&&!paused&&!debugOpen&&!session/);
});
