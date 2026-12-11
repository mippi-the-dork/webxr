export function keyboardIntent(keys){return {x:Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),y:Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))}}
export function localPoint(x,z,a,mid){return [-x*Math.sin(a)+z*Math.cos(a),x*Math.cos(a)+z*Math.sin(a)-mid]}
export function worldPoint(u,v,a,mid){return {x:(mid+v)*Math.cos(a)-u*Math.sin(a),z:(mid+v)*Math.sin(a)+u*Math.cos(a)}}
