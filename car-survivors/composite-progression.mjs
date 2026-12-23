// Composite attack stats describe the coordinated system, not its ingredient mounts.
const profiles={
 'weapon-road-hammer':{base:{damage:20,interval:.65,count:1,radius:18,chargeDistance:9,reserveSlots:1,frontSpeed:22,frontWidth:3},rank:{damage:3,chargeDistance:-.45,frontWidth:.25,radius:1.5},oc:{reserveSlots:1,frontWidth:.2,radius:1.4}},
 'weapon-crosswind':{base:{damage:8,interval:1.3,count:4,radius:14,projectileRadius:.7,speed:35,life:.8,pierce:1,convergenceDelay:.38,corridorWidth:3,pullImpulse:9},rank:{damage:1,interval:-.07,corridorWidth:.25,pullImpulse:1,convergenceDelay:-.02},oc:{count:1,corridorWidth:.25,convergenceDelay:-.025}},
 'weapon-kill-switch':{base:{damage:15,interval:1.5,count:4,radius:9,markDelay:.32,markDamage:20,markRadius:4.5,linkBudget:5,markLife:4},rank:{damage:2,markDamage:3,radius:.5,markRadius:.25},oc:{linkBudget:1,radius:.7,markDamage:3}},
 'weapon-siege-engine':{base:{damage:25,interval:2,count:2,radius:20,lockDelay:.65,escortLife:12,escortDamage:8,escortBurst:2,impactRadius:5,designations:1},rank:{damage:4,escortDamage:1,interval:-.1,impactRadius:.3,lockDelay:-.035},oc:{escortBurst:1,impactRadius:.3,escortLife:.5,designations:1,count:1}},
 'weapon-event-horizon':{base:{damage:28,interval:2.2,count:4,radius:10,anchorLife:1.6,anchorForce:12,markDamage:15,markRadius:4,anchorSpeed:1.5},rank:{damage:4,anchorForce:1,markDamage:2,radius:.35},oc:{count:1,markRadius:.25,anchorLife:.12}},
 'weapon-redline':{base:{damage:30,interval:1,count:1,radius:9,cruiseDistance:12,boostCharge:.75,phaseWindow:5,fieldDuration:2.2,fieldSpeed:6,retention:0},rank:{damage:4,cruiseDistance:-.5,boostCharge:-.045,fieldDuration:.18},oc:{retention:.1,fieldDuration:.2,radius:.5}},
 'weapon-afterburn':{base:{damage:9,interval:.9,count:5,radius:10,projectileRadius:.7,speed:35,life:.8,pierce:2,stripWidth:3,stripSpacing:3,stripLife:7,ignitionAge:2.3,burnLife:2.5,slipStrength:14},rank:{damage:1,stripWidth:.3,burnLife:.2,interval:-.05},oc:{stripWidth:.3,burnLife:.25,count:1}},
 'weapon-final-verdict':{base:{damage:40,interval:3,count:5,radius:12,lockDelay:.55,anchorLife:1.4,anchorForce:14,markDamage:24,markRadius:5,escortLife:15,escortDamage:10,escortBurst:3,escortCount:2,impactRadius:6,zoneCount:1,collapseSpacing:.18},rank:{damage:5,markDamage:3,anchorForce:1,impactRadius:.35},oc:{count:1,markRadius:.3,zoneCount:1}}
};
export const compositeProfiles=Object.freeze(profiles);
export const compositeLabels={projectileRadius:'Projectile collision radius',designations:'Targets per artillery sequence',escortFireInterval:'Escort firing interval (s)',chargeDistance:'Distance per charge',reserveSlots:'Stored impacts',frontWidth:'Shock front half-width',frontSpeed:'Shock front speed',convergenceDelay:'Follow-up delay (s)',corridorWidth:'Rear corridor half-width',pullImpulse:'Corridor impulse',markDelay:'Mark-to-chain delay (s)',markDamage:'Mark explosion damage',markRadius:'Mark explosion radius',linkBudget:'Maximum chain links',markLife:'Mark lifetime (s)',lockDelay:'Designation delay (s)',escortLife:'Escort lifetime (s)',escortDamage:'Escort shot damage',escortBurst:'Shots per escort burst',impactRadius:'Artillery impact radius',cruiseDistance:'Cruise distance',boostCharge:'Boost charge (s)',phaseWindow:'Phase expiry (s)',retention:'Expired charge retained',stripWidth:'Oil/ice width',stripSpacing:'Strip spacing',stripLife:'Strip lifetime (s)',ignitionAge:'Ignition window (s)',burnLife:'Burn duration (s)',escortCount:'Escort capacity',zoneCount:'Sequential zones per activation',collapseSpacing:'Collapse spacing (s)'};
export function compositeAttackStats(id,rank,stats){
 const p=profiles[id];if(!p)return null;const v={...p.base},r=Math.max(0,Math.min(5,rank-1)),o=Math.max(0,Math.min(5,rank-6));
 for(const [k,n] of Object.entries(p.rank))v[k]+=n*r;
 for(const [k,n] of Object.entries(p.oc))v[k]+=n*(['reserveSlots','count','linkBudget','escortBurst','zoneCount','designations'].includes(k)?Math.floor(o/2):o);
 // Only actual attack stats are scaled. Ingredient mount metadata is separate.
 v.damage*=(stats.firepower||1)*(1+.12*o);
 for(const k of ['markDamage','escortDamage'])if(v[k])v[k]*=stats.firepower||1;
 v.interval=Math.max(.1,v.interval*(stats.cooldown||1)*(1-.05*o));
 for(const k of ['radius','frontWidth','corridorWidth','markRadius','impactRadius','stripWidth'])if(v[k])v[k]*=stats.area||1;
 for(const k of ['speed','frontSpeed'])if(v[k])v[k]*=stats.velocity||1;
 for(const k of ['life','escortLife','anchorLife','fieldDuration','stripLife','burnLife','markLife'])if(v[k])v[k]*=stats.duration||1;
 if(['weapon-crosswind','weapon-afterburn','weapon-siege-engine','weapon-event-horizon','weapon-final-verdict','weapon-kill-switch'].includes(id))v.count+=stats.amount||0;
 if(v.markDamage)v.markDamage*=stats.markBlast||1;
 if(v.anchorForce)v.anchorForce*=stats.vortexForce||1;
 if(id==='weapon-kill-switch')v.radius*=stats.chainReach||1;
 if(id==='weapon-road-hammer')v.chargeDistance/=stats.distanceCharge||1;
 if(id==='weapon-redline'){v.cruiseDistance/=stats.distanceCharge||1;v.boostCharge/=stats.energyCharge||1}
 if(v.escortBurst)v.escortFireInterval=.5/(stats.sentryRate||1);
 return v;
}
export function compositeRankDescription(id,rank){
 const p=profiles[id];if(!p)return '';
 const entries=rank>6?Object.entries(p.oc).filter(([k])=>!['reserveSlots','count','linkBudget','escortBurst','zoneCount','designations'].includes(k)||(rank-6)%2===0):Object.entries(p.rank);
 return (rank>6?'Overclock '+(rank-6)+' · +12% base damage, −5% base cooldown; ':'')+entries.map(([k,n])=>(n>0?'+':'')+Number(n.toFixed(3))+' '+(compositeLabels[k]||k)).join(', ');
}







