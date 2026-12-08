// Replay independently referenced raw MindAR motion poses through the pinned
// filter. A nominal cadence is modeled; no claim about mobile latency.
import {readFileSync} from 'node:fs';
import * as T from '../ice-cream-park/vendor/three.module.js';
import {PoseFilter} from '../shared/ar/vendor/viro/dist/poseFilter.js';
const source=JSON.parse(readFileSync(process.argv[2],'utf8'));
const vec=m=>new T.Vector3().setFromMatrixPosition(new T.Matrix4().fromArray(m));
const quat=m=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().fromArray(m));
const results=[];
for(const kind of ['motion-slow','motion-fast'])for(const hz of [10,15,30])for(const [name,opts] of [['unfiltered',null],['pinned-default',{}],['responsive',{minCutoff:3,beta:1.6}],['high-response',{minCutoff:6,beta:2.5}]]){
 const f=opts?new PoseFilter(opts):null;let n=0,pos=0,rot=0,maxPos=0,maxRot=0,losses=0,previous=false;
 for(const row of source.rows.filter(x=>x.kind===kind)){
  if(!row.valid){f?.reset();losses+=Number(previous);previous=false;continue;}
  if(!row.pose||!row.truth)throw Error('Missing raw motion pose; rerun ar-image-stress');
  previous=true;const p=vec(row.pose),q=quat(row.pose),t=vec(row.truth),r=quat(row.truth),o=f?.apply(row.i/hz,p.toArray(),q.toArray());
  if(o){p.fromArray(o.position);q.fromArray(o.rotation);}
  const pe=p.distanceTo(t),re=q.angleTo(r)*180/Math.PI;n++;pos+=pe**2;rot+=re**2;maxPos=Math.max(maxPos,pe);maxRot=Math.max(maxRot,re);
 }
 results.push({kind,hz,variant:name,options:opts,samples:n,losses,positionRMSEM:Math.sqrt(pos/n),rotationRMSEDeg:Math.sqrt(rot/n),maxPositionM:maxPos,maxRotationDeg:maxRot});
}
console.log(JSON.stringify({results,note:'Known synthetic camera path and actual raw tracker poses. Filter time is modeled at nominal frame cadence; reset on invalid pose. Does not include browser delivery lag, stationary noise tradeoff or physical-device performance. No default changed.'},null,2));
