import re

with open('H:/GitHub/webxr/car-survivors/main.mjs', 'r') as f:
    content = f.read()

start_marker = "else if(menuTab==='play'){"
end_marker = "}}else if(menuTab==='stages'){"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker, start_idx)

if start_idx == -1:
    print("Could not find start marker")
elif end_idx == -1:
    print("Could not find end marker")
else:
    print("Found play tab section from", start_idx, "to", end_idx + len(end_marker))
    
    new_play_tab = """else if(menuTab==='play'){
  const playContainer=document.createElement('div');playContainer.className='play-container';content.append(playContainer);

  const leftCol=document.createElement('div');leftCol.className='play-col-left';playContainer.append(leftCol);
  const rightCol=document.createElement('div');rightCol.className='play-col-right';playContainer.append(rightCol);

  const launchBar=document.createElement('div');launchBar.className='play-launch-bar';rightCol.append(launchBar);
  const launchBtn=document.createElement('button');launchBtn.className='primary';launchBtn.textContent='Launch Run';launchBtn.onclick=()=>{if(activeRun&&!s.settled&&!confirm('End current run?'))return;finishRun();startRun();};launchBar.append(launchBtn);

  const vehicleInfo=document.createElement('div');vehicleInfo.className='play-vehicle-info';rightCol.append(vehicleInfo);
  const vv=vehicles.find(v=>v.id===profile.selected)||vehicles[0];
  const vname=document.createElement('h3');vname.textContent=vv.name;vehicleInfo.append(vname);
  const ww=weapons.find(w=>w.id===vv.weapon);
  const vweapon=document.createElement('div');vweapon.className='play-info-line';vweapon.textContent='Starting Weapon: '+(ww?ww.name:'?');vehicleInfo.append(vweapon);
  const vimg=document.createElement('img');vimg.className='play-vehicle-img';vimg.src='images/Profile_Preview_Images/wreckoning-'+vv.id+'.png';vimg.alt=vv.name;vehicleInfo.append(vimg);
  const vdesc=document.createElement('div');vdesc.className='play-info-line';vdesc.textContent=vv.desc||'';vehicleInfo.append(vdesc);
  const vstats=document.createElement('table');vstats.className='play-stats-table';vehicleInfo.append(vstats);

  const vHead=document.createElement('h3');vHead.textContent='1. Choose Vehicle';leftCol.append(vHead);
  const grid=document.createElement('div');grid.className='vehicle-grid portrait-grid';leftCol.append(grid);
  for(const v of [...vehicles].sort((a,b)=>(Number(isUnlocked(profile,b))*2+Number(isEligible(profile,b)))-(Number(isUnlocked(profile,a))*2+Number(isEligible(profile,a))))){
    const b=document.createElement('button');b.className='vehicle-item portrait-item';const owned=isUnlocked(profile,v),eligible=isEligible(profile,v);b.disabled=!eligible||(!owned&&profile.scrap<v.price);b.setAttribute('aria-pressed',String(v.id===profile.selected));b.append(icon(v.id));
    const n=document.createElement('strong');n.textContent=v.name;b.append(n);
    const d=document.createElement('small');d.textContent=owned?weapons.find(w=>w.id===v.weapon).name:eligible?'Buy · '+v.price.toLocaleString()+' Scrap':'Locked';b.append(d);
    b.onclick=()=>{if(!owned){if(!confirm('Purchase '+v.name+' for '+v.price.toLocaleString()+' Scrap?')||!buyVehicle(profile,v.id))return}profile.selected=v.id;ui(owned?'vehicle_select':'purchase');persist();updateVehicleInfo();renderMenu();};
    grid.append(b);
  }

  const sHead=document.createElement('h3');sHead.textContent='2. Choose Stage';leftCol.append(sHead);
  const sGrid=document.createElement('div');sGrid.className='vehicle-grid';leftCol.append(sGrid);
  const stageOrder=['training','dead-end','scrap-city','terminal','gridlock','final'];
  const orderedStages=[...stages].sort((a,b)=>stageOrder.indexOf(a.id)-stageOrder.indexOf(b.id));
  for(const stage of orderedStages){
    const b=document.createElement('button');b.className='vehicle-item';b.disabled=!available(profile,stage);b.setAttribute('aria-pressed',String(profile.stage===stage.id));
    const h=document.createElement('div');h.className='garage-item-head';h.append(icon(stage.id),document.createTextNode(stage.name));b.append(h);
    const desc=document.createElement('small');desc.textContent=stage.desc+' · '+stage.duration/60+' min';b.append(desc);
    b.onclick=()=>{profile.stage=stage.id;ui('confirm');persist();renderMenu();};
    sGrid.append(b);
  }

  const mHead=document.createElement('h3');mHead.textContent='3. Run Rules';leftCol.append(mHead);
  const mGrid=document.createElement('div');mGrid.className='vehicle-grid';leftCol.append(mGrid);
  for(const m of modes){
    const b=document.createElement('button');b.className='vehicle-item';b.disabled=!available(profile,m);b.setAttribute('aria-pressed',String(profile.mode===m.id));
    const h=document.createElement('div');h.className='garage-item-head';h.append(icon(m.id),document.createTextNode(m.name));b.append(h);
    const d=document.createElement('small');d.textContent=(m.endless?'No time limit':m.clock===2?'2× stage clock':m.speed>1?'1.5× vehicle speed':m.threat?'Higher Threat':m.slots===1?'One weapon slot':'Normal rules');b.append(d);
    b.onclick=()=>{profile.mode=m.id;ui('confirm');persist();renderMenu();};
    mGrid.append(b);
  }

  function updateVehicleInfo(){
    const vv=vehicles.find(v=>v.id===profile.selected);
    if(!vv)return;
    const ww=weapons.find(w=>w.id===vv.weapon);
    const gb=garageBonus(profile);
    const hv=handlingValues(vv,gb);
    const it=ignitionTraits(vv.id);
    const tr=traits(vv.id);

    vname.textContent=vv.name;
    vweapon.textContent='Starting Weapon: '+(ww?ww.name:'?');
    vimg.src='images/Profile_Preview_Images/wreckoning-'+vv.id+'.png';
    vimg.alt=vv.name;
    vdesc.textContent=vv.desc||'';

    vstats.replaceChildren();

    const garageStatIds=new Set(['firepower','armor','hp','recovery','cooldown','area','velocity','duration','amount','speed','magnet','luck','growth','greed','threat','revival','reroll','skip','banish','density','acceleration','braking','turning','grip','nitroCapacity','nitroEfficiency','nitroRecharge','boostPower','ramPower','impactResistance','shutdownDelay','crankDuration','weaponSlots','equipmentSlots']);

    const rows=[
      [{id:'hp',label:'Durability',icon:'health'},{id:'armor',label:'Armor',icon:'armor'},{id:'recovery',label:'Recovery',icon:'regen'}],
      [{id:'acceleration',label:'Acceleration',icon:'acceleration'},{id:'topSpeed',label:'Top Speed',icon:'velocity'},{id:'braking',label:'Braking',icon:'brakes'}],
      [{id:'turning',label:'Turning',icon:'steering'},{id:'grip',label:'Grip',icon:'tires'},{id:'mass',label:'Mass',icon:'weight'}],
      [{id:'nitroCapacity',label:'Nitro Capacity',icon:'nitro-tank'},{id:'nitroEfficiency',label:'Nitro Efficiency',icon:'nitro-valve'},{id:'nitroRecharge',label:'Nitro Recharge',icon:'nitro-pump'}],
      [{id:'boostPower',label:'Boost Power',icon:'boost-injector'},{id:'shutdownDelay',label:'Idle Stability',icon:'starter-motor'},{id:'crankDuration',label:'Ignition Speed',icon:'starter-motor'}],
      [{id:'firepower',label:'Firepower',icon:'gun'},{id:'cooldown',label:'Cooldown',icon:'reload'},{id:'amount',label:'Amount',icon:'amount'}],
      [{id:'velocity',label:'Velocity',icon:'velocity'},{id:'duration',label:'Duration',icon:'duration'},{id:'area',label:'Area',icon:'area'}],
      [{id:'ramPower',label:'Ram Power',icon:'ram-bumper'},{id:'impactResistance',label:'Impact Resistance',icon:'impact-cage'},{id:'magnet',label:'Pickup Radius',icon:'magnet'}],
      [{id:'luck',label:'Luck',icon:'luck'},{id:'growth',label:'Growth',icon:'growth'},{id:'greed',label:'Greed',icon:'greed'}],
      [{id:'threat',label:'Threat',icon:'threat'},{id:'density',label:'Density',icon:'density'},{id:'revival',label:'Lives',icon:'revival'}],
      [{id:'reroll',label:'Reroll',icon:'reroll'},{id:'skip',label:'Skip',icon:'skip'},{id:'banish',label:'Banish',icon:'banish'}],
      [{id:'weaponSlots',label:'Weapon Slots',icon:'gun'},{id:'equipmentSlots',label:'Equipment Slots',icon:'sentry'},{id:'size',label:'Size',icon:'size'}],
    ];

    for(const row of rows){
      const tr=document.createElement('div');
      tr.className='play-stat-row';
      for(const cell of row){
        let val, isGarage;
        switch(cell.id){
          case 'hp': val=Math.round((baseStats.hp||100)+(vv.bonus.hp||0)+(gb.hp||0)); isGarage=garageStatIds.has('hp'); break;
          case 'armor': val=Math.round((vv.bonus.armor||0)+(gb.armor||0)); isGarage=garageStatIds.has('armor'); break;
          case 'recovery': val=((baseStats.recovery||0)+(vv.bonus.recovery||0)+(gb.recovery||0)).toFixed(2); isGarage=garageStatIds.has('recovery'); break;
          case 'acceleration': val=(hv.acceleration+(gb.acceleration||0)).toFixed(2); isGarage=garageStatIds.has('acceleration'); break;
          case 'topSpeed': val=(hv.topSpeed+(gb.speed||0)).toFixed(1); isGarage=garageStatIds.has('velocity'); break;
          case 'braking': val=(hv.braking+(gb.braking||0)).toFixed(2); isGarage=garageStatIds.has('braking'); break;
          case 'turning': val=(hv.turning*(180/Math.PI)+(gb.turning||0)*(180/Math.PI)).toFixed(0)+'°'; isGarage=garageStatIds.has('turning'); break;
          case 'grip': val=(hv.grip+(gb.grip||0)).toFixed(2); isGarage=garageStatIds.has('grip'); break;
          case 'mass': val=tr.mass.toFixed(2)+'×'; isGarage=false; break;
          case 'nitroCapacity': val=(tr.nitroCapacity+(gb.nitroCapacity||0)).toFixed(0); isGarage=garageStatIds.has('nitroCapacity'); break;
          case 'nitroEfficiency': val=((tr.nitroEfficiency||0)+(gb.nitroEfficiency||0)).toFixed(2); isGarage=garageStatIds.has('nitroEfficiency'); break;
          case 'nitroRecharge': val=(tr.nitroRecharge+(gb.nitroRecharge||0)).toFixed(2); isGarage=garageStatIds.has('nitroRecharge'); break;
          case 'boostPower': val=(gb.boostPower||0).toFixed(2); isGarage=true; break;
          case 'shutdownDelay': val=(it.shutdownDelay+(gb.shutdownDelay||0)).toFixed(1); isGarage=garageStatIds.has('shutdownDelay'); break;
          case 'crankDuration': val=(it.crankDuration+(gb.crankDuration||0)).toFixed(2); isGarage=garageStatIds.has('crankDuration'); break;
          case 'firepower': val=(gb.firepower||0).toFixed(2); isGarage=true; break;
          case 'cooldown': val=(gb.cooldown||0).toFixed(2); isGarage=true; break;
          case 'amount': val=(gb.amount||0).toFixed(0); isGarage=true; break;
          case 'velocity': val=(gb.velocity||0).toFixed(2); isGarage=true; break;
          case 'duration': val=(gb.duration||0).toFixed(2); isGarage=true; break;
          case 'area': val=(gb.area||0).toFixed(2); isGarage=true; break;
          case 'ramPower': val=(gb.ramPower||0).toFixed(2); isGarage=true; break;
          case 'impactResistance': val=(gb.impactResistance||0).toFixed(2); isGarage=true; break;
          case 'magnet': val=(gb.magnet||0).toFixed(2); isGarage=true; break;
          case 'luck': val=(gb.luck||0).toFixed(2); isGarage=true; break;
          case 'growth': val=(gb.growth||0).toFixed(2); isGarage=true; break;
          case 'greed': val=(gb.greed||0).toFixed(2); isGarage=true; break;
          case 'threat': val=(gb.threat||0).toFixed(2); isGarage=true; break;
          case 'density': val=(gb.density||0).toFixed(0); isGarage=true; break;
          case 'revival': val=(gb.revival||0).toFixed(0); isGarage=true; break;
          case 'reroll': val=(gb.reroll||0).toFixed(0); isGarage=true; break;
          case 'skip': val=(gb.skip||0).toFixed(0); isGarage=true; break;
          case 'banish': val=(gb.banish||0).toFixed(0); isGarage=true; break;
          case 'weaponSlots': val=(hv.weaponSlots||SLOT_PROGRESSION.base)+(gb.weaponSlots||0); isGarage=true; break;
          case 'equipmentSlots': val=(hv.equipmentSlots||SLOT_PROGRESSION.base)+(gb.equipmentSlots||0); isGarage=true; break;
          case 'size': val=vv.size.toFixed(1)+'×'; isGarage=false; break;
          default: val=0; isGarage=false; break;
        }

        const cell=document.createElement('div');
        cell.className='play-stat-cell'+(isGarage?' garage':'');
        cell.append(icon(cell.icon));
        const valSpan=document.createElement('span');
        valSpan.textContent=val;
        cell.append(valSpan);
        tr.append(cell);
      }
      vstats.append(tr);
    }
  }

  updateVehicleInfo();} else if(menuTab==='stages'){"""

    new_content = content[:start_idx] + new_play_tab + content[end_idx + len(end_marker):]

    with open('H:/GitHub/webxr/car-survivors/main.mjs', 'w') as f:
        f.write(new_content)
    
    print("Successfully replaced play tab section")
    print(f"Old length: {end_idx - start_idx}, New length: {len(new_play_tab)}")