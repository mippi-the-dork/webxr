// Fixed exploratory perturbations; do not select defaults from these recordings.
export const names=['baseline','grid10','iterations3','estimate2','light','focal-minus15','focal-plus15','principal-offset','imu-minus20ms','imu-plus20ms','imu60hz','imu-noise','imu-bias','blackout'];
export function applyVariant(r,rig,name){
 if(!names.includes(name))throw Error('Unknown variant '+name);
 const options={overrides:{},estimateEvery:1};
 if(name==='grid10'||name==='light')options.overrides['config.optical_flow_detection_grid_size']=Math.round(Math.min(r.width,r.height)/10);
 if(name==='iterations3'||name==='light')options.overrides['config.vio_max_iterations']=3;
 if(name==='estimate2'||name==='light')options.estimateEvery=2;
 if(name==='focal-minus15'||name==='focal-plus15'){const k=name==='focal-minus15'?.85:1.15;rig.fx*=k;rig.fy*=k;}
 if(name==='principal-offset'){rig.cx+=r.width*.05;rig.cy-=r.height*.05;}
 if(name==='imu-minus20ms'||name==='imu-plus20ms'){const dt=name==='imu-minus20ms'?-.02:.02;r.imu=r.imu.map(s=>({...s,t:s.t+dt}));}
 if(name==='imu60hz'){let last=-Infinity;r.imu=r.imu.filter(s=>{const bin=Math.floor(s.t*60);if(bin===last)return false;last=bin;return true;});rig.imuRateHz=60;}
 let seed=123456789;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 if(name==='imu-noise'||name==='imu-bias')r.imu=r.imu.map(s=>({...s,gyro:s.gyro.map((v,i)=>v+(name==='imu-noise'?(rnd()*2-1)*.02:[.01,-.01,.005][i])),accel:s.accel.map((v,i)=>v+(name==='imu-noise'?(rnd()*2-1)*.2:[.1,-.1,.05][i]))}));
 const start=r.frames[0].t+1.5;
 return {options,readFrameTransform:(gray,f)=>name==='blackout'&&f.t>=start&&f.t<start+.5?new Uint8Array(gray.length):gray};
}
