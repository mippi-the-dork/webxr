export function syntheticRecording({dropout=true,seconds=6}={}){
 const width=320,height=240,calibration={fx:260,fy:260,cx:160,cy:120};
 let seed=123456;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 const features=Array.from({length:2700},()=>({x:(rng()-.5)*7,y:(rng()-.5)*4,z:2+rng()*5,c:rng()>.5?230:18,size:1+Math.floor(rng()*4)})).sort((a,b)=>b.z-a.z);
 const position=t=>t<1?[0,0,0]:[.35*(1-Math.cos((t-1)*2)),.16*(1-Math.cos((t-1)*1.3)),.12*(1-Math.cos((t-1)*2.8))];
 const accel=t=>t<1?[0,0,0]:[1.4*Math.cos((t-1)*2),.16*1.3**2*Math.cos((t-1)*1.3),.12*2.8**2*Math.cos((t-1)*2.8)];
 const frames=Array.from({length:Math.floor(seconds*20)},(_,i)=>{const t=i/20;return {t,truth:{position:position(t),quaternion:[-Math.SQRT1_2,0,0,Math.SQRT1_2]}};});
 const imu=Array.from({length:Math.floor(seconds*200)},(_,i)=>{const t=i/200;const [x,y,z]=accel(t);return {t,accel:[x,9.81+z,-y],gyro:[0,0,0],up:[0,1,0]};});
 const frame=f=>{const gray=new Uint8Array(width*height).fill(125);if(dropout&&f.t>=3.5&&f.t<4)return gray.fill(0);
  const [px,py,pz]=position(f.t);for(const p of features){const depth=p.z-py,x=Math.round(calibration.cx+calibration.fx*(p.x-px)/depth),y=Math.round(calibration.cy+calibration.fy*(p.y+pz)/depth);for(let dy=-p.size;dy<=p.size;dy++)for(let dx=-p.size;dx<=p.size;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<width&&yy>=0&&yy<height)gray[yy*width+xx]=dx>=0&&dy>=0?255-p.c:p.c;}}
  return gray;};
 return {recording:{source:'synthetic multi-depth features and analytic IMU; not physical evidence',width,height,calibration,frames,imu},frame};
}
