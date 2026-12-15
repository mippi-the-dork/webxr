// Campaign presentation uses the same camera as the authored simulation.
export function campaignRoad(s){return s.roadSession?.road||s.roadRuntime||null}
export function campaignCamera(s){return s.roadSession?.camera||null}
export function drawAuthoredRoad2D(ctx,road,screen,scale,color){
 ctx.beginPath();
 // Dressing curbs retain the original road outline even with collision-only holes.
 for(const loop of road.dressing.curbs){const points=loop.inner;for(let i=0;i<points.length;i++){const p=screen(points[i].x,points[i].z);if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p)}ctx.closePath()}
 ctx.fillStyle=color;ctx.fill('evenodd');
 for(const c of road.dressing.curbs){ctx.beginPath();for(const points of [c.outer,c.inner]){for(let i=0;i<points.length;i++){const p=screen(points[i].x,points[i].z);if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p)}ctx.closePath()}ctx.fillStyle='#aaa49a';ctx.fill('evenodd')}
 ctx.strokeStyle='#ad9673';ctx.lineWidth=road.dressing.markWidth*scale;ctx.beginPath();
 for(const q of road.dressing.markings){ctx.moveTo(...screen(q.a.x,q.a.z));ctx.lineTo(...screen(q.b.x,q.b.z))}ctx.stroke();
}
