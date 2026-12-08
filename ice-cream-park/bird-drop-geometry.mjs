import * as T from 'three';
import {BIRD_DROP_SHAPES,BIRD_DROP_INK,BIRD_DROP_CREAM,dropContour} from './bird-drop.mjs';
const positions=[],colors=[];
for(const outline of [true,false]){
 const color=new T.Color(outline?BIRD_DROP_INK:BIRD_DROP_CREAM);
 for(const contour of BIRD_DROP_SHAPES){
  const points=dropContour(contour,outline).map(([x,z])=>new T.Vector2(x,z));
  for(const face of T.ShapeUtils.triangulateShape(points,[]))for(const i of face){
   const p=points[i];positions.push(p.x,outline?0:.002,p.y);colors.push(color.r,color.g,color.b);
  }
 }
}
export const birdDropGeometry=new T.BufferGeometry();
birdDropGeometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
birdDropGeometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
birdDropGeometry.computeBoundingSphere();
