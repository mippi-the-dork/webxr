// Sound/presentation telemetry only. Virtual gears never modify actual driving stats.
// Normalize against the current vehicle's unboosted top speed, not a fixed global speed.
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const smooth=(a,b,dt,rate)=>a+(b-a)*(1-Math.exp(-dt*rate));
const ratios=[0,.27,.52,.77,1.02,1.65];
export function samplePowertrain(s,dt){
 const p=s.p, speed=Math.max(0,p.velocity||0),normal=Math.max(1,(s.build?.speed||12)*(s.rules?.speed||1)*(p.handling?.topSpeed||1));
 const q=p.powertrain??={gear:1,rev:.12,load:0,shift:0,speed:0};
 const throttle=clamp(p.drive?.throttle||0),speedRatio=speed/normal;
 if(s.engine!=='running'){
  q.gear=1;q.shift=0;q.rev=smooth(q.rev,s.engine==='cranking'?.18:0,dt,10);q.load=0;q.speed=speed;return q;
 }
 const prior=q.gear;
 while(q.gear<5&&speedRatio>ratios[q.gear]+.025)q.gear++;
 while(q.gear>1&&speedRatio<ratios[q.gear-1]-.045)q.gear--;
 q.shift=prior<q.gear?.18:Math.max(0,q.shift-dt);
 const progress=clamp((speedRatio-ratios[q.gear-1])/(ratios[q.gear]-ratios[q.gear-1]));
 const accel=(speed-(p.drive?.previousSpeed??q.speed))/Math.max(.001,dt);
 const load=throttle*clamp(.35+.65*Math.max(0,accel)/18+(s.boosting?.28:0));
 const rev=clamp((q.gear===1?.12+progress*.74:.43+progress*.47)+load*.12+(s.boosting?.08:0)-(q.shift>0?.12:0));
 q.rev=smooth(q.rev,rev,dt,14);q.load=smooth(q.load,load,dt,9);q.speed=speed;return q;
}
