export const weapons=[
{id:'gun',name:'Machine Gun',desc:'Rapid fire at nearest enemy',interval:.27,max:8},
{id:'rocket',name:'Rocket Pod',desc:'Explosive rockets damage clustered enemies',interval:1.5,max:8},
{id:'pulse',name:'Shock Coil',desc:'Periodic damage to nearby enemies',interval:1.1,max:8},
{id:'scatter',name:'Scattergun',desc:'Wide forward-facing projectile spread',interval:.9,max:8},
{id:'mine',name:'Road Mines',desc:'Drops explosive traps on your route',interval:1.2,max:8},
{id:'drone',name:'Defense Drones',desc:'Orbiting drone strikes',interval:.3,max:8}
];
export function tickWeapons(s,grid,nearest,best,dt){
 const p=s.p,b=s.build;
 for(const w of s.weapons){const def=weapons.find(d=>d.id===w.id),rank=w.rank;w.cooldown-=dt;if(w.cooldown>0)continue;
 const damage=b.damage*(1+Math.floor((rank-1)/2)),count=b.amount+Math.floor((rank-1)/3),aim=nearest?Math.atan2(nearest.z-p.z,nearest.x-p.x):Math.PI/2-p.yaw;
 if(w.id==='gun'||w.id==='rocket'){if(!nearest||best>32)continue;for(let i=0;i<count;i++)shot(s,aim+(i-(count-1)/2)*.12,w.id==='rocket'?24:42,damage*(w.id==='rocket'?2:1),w.id)}
 else if(w.id==='scatter'){for(let i=0;i<count+3;i++)shot(s,Math.PI/2-p.yaw+(i-(count+2)/2)*.22,32,damage,'scatter')}
 else if(w.id==='pulse'){blast(s,grid,p.x,p.z,(5+rank*.5)*s.stats.area,damage,'pulse')}
 else if(w.id==='mine'){if(s.mines.length<150)s.mines.push({x:p.x,z:p.z,life:12*s.stats.duration,arm:.4,damage:damage*2,radius:(3+rank*.25)*s.stats.area})}
 else if(w.id==='drone'){for(let i=0;i<count+1;i++){const a=s.time*2+i*2*Math.PI/(count+1),x=p.x+4*Math.cos(a),z=p.z+4*Math.sin(a);blast(s,grid,x,z,1.7*s.stats.area,damage,'drone')}}
 w.cooldown=def.interval*(b.interval/.27)*Math.pow(.96,rank-1);
 }
}
function shot(s,a,speed,damage,kind){if(s.shots.length>=1000)return;s.shots.push({x:s.p.x,z:s.p.z,vx:Math.cos(a)*speed*s.stats.velocity,vz:Math.sin(a)*speed*s.stats.velocity,life:(kind==='scatter'?.55:1.4)*s.stats.duration,damage,kind})}
export function blast(s,grid,x,z,radius,damage,kind){for(const e of grid.near(x,z,radius))if(e.hp>0&&Math.hypot(e.x-x,e.z-z)<=radius)e.hp-=damage;if(s.effects.length<200)s.effects.push({x,z,radius,kind,life:.22})}
export function tickTraps(s,grid,dt){for(const m of s.mines){m.life-=dt;m.arm-=dt;if(m.life<=0||m.arm>0)continue;for(const e of grid.near(m.x,m.z,1.6)){if(e.hp>0&&Math.hypot(e.x-m.x,e.z-m.z)<1.6){blast(s,grid,m.x,m.z,m.radius,m.damage,'rocket');m.life=0;break}}}s.mines=s.mines.filter(m=>m.life>0);for(const e of s.effects)e.life-=dt;s.effects=s.effects.filter(e=>e.life>0)}
