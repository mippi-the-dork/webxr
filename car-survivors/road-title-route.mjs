// Distance-based title animation on the primary closed authored path.
export function createTitleRoute(road){
 const path=road.map.paths.find(p=>p.closed);if(!path)throw Error('Title scene requires a closed road');
 const points=path.points,segments=[],total=points.reduce((sum,a,i)=>{const b=points[(i+1)%points.length],length=Math.hypot(b.x-a.x,b.z-a.z);segments.push({a,b,length,start:sum});return sum+length},0);
 function center(distance){const d=((distance%total)+total)%total,q=segments.find(q=>d<q.start+q.length)||segments.at(-1),t=(d-q.start)/q.length;return {x:q.a.x+(q.b.x-q.a.x)*t,z:q.a.z+(q.b.z-q.a.z)*t}}
 function pose(distance,lane=0,margin=2){const p=center(distance),a=center(distance-2),b=center(distance+2),yaw=Math.atan2(b.x-a.x,b.z-a.z),q={x:p.x+Math.cos(yaw)*lane,z:p.z-Math.sin(yaw)*lane};return {...(road.contains(q,margin)?q:p),yaw}}
 return {length:total,pose};
}
