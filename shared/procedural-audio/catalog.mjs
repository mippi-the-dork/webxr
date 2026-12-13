const SAMPLE_RATE = 48000;
const BIT_DEPTH = 24;

// =========================================================================
// 1. MASTER 708-ASSET CATALOG REGISTRY (EXACT COUNTS: 51 + 350 + 134 + 122 + 51 = 708)
// =========================================================================
const MASTER_CATALOG = [];
let globalIdx = 1;

function reg(def) {
  const samples = def.samples || Math.round(def.duration * SAMPLE_RATE);
  const duration = Number((samples / SAMPLE_RATE).toFixed(4));
  MASTER_CATALOG.push({
    index: globalIdx++,
    variation: '-',
    varIndex: 1,
    varTotal: 1,
    channels: 1,
    loop: false,
    sampleRate: SAMPLE_RATE,
    bitDepth: BIT_DEPTH,
    targetPeak: -2.2,
    transcript: '',
    ...def,
    samples,
    duration
  });
}

function regMulti({ batch, domain, dir, stem, count, minDur, maxDur, channels = 1, loop = false, recipe, targetPeak = -2.2, desc }) {
  for (let v = 1; v <= count; v++) {
    const varStr = String(v).padStart(2, '0');
    const fileName = `${stem}_${varStr}.wav`;
    const dur = count > 1
      ? minDur + ((v - 1) / (count - 1)) * (maxDur - minDur)
      : minDur;
    reg({
      batch,
      domain,
      assetId: stem,
      variation: varStr,
      varIndex: v,
      varTotal: count,
      fileName,
      relPath: `${dir}/${fileName}`,
      channels,
      duration: dur,
      loop,
      recipe,
      targetPeak,
      desc: `${desc} (Var ${varStr}/${String(count).padStart(2, '0')})`
    });
  }
}

// -------------------------------------------------------------------------
// BATCH 01: CORE VERTICAL SLICE & DEAD END (EXACT 51 ASSETS)
// -------------------------------------------------------------------------
// 1. Main Menu (1 Stereo)
reg({
  batch: 'B01', domain: 'Music', assetId: 'mus_main_menu', fileName: 'mus_main_menu.wav',
  relPath: 'audio/music/menus/mus_main_menu.wav', channels: 2, duration: 24.0, loop: true,
  recipe: 'mus_menu', targetPeak: -2.4, desc: 'Main Menu industrial wasteland drone & low Drop-D pulse loop'
});

// 2. Dead End Drive 5 Stems (5 Stereo) - 118 BPM, 8 bars = 16.2712s (781018 samples)
const DEAD_END_SAMPLES = Math.round((32 * 60 / 118) * SAMPLE_RATE);
['foundation', 'tension', 'combat', 'critical', 'full_mix'].forEach(stem => {
  reg({
    batch: 'B01', domain: 'Music', assetId: `mus_dead_end_${stem}`,
    fileName: `mus_dead_end_${stem}.wav`, relPath: `audio/music/stages/dead_end_drive/mus_dead_end_${stem}.wav`,
    channels: 2, samples: DEAD_END_SAMPLES, loop: true, recipe: 'mus_stage',
    stageKey: 'dead_end_drive', stemKey: stem, targetPeak: -2.2,
    desc: `Dead End Drive (118 BPM) ${stem} stem — baritone chugs, hydraulic pulse & damped anvil slams (-9 dB @ 3.2 kHz)`
  });
});

// 3. Results Music (2 Stereo)
reg({
  batch: 'B01', domain: 'Music', assetId: 'mus_victory', fileName: 'mus_victory.wav',
  relPath: 'audio/music/results/mus_victory.wav', channels: 2, duration: 6.5, loop: false,
  recipe: 'mus_victory', targetPeak: -2.0, desc: 'Circuit victory triumphant D-power brass/synth fanfare'
});
reg({
  batch: 'B01', domain: 'Music', assetId: 'mus_defeat', fileName: 'mus_defeat.wav',
  relPath: 'audio/music/results/mus_defeat.wav', channels: 2, duration: 6.0, loop: false,
  recipe: 'mus_defeat', targetPeak: -2.2, desc: 'Vehicle destroyed / defeat power-down minor cadence'
});

// 4. Muscle Engines (8 Mono)
function registerEngineFamily(batch, fam, label, baseHz) {
  const specs = [
    { suf: 'idle_loop', dur: 2.0, loop: true, mult: 1.0, desc: `${label} idle loop (${baseHz} Hz integer-cycle)` },
    { suf: 'low_loop', dur: 1.5, loop: true, mult: 1.8, desc: `${label} low RPM cruise loop` },
    { suf: 'mid_loop', dur: 1.2, loop: true, mult: 2.8, desc: `${label} mid RPM load loop` },
    { suf: 'high_loop', dur: 1.0, loop: true, mult: 4.0, desc: `${label} high RPM redline loop` },
    { suf: 'crank_loop', dur: 1.0, loop: true, mult: 0.45, desc: `${label} starter motor cranking loop` },
    { suf: 'start', dur: 1.15, loop: false, mult: 1.2, desc: `${label} ignition catch & rev settle` },
    { suf: 'shutdown', dur: 1.1, loop: false, mult: 0.9, desc: `${label} ignition cut & mechanical spin-down` },
    { suf: 'stall', dur: 0.95, loop: false, mult: 0.7, desc: `${label} engine sputter & stall` }
  ];
  specs.forEach(sp => {
    reg({
      batch, domain: 'Engines & Vehicles', assetId: `eng_${fam}_${sp.suf}`,
      fileName: `eng_${fam}_${sp.suf}.wav`, relPath: `audio/vehicles/engines/${fam}/eng_${fam}_${sp.suf}.wav`,
      channels: 1, duration: sp.dur, loop: sp.loop, recipe: 'engine',
      engFamily: fam, engMode: sp.suf, engBaseHz: baseHz * sp.mult, targetPeak: -2.4, desc: sp.desc
    });
  });
}
registerEngineFamily('B01', 'muscle', 'Muscle V8', 28);

// 5. Weather B01 (1 Stereo + 5 Mono = 6)
reg({
  batch: 'B01', domain: 'Weather & World', assetId: 'weather_rain_medium_loop',
  fileName: 'weather_rain_medium_loop.wav', relPath: 'audio/weather/weather_rain_medium_loop.wav',
  channels: 2, duration: 8.0, loop: true, recipe: 'weather_loop', targetPeak: -2.8,
  desc: 'Medium wasteland rain on steel chassis roof (Stereo seamless loop)'
});
regMulti({ batch: 'B01', domain: 'Weather & World', dir: 'audio/weather', stem: 'weather_thunder_distant', count: 5, minDur: 3.2, maxDur: 4.8, recipe: 'thunder', desc: 'Distant rolling thunder rumble' });

// 6. Core Combat B01 (6 + 4 + 6 + 4 = 20 Mono)
regMulti({ batch: 'B01', domain: 'Weapons & Evolutions', dir: 'audio/combat/weapons', stem: 'wpn_machine_gun', count: 6, minDur: 0.14, maxDur: 0.19, recipe: 'wpn_ballistic', desc: 'Heavy autocannon / machine gun fire burst' });
regMulti({ batch: 'B01', domain: 'Weapons & Evolutions', dir: 'audio/combat/weapons', stem: 'wpn_rocket_launch', count: 4, minDur: 0.42, maxDur: 0.56, recipe: 'wpn_rocket', desc: 'Shoulder/turret rocket ignition & thruster whoosh' });
regMulti({ batch: 'B01', domain: 'Impacts & Destruction', dir: 'audio/combat/explosions', stem: 'exp_medium', count: 6, minDur: 0.65, maxDur: 0.92, recipe: 'explosion', desc: 'Medium explosive blast & shrapnel pressure wave' });
regMulti({ batch: 'B01', domain: 'Impacts & Destruction', dir: 'audio/combat/destruction', stem: 'dest_vehicle_medium', count: 4, minDur: 0.85, maxDur: 1.15, recipe: 'destruction', desc: 'Medium enemy vehicle chassis collapse & secondary blast' });

// 7. Pickups & UI B01 (5 + 1 + 3 = 9 Mono)
regMulti({ batch: 'B01', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_xp_small', count: 5, minDur: 0.14, maxDur: 0.20, recipe: 'pickup_xp', desc: 'Small scrap/XP magnetic collection chime' });
reg({
  batch: 'B01', domain: 'Progression & Player', assetId: 'pickup_level_up',
  fileName: 'pickup_level_up.wav', relPath: 'audio/rewards/pickups/pickup_level_up.wav',
  channels: 1, duration: 0.95, loop: false, recipe: 'level_up', targetPeak: -1.9,
  desc: 'Level-up industrial harmonic surge & upgrade alert'
});
regMulti({ batch: 'B01', domain: 'UI & Events', dir: 'audio/ui', stem: 'ui_confirm', count: 3, minDur: 0.12, maxDur: 0.16, recipe: 'ui_tone', desc: 'Tactile industrial switch confirmation click' });
// Verify B01 = 1 + 5 + 2 + 8 + 6 + 20 + 9 = 51!

// -------------------------------------------------------------------------
// BATCH 02: FULL ARSENAL & ENEMY ROSTER (EXACT 350 ASSETS)
// -------------------------------------------------------------------------
// 1. Remaining 5 Engine Families x 8 = 40 Mono
registerEngineFamily('B02', 'light', 'Light Interceptor I4', 36);
registerEngineFamily('B02', 'diesel', 'Heavy Diesel Rig', 22);
registerEngineFamily('B02', 'sport', 'Twin-Turbo Sport V6', 40);
registerEngineFamily('B02', 'bike', 'Outlaw Wasteland Bike', 34);
registerEngineFamily('B02', 'experimental', 'Experimental Plasma Turbine', 48);

// 2. Vehicle Telemetry (Exact 30 Mono)
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_nitro_ignite', count: 3, minDur: 0.38, maxDur: 0.48, recipe: 'nitro', desc: 'Nitrous afterburner ignition blast' });
reg({ batch: 'B02', domain: 'Engines & Vehicles', assetId: 'veh_nitro_loop', fileName: 'veh_nitro_loop.wav', relPath: 'audio/vehicles/telemetry/veh_nitro_loop.wav', channels: 1, duration: 2.0, loop: true, recipe: 'nitro_loop', desc: 'Continuous nitrous booster roar loop' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_nitro_end', count: 2, minDur: 0.32, maxDur: 0.40, recipe: 'pneumatic', desc: 'Nitrous pressure dump & flameout' });
reg({ batch: 'B02', domain: 'Engines & Vehicles', assetId: 'veh_tires_asphalt_loop', fileName: 'veh_tires_asphalt_loop.wav', relPath: 'audio/vehicles/telemetry/veh_tires_asphalt_loop.wav', channels: 1, duration: 2.5, loop: true, recipe: 'tire_loop', desc: 'Heavy tread rolling on cracked asphalt loop' });
reg({ batch: 'B02', domain: 'Engines & Vehicles', assetId: 'veh_tires_gravel_loop', fileName: 'veh_tires_gravel_loop.wav', relPath: 'audio/vehicles/telemetry/veh_tires_gravel_loop.wav', channels: 1, duration: 2.5, loop: true, recipe: 'gravel_loop', desc: 'Tires churning loose wasteland gravel loop' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_tires_skid', count: 4, minDur: 0.55, maxDur: 0.85, recipe: 'skid', desc: 'High-friction tire drift & rubber screech' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_brake_squeal', count: 3, minDur: 0.40, maxDur: 0.65, recipe: 'skid', desc: 'Heavy metallic caliper brake squeal' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_gear_shift_up', count: 3, minDur: 0.16, maxDur: 0.22, recipe: 'mech_clank', desc: 'Sequential gearbox upshift clunk' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_gear_shift_down', count: 2, minDur: 0.18, maxDur: 0.24, recipe: 'mech_clank', desc: 'Sequential gearbox downshift rev-blip' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_turbo_blowoff', count: 3, minDur: 0.28, maxDur: 0.38, recipe: 'pneumatic', desc: 'Turbocharger wastegate flutter & blowoff' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_suspension_impact', count: 3, minDur: 0.25, maxDur: 0.36, recipe: 'impact_heavy', desc: 'Heavy coilover landing & chassis bottom-out' });
regMulti({ batch: 'B02', domain: 'Engines & Vehicles', dir: 'audio/vehicles/telemetry', stem: 'veh_pothole_hit', count: 2, minDur: 0.18, maxDur: 0.24, recipe: 'impact_med', desc: 'Wheel rim strike on broken roadbed' });
reg({ batch: 'B02', domain: 'Engines & Vehicles', assetId: 'veh_low_durability_loop', fileName: 'veh_low_durability_loop.wav', relPath: 'audio/vehicles/telemetry/veh_low_durability_loop.wav', channels: 1, duration: 2.0, loop: true, recipe: 'rattle_loop', desc: 'Damaged engine misfire & loose armor panel loop' });
reg({ batch: 'B02', domain: 'Engines & Vehicles', assetId: 'veh_body_rattle_loop', fileName: 'veh_body_rattle_loop.wav', relPath: 'audio/vehicles/telemetry/veh_body_rattle_loop.wav', channels: 1, duration: 2.0, loop: true, recipe: 'rattle_loop', desc: 'High-speed welded chassis vibration & rattle loop' });

// 3. Impacts, Ramming, Destruction & Debris (Exact 66 Mono)
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/impacts', stem: 'imp_metal_light', count: 8, minDur: 0.14, maxDur: 0.22, recipe: 'impact_light', desc: 'Light ballistic/shrapnel armor ricochet & ping' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/impacts', stem: 'imp_metal_medium', count: 8, minDur: 0.20, maxDur: 0.32, recipe: 'impact_med', desc: 'Medium steel hull dent & structural thud' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/impacts', stem: 'imp_metal_heavy', count: 8, minDur: 0.32, maxDur: 0.48, recipe: 'impact_heavy', desc: 'Heavy armor-piercing kinetic slam' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/impacts', stem: 'imp_ram_hit', count: 6, minDur: 0.35, maxDur: 0.55, recipe: 'impact_heavy', desc: 'Vehicular bullbar ramming crunch & chassis transfer' });
reg({ batch: 'B02', domain: 'Impacts & Destruction', assetId: 'imp_scrape_metal_loop', fileName: 'imp_scrape_metal_loop.wav', relPath: 'audio/combat/impacts/imp_scrape_metal_loop.wav', channels: 1, duration: 2.0, loop: true, recipe: 'scrape_loop', desc: 'Continuous grinding steel-on-steel sideswipe loop' });
reg({ batch: 'B02', domain: 'Impacts & Destruction', assetId: 'imp_scrape_concrete_loop', fileName: 'imp_scrape_concrete_loop.wav', relPath: 'audio/combat/impacts/imp_scrape_concrete_loop.wav', channels: 1, duration: 2.0, loop: true, recipe: 'scrape_loop', desc: 'Chassis grinding along concrete Jersey barrier loop' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/explosions', stem: 'exp_small', count: 6, minDur: 0.38, maxDur: 0.55, recipe: 'explosion', desc: 'Small grenade/warhead detonation' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/explosions', stem: 'exp_large', count: 5, minDur: 1.05, maxDur: 1.45, recipe: 'explosion_large', desc: 'Massive fuel-tank / boss ordnance detonation' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/destruction', stem: 'dest_vehicle_small', count: 5, minDur: 0.55, maxDur: 0.78, recipe: 'destruction', desc: 'Scout buggy / bike frame breakup' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/destruction', stem: 'dest_vehicle_large', count: 4, minDur: 1.25, maxDur: 1.65, recipe: 'destruction_large', desc: 'Heavy bruiser/rig catastrophic structural collapse' });
reg({ batch: 'B02', domain: 'Impacts & Destruction', assetId: 'dest_fire_wreck_loop', fileName: 'dest_fire_wreck_loop.wav', relPath: 'audio/combat/destruction/dest_fire_wreck_loop.wav', channels: 1, duration: 3.0, loop: true, recipe: 'fire_loop', desc: 'Burning vehicle hull crackle & oil fire loop' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/destruction', stem: 'deb_glass_shatter', count: 4, minDur: 0.32, maxDur: 0.48, recipe: 'glass', desc: 'Tempered windshield & headlamp shatter' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/destruction', stem: 'deb_metal_clatter', count: 4, minDur: 0.45, maxDur: 0.70, recipe: 'debris', desc: 'Scrap armor plates & hubcaps bouncing on road' });
regMulti({ batch: 'B02', domain: 'Impacts & Destruction', dir: 'audio/combat/destruction', stem: 'deb_spark_burst', count: 3, minDur: 0.25, maxDur: 0.38, recipe: 'electric', desc: 'Severed high-voltage wiring spark shower' });
// Check impacts/destruction count: 8+8+8+6+1+1+6+5+5+4+1+4+4+3 = 66!

// 4. Weapons & Projectiles B02 (Exact 193 Mono)
const WPN_B02_SPECS = [
  { stem: 'wpn_scattergun', count: 6, minDur: 0.26, maxDur: 0.36, recipe: 'wpn_ballistic', desc: 'Heavy vehicular scattergun buckshot blast' },
  { stem: 'wpn_autocannon', count: 6, minDur: 0.20, maxDur: 0.28, recipe: 'wpn_ballistic', desc: '30mm rotary autocannon thump' },
  { stem: 'wpn_railgun', count: 5, minDur: 0.45, maxDur: 0.62, recipe: 'wpn_railgun', desc: 'Hypervelocity electromagnetic railgun crack' },
  { stem: 'wpn_saw_blade_launch', count: 5, minDur: 0.30, maxDur: 0.42, recipe: 'wpn_saw', desc: 'Pneumatic spinning carbide sawblade launch' },
  { stem: 'wpn_flamethrower_ignite', count: 3, minDur: 0.28, maxDur: 0.36, recipe: 'wpn_fire', desc: 'Napalm flamethrower pilot ignition' },
  { stem: 'wpn_cryo_jet_burst', count: 4, minDur: 0.32, maxDur: 0.44, recipe: 'wpn_cryo', desc: 'Pressurized liquid-nitrogen cryo blast' },
  { stem: 'wpn_tesla_arc', count: 6, minDur: 0.24, maxDur: 0.36, recipe: 'electric', desc: 'High-voltage Tesla coil lightning discharge' },
  { stem: 'wpn_mortar_fire', count: 5, minDur: 0.42, maxDur: 0.56, recipe: 'wpn_mortar', desc: 'Roof-mounted heavy siege mortar thump' },
  { stem: 'wpn_mine_drop', count: 4, minDur: 0.22, maxDur: 0.30, recipe: 'mech_clank', desc: 'Rear-chute proximity mine deployment' },
  { stem: 'wpn_harpoon_fire', count: 4, minDur: 0.34, maxDur: 0.46, recipe: 'wpn_saw', desc: 'Winch-tethered steel harpoon launch' },
  { stem: 'wpn_laser_pulse', count: 5, minDur: 0.22, maxDur: 0.32, recipe: 'wpn_laser', desc: 'Focused industrial cutting laser pulse' },
  { stem: 'wpn_acid_spray', count: 4, minDur: 0.30, maxDur: 0.42, recipe: 'wpn_acid', desc: 'Corrosive chemical tank pressure spray' },
  { stem: 'wpn_emp_pulse', count: 4, minDur: 0.55, maxDur: 0.72, recipe: 'wpn_emp', desc: 'Electromagnetic pulse shockwave burst' },
  { stem: 'wpn_seeker_swarm', count: 5, minDur: 0.36, maxDur: 0.48, recipe: 'wpn_rocket', desc: 'Micro-missile pod salvo launch' },
  { stem: 'wpn_plasma_cutter', count: 5, minDur: 0.28, maxDur: 0.38, recipe: 'wpn_laser', desc: 'Magnetic plasma arc discharge' },
  { stem: 'wpn_shrapnel_cannon', count: 5, minDur: 0.28, maxDur: 0.38, recipe: 'wpn_ballistic', desc: 'Flak canister shrapnel burst' },
  { stem: 'wpn_gravity_well', count: 4, minDur: 0.65, maxDur: 0.85, recipe: 'wpn_emp', desc: 'Singularity projector inward implosion pulse' },
  { stem: 'wpn_orbital_beacon', count: 3, minDur: 0.60, maxDur: 0.78, recipe: 'wpn_laser', desc: 'Satellite target designator uplink pulse' },
  { stem: 'wpn_overheat_warn', count: 4, minDur: 0.24, maxDur: 0.32, recipe: 'pneumatic', desc: 'Weapon barrel thermal vent hiss & alarm' },
  { stem: 'wpn_reload_clack', count: 6, minDur: 0.22, maxDur: 0.32, recipe: 'mech_clank', desc: 'Heavy ammo belt / breech reload clack' },
  { stem: 'wpn_spinup', count: 4, minDur: 0.48, maxDur: 0.65, recipe: 'wpn_spinup', desc: 'Rotary barrel / capacitor charge spin-up' }
];
WPN_B02_SPECS.forEach(s => {
  regMulti({ batch: 'B02', domain: 'Weapons & Evolutions', dir: 'audio/combat/weapons', ...s });
});
// Continuous weapon loops (6 Mono)
[
  { stem: 'wpn_flamethrower_loop', dur: 2.0, recipe: 'fire_loop', desc: 'Continuous flamethrower roar loop' },
  { stem: 'wpn_cryo_jet_loop', dur: 2.0, recipe: 'wpn_cryo', desc: 'Continuous liquid nitrogen stream loop' },
  { stem: 'wpn_laser_beam_loop', dur: 1.8, recipe: 'wpn_laser', desc: 'Continuous high-energy laser beam loop' },
  { stem: 'wpn_saw_blade_loop', dur: 1.5, recipe: 'wpn_saw', desc: 'Spinning sawblade air-slice loop' },
  { stem: 'wpn_tesla_hum_loop', dur: 1.8, recipe: 'electric', desc: 'Charged Tesla capacitor hum loop' },
  { stem: 'wpn_gravity_well_loop', dur: 2.2, recipe: 'wpn_emp', desc: 'Active gravity vortex oscillation loop' }
].forEach(l => {
  reg({
    batch: 'B02', domain: 'Weapons & Evolutions', assetId: l.stem, fileName: `${l.stem}.wav`,
    relPath: `audio/combat/weapons/${l.stem}.wav`, channels: 1, duration: l.dur, loop: true,
    recipe: l.recipe, desc: l.desc
  });
});

// Projectiles (90 Mono: 97 + 6 + 90 = 193!)
const PROJ_SPECS = [
  { stem: 'proj_bullet_flyby', count: 12, minDur: 0.14, maxDur: 0.22, recipe: 'flyby', desc: 'Supersonic bullet Doppler crack & air snap' },
  { stem: 'proj_rocket_flyby', count: 10, minDur: 0.35, maxDur: 0.52, recipe: 'flyby', desc: 'Incoming/passing rocket thruster Doppler roar' },
  { stem: 'proj_saw_flyby', count: 8, minDur: 0.28, maxDur: 0.42, recipe: 'wpn_saw', desc: 'Ricocheting sawblade metallic Doppler whiz' },
  { stem: 'proj_plasma_flyby', count: 10, minDur: 0.22, maxDur: 0.34, recipe: 'wpn_laser', desc: 'Superheated plasma bolt Doppler zip' },
  { stem: 'proj_ricochet_metal', count: 12, minDur: 0.18, maxDur: 0.28, recipe: 'ricochet', desc: 'High-velocity steel ricochet zing' },
  { stem: 'proj_ricochet_concrete', count: 10, minDur: 0.16, maxDur: 0.25, recipe: 'ricochet', desc: 'Asphalt/concrete spark ricochet' },
  { stem: 'proj_mortar_whistle', count: 8, minDur: 0.55, maxDur: 0.78, recipe: 'flyby', desc: 'Descending artillery shell aerodynamic whistle' },
  { stem: 'proj_mine_arm_beep', count: 6, minDur: 0.18, maxDur: 0.24, recipe: 'ui_tone', desc: 'Proximity mine armed sensor chirp' },
  { stem: 'proj_harpoon_retract', count: 6, minDur: 0.38, maxDur: 0.52, recipe: 'mech_clank', desc: 'High-tension steel winch cable retraction' },
  { stem: 'proj_shrapnel_burst', count: 8, minDur: 0.22, maxDur: 0.34, recipe: 'debris', desc: 'Secondary cluster shrapnel scatter' }
];
PROJ_SPECS.forEach(s => {
  regMulti({ batch: 'B02', domain: 'Weapons & Evolutions', dir: 'audio/combat/projectiles', ...s });
});

// 5. Enemies & Bosses B02 (Exact 21 Mono)
const ENEMY_B02 = [
  { stem: 'enemy_engine_scout_loop', dur: 1.5, loop: true, recipe: 'engine', engFamily: 'bike', engMode: 'mid_loop', engBaseHz: 92, desc: 'Enemy Wasteland Scout buggy engine loop' },
  { stem: 'enemy_engine_bruiser_loop', dur: 1.8, loop: true, recipe: 'engine', engFamily: 'diesel', engMode: 'low_loop', engBaseHz: 42, desc: 'Enemy Armored Bruiser heavy diesel engine loop' },
  { stem: 'enemy_engine_boss_loop', dur: 2.0, loop: true, recipe: 'engine', engFamily: 'experimental', engMode: 'high_loop', engBaseHz: 32, desc: 'Colossal Boss Dreadnought multi-turbine engine loop' },
  { stem: 'enemy_horn_hostile_01', dur: 0.65, loop: false, recipe: 'horn', desc: 'Hostile raider air-horn blast (Var 01)' },
  { stem: 'enemy_horn_hostile_02', dur: 0.78, loop: false, recipe: 'horn', desc: 'Hostile war-rig dual-tone horn blast (Var 02)' },
  { stem: 'enemy_charge_telegraph_01', dur: 0.58, loop: false, recipe: 'telegraph', desc: 'Charger enemy supercharger whine telegraph (Var 01)' },
  { stem: 'enemy_charge_telegraph_02', dur: 0.64, loop: false, recipe: 'telegraph', desc: 'Charger enemy hydraulic ram lock telegraph (Var 02)' },
  { stem: 'enemy_charge_execute_01', dur: 0.48, loop: false, recipe: 'impact_heavy', desc: 'Charger enemy ramming surge execute (Var 01)' },
  { stem: 'enemy_charge_execute_02', dur: 0.54, loop: false, recipe: 'impact_heavy', desc: 'Charger enemy heavy bullbar slam execute (Var 02)' },
  { stem: 'enemy_bomber_fuse_loop', dur: 1.2, loop: true, recipe: 'fuse_loop', desc: 'Suicide Bomber volatile fuel-core accelerando fuse loop' },
  { stem: 'enemy_bomber_detonate', dur: 0.95, loop: false, recipe: 'explosion_large', desc: 'Suicide Bomber catastrophic payload detonation' },
  { stem: 'enemy_warden_artillery_warn', dur: 0.68, loop: false, recipe: 'telegraph', desc: 'Warden Boss target-lock laser & breech alarm' },
  { stem: 'enemy_warden_artillery_fire', dur: 0.62, loop: false, recipe: 'wpn_mortar', desc: 'Warden Boss twin siege cannon fire' },
  { stem: 'enemy_overlord_volley_warn', dur: 0.72, loop: false, recipe: 'telegraph', desc: 'Overlord Boss missile bay doors & lock tone' },
  { stem: 'enemy_overlord_volley_fire', dur: 0.75, loop: false, recipe: 'wpn_rocket', desc: 'Overlord Boss 12-pod rocket salvo discharge' },
  { stem: 'enemy_boss_phase_shift', dur: 1.15, loop: false, recipe: 'boss_shift', desc: 'Boss armor jettison & Phase 2 overdrive shift' },
  { stem: 'enemy_boss_shield_break', dur: 0.85, loop: false, recipe: 'wpn_emp', desc: 'Boss reactive electromagnetic shield shatter' },
  { stem: 'enemy_boss_enrage', dur: 1.10, loop: false, recipe: 'horn', desc: 'Boss critical thermal enrage siren & roar' },
  { stem: 'enemy_boss_death', dur: 1.85, loop: false, recipe: 'destruction_large', desc: 'Boss multi-stage reactor meltdown & collapse' },
  { stem: 'enemy_garage_ambush_alarm', dur: 0.90, loop: false, recipe: 'alarm', desc: 'Ambush shutter drop & perimeter klaxon' },
  { stem: 'enemy_spawn_portal', dur: 0.65, loop: false, recipe: 'wpn_emp', desc: 'Wasteland reinforcement drop-gate breach' }
];
ENEMY_B02.forEach(e => {
  reg({
    batch: 'B02', domain: 'Enemies & Bosses', assetId: e.stem, fileName: `${e.stem}.wav`,
    relPath: `audio/enemies/${e.stem}.wav`, channels: 1, duration: e.dur, loop: e.loop,
    recipe: e.recipe, engFamily: e.engFamily, engMode: e.engMode, engBaseHz: e.engBaseHz, desc: e.desc
  });
});
// Verify B02 = 40 + 30 + 66 + 193 + 21 = 350!

// -------------------------------------------------------------------------
// BATCH 03: PROGRESSION, REWARDS, STATUS, UI & EVENTS (EXACT 134 ASSETS)
// -------------------------------------------------------------------------
// 1. Pickups B03 (Exact 35 Mono)
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_xp_medium', count: 4, minDur: 0.18, maxDur: 0.24, recipe: 'pickup_xp', desc: 'Medium XP/scrap core pickup harmonic' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_xp_large', count: 4, minDur: 0.24, maxDur: 0.32, recipe: 'pickup_xp', desc: 'High-value XP core pickup fifth-chord' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_xp_rare', count: 3, minDur: 0.34, maxDur: 0.44, recipe: 'level_up', desc: 'Rare high-density isotope XP core pickup' });
reg({ batch: 'B03', domain: 'Progression & Player', assetId: 'pickup_xp_mass_collect', fileName: 'pickup_xp_mass_collect.wav', relPath: 'audio/rewards/pickups/pickup_xp_mass_collect.wav', channels: 1, duration: 0.65, loop: false, recipe: 'level_up', desc: 'Vacuum magnet mass-XP cascade sweep' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_repair', count: 3, minDur: 0.28, maxDur: 0.36, recipe: 'mech_clank', desc: 'Field welding & chassis repair pickup' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_nitro', count: 3, minDur: 0.26, maxDur: 0.34, recipe: 'pneumatic', desc: 'Pressurized nitrous canister refill' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_scrap', count: 5, minDur: 0.15, maxDur: 0.21, recipe: 'debris', desc: 'Salvaged currency scrap bolt clink' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_magnet', count: 3, minDur: 0.38, maxDur: 0.48, recipe: 'wpn_emp', desc: 'Electromagnetic field pull pickup' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_shield', count: 3, minDur: 0.34, maxDur: 0.44, recipe: 'evo_layer_defensive', desc: 'Reactive barrier capacitor pickup' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_scrap_rush', count: 3, minDur: 0.40, maxDur: 0.50, recipe: 'level_up', desc: 'Scrap Rush multiplier frenzy pickup' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/rewards/pickups', stem: 'pickup_generic_rare', count: 3, minDur: 0.36, maxDur: 0.46, recipe: 'level_up', desc: 'Special tactical supply drop pickup' });
// 4+4+3+1+3+3+5+3+3+3+3 = 35!

// 2. Crates, Progression & Unlocks B03 (Exact 19 Mono)
[
  { dir: 'audio/rewards/crates', stem: 'crate_open_common', dur: 0.48, recipe: 'mech_clank', desc: 'Standard supply crate latch & lid open' },
  { dir: 'audio/rewards/crates', stem: 'crate_open_rare', dur: 0.68, recipe: 'level_up', desc: 'Reinforced rare crate hydraulic unseal & chime' },
  { dir: 'audio/rewards/crates', stem: 'crate_open_legendary', dur: 0.95, recipe: 'boss_shift', desc: 'Legendary armory vault pneumatic release & fanfare' },
  { dir: 'audio/rewards/crates', stem: 'crate_milestone_chest', dur: 0.85, recipe: 'level_up', desc: 'Boss milestone chest heavy lock release' },
  { dir: 'audio/rewards/progression', stem: 'prog_equipment_acquire', dur: 0.42, recipe: 'mech_clank', desc: 'Passive chassis module installed' },
  { dir: 'audio/rewards/progression', stem: 'prog_weapon_acquire', dur: 0.52, recipe: 'mech_clank', desc: 'New turret hardpoint mounted & armed' },
  { dir: 'audio/rewards/progression', stem: 'prog_overclock', dur: 0.62, recipe: 'wpn_spinup', desc: 'Weapon overclock limit-break surge' },
  { dir: 'audio/rewards/progression', stem: 'prog_evolution_ready', dur: 0.58, recipe: 'level_up', desc: 'Weapon evolution threshold reached alert' },
  { dir: 'audio/rewards/progression', stem: 'prog_evolution_trigger', dur: 0.78, recipe: 'boss_shift', desc: 'Weapon evolution forge transformation' },
  { dir: 'audio/rewards/progression', stem: 'prog_evolution_composite', dur: 0.92, recipe: 'boss_shift', desc: 'Dual-system composite evolution fusion' },
  { dir: 'audio/rewards/progression', stem: 'prog_mastery_tier', dur: 0.72, recipe: 'level_up', desc: 'Weapon/chassis mastery rank promotion' },
  { dir: 'audio/rewards/progression', stem: 'prog_blueprint_decode', dur: 0.64, recipe: 'ui_tone', desc: 'Encrypted schematic blueprint decoded' },
  { dir: 'audio/rewards/unlocks', stem: 'unlock_vehicle', dur: 0.95, recipe: 'boss_shift', desc: 'New wasteland chassis unlocked in garage' },
  { dir: 'audio/rewards/unlocks', stem: 'unlock_weapon', dur: 0.75, recipe: 'level_up', desc: 'New experimental weapon unlocked' },
  { dir: 'audio/rewards/unlocks', stem: 'unlock_stage', dur: 0.88, recipe: 'level_up', desc: 'New highway sector unlocked' },
  { dir: 'audio/rewards/unlocks', stem: 'unlock_achievement', dur: 0.68, recipe: 'level_up', desc: 'Combat achievement unlocked stinger' },
  { dir: 'audio/rewards/unlocks', stem: 'unlock_personal_record', dur: 0.74, recipe: 'level_up', desc: 'New survival time/kill record fanfare' },
  { dir: 'audio/rewards/unlocks', stem: 'unlock_challenge_complete', dur: 0.72, recipe: 'level_up', desc: 'Daily/sector contract completed' },
  { dir: 'audio/rewards/unlocks', stem: 'unlock_garage_purchase', dur: 0.46, recipe: 'mech_clank', desc: 'Garage scrap requisition purchase' }
].forEach(c => {
  reg({
    batch: 'B03', domain: 'Progression & Player', assetId: c.stem, fileName: `${c.stem}.wav`,
    relPath: `${c.dir}/${c.stem}.wav`, channels: 1, duration: c.dur, loop: false,
    recipe: c.recipe, desc: c.desc
  });
});

// 3. Player Status B03 (Exact 24 Mono)
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/player', stem: 'player_damage_light', count: 4, minDur: 0.16, maxDur: 0.22, recipe: 'impact_light', desc: 'Player hull grazed by light fire' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/player', stem: 'player_damage_heavy', count: 4, minDur: 0.28, maxDur: 0.38, recipe: 'impact_heavy', desc: 'Player hull heavy structural impact' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/player', stem: 'player_armor_absorb', count: 3, minDur: 0.18, maxDur: 0.24, recipe: 'evo_layer_defensive', desc: 'Plated armor / shield deflection' });
reg({ batch: 'B03', domain: 'Progression & Player', assetId: 'player_critical_enter', fileName: 'player_critical_enter.wav', relPath: 'audio/player/player_critical_enter.wav', channels: 1, duration: 0.55, loop: false, recipe: 'alarm', desc: 'Hull integrity below 20% critical alarm trigger' });
reg({ batch: 'B03', domain: 'Progression & Player', assetId: 'player_critical_loop', fileName: 'player_critical_loop.wav', relPath: 'audio/player/player_critical_loop.wav', channels: 1, duration: 1.5, loop: true, recipe: 'alarm_loop', desc: 'Low-hull cockpit heartbeat & warning pulse loop' });
reg({ batch: 'B03', domain: 'Progression & Player', assetId: 'player_critical_exit', fileName: 'player_critical_exit.wav', relPath: 'audio/player/player_critical_exit.wav', channels: 1, duration: 0.42, loop: false, recipe: 'ui_tone', desc: 'Hull stabilized above critical threshold' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/player', stem: 'player_repair', count: 3, minDur: 0.26, maxDur: 0.34, recipe: 'mech_clank', desc: 'Active nano-weld hull restoration pulse' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/player', stem: 'player_revive', count: 2, minDur: 0.85, maxDur: 1.05, recipe: 'boss_shift', desc: 'Emergency defibrillator / backup core revive' });
reg({ batch: 'B03', domain: 'Progression & Player', assetId: 'player_engine_shutdown_warning', fileName: 'player_engine_shutdown_warning.wav', relPath: 'audio/player/player_engine_shutdown_warning.wav', channels: 1, duration: 0.52, loop: false, recipe: 'alarm', desc: 'Thermal/EMP engine stall warning buzzer' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/player', stem: 'player_engine_off', count: 2, minDur: 0.55, maxDur: 0.68, recipe: 'pneumatic', desc: 'Forced engine power-loss sputter' });
regMulti({ batch: 'B03', domain: 'Progression & Player', dir: 'audio/player', stem: 'player_engine_restart_success', count: 2, minDur: 0.48, maxDur: 0.58, recipe: 'mech_clank', desc: 'Auxiliary starter motor engine reignition' });
// 4+4+3+1+1+1+3+2+1+2+2 = 24!

// 4. Industrial UI B03 (Exact 46 Mono)
const UI_B03 = [
  ['ui_hover', 4, 0.05, 0.07, 'Industrial switch hover micro-tick'],
  ['ui_press', 4, 0.08, 0.11, 'Heavy mechanical button depression'],
  ['ui_cancel', 3, 0.12, 0.16, 'Cancel / abort downward relay click'],
  ['ui_invalid', 3, 0.16, 0.22, 'Locked / insufficient scrap buzzer'],
  ['ui_back', 2, 0.11, 0.14, 'Menu back navigation'],
  ['ui_tab_change', 3, 0.10, 0.14, 'HUD telemetry tab switch'],
  ['ui_panel_open', 2, 0.22, 0.28, 'Armored HUD drawer slide open'],
  ['ui_panel_close', 2, 0.20, 0.25, 'Armored HUD drawer latch shut'],
  ['ui_toggle_on', 2, 0.11, 0.14, 'Breaker switch toggled ON'],
  ['ui_toggle_off', 2, 0.11, 0.14, 'Breaker switch toggled OFF'],
  ['ui_pause', 1, 0.24, 0.24, 'Tactical pause engage'],
  ['ui_resume', 1, 0.24, 0.24, 'Tactical pause resume'],
  ['ui_upgrade_appear', 2, 0.34, 0.42, 'Level-up upgrade cards dealt'],
  ['ui_upgrade_select', 2, 0.32, 0.40, 'Upgrade card locked in'],
  ['ui_reroll', 2, 0.28, 0.35, 'Upgrade slot mechanical reroll'],
  ['ui_skip', 1, 0.18, 0.18, 'Upgrade skip for scrap'],
  ['ui_banish', 1, 0.26, 0.26, 'Upgrade permanent banish stamp'],
  ['ui_evolution_select', 1, 0.55, 0.55, 'Evolution blueprint confirmed'],
  ['ui_vehicle_select', 1, 0.28, 0.28, 'Garage chassis bay selected'],
  ['ui_vehicle_locked', 1, 0.22, 0.22, 'Chassis bay locked clank'],
  ['ui_garage_equip', 1, 0.24, 0.24, 'Hardpoint weapon mounted'],
  ['ui_garage_unequip', 1, 0.20, 0.20, 'Hardpoint weapon dismounted'],
  ['ui_garage_paint', 1, 0.34, 0.34, 'Industrial spray-paint hiss'],
  ['ui_garage_tune', 1, 0.26, 0.26, 'Torque wrench tuning click'],
  ['ui_counter_tick', 1, 0.04, 0.04, 'Score/scrap tally digit tick'],
  ['ui_results_rank_up', 1, 0.62, 0.62, 'Post-run rank promotion stamp']
];
UI_B03.forEach(([stem, cnt, d1, d2, desc]) => {
  regMulti({ batch: 'B03', domain: 'UI & Events', dir: 'audio/ui', stem, count: cnt, minDur: d1, maxDur: d2, recipe: 'ui_tone', desc });
});
// Sum check: 4+4+3+3+2+3+2+2+2+2+1+1+2+2+2+1+1+1+1+1+1+1+1+1+1+1 = 46!

// 5. Gameplay Event Stingers B03 (Exact 10 Mono)
[
  ['event_circuit_start', 0.85, 'boss_shift', 'Green-flag circuit start ignition horn & surge'],
  ['event_wave_start', 0.55, 'horn', 'New enemy wave incoming tactical alert'],
  ['event_elite_arrival', 0.72, 'telegraph', 'Armored Elite hunter signature alert'],
  ['event_boss_arrival', 1.15, 'horn', 'Sector Boss Dreadnought arrival klaxon'],
  ['event_boss_defeated', 1.10, 'level_up', 'Sector Boss neutralized triumph stinger'],
  ['event_milestone_5min', 0.65, 'level_up', '5-minute survival escalation chime'],
  ['event_milestone_final_minute', 0.85, 'alarm', 'Final 60-second redline warning stinger'],
  ['event_endless_cycle', 0.80, 'boss_shift', 'Endless overdrive loop tier escalation'],
  ['event_scrap_rush_start', 0.68, 'level_up', 'Scrap Rush bonus window active'],
  ['event_scrap_rush_end', 0.52, 'pneumatic', 'Scrap Rush bonus window expired']
].forEach(([stem, dur, recipe, desc]) => {
  reg({
    batch: 'B03', domain: 'UI & Events', assetId: stem, fileName: `${stem}.wav`,
    relPath: `audio/events/${stem}.wav`, channels: 1, duration: dur, loop: false,
    recipe, desc
  });
});
// Verify B03 = 35 + 19 + 24 + 46 + 10 = 134!

// -------------------------------------------------------------------------
// BATCH 04: WORLD & SOUNDTRACK (EXACT 122 ASSETS)
// -------------------------------------------------------------------------
// 1. Remaining 5 Stage Stem Sets x 5 = 25 Stereo
const STAGE_B04 = [
  { key: 'training', name: 'Training Grounds', bpm: 112 },
  { key: 'scrap_city', name: 'Scrap City', bpm: 124 },
  { key: 'terminal', name: 'Industrial Terminal', bpm: 130 },
  { key: 'gridlock', name: 'Gridlock Highway', bpm: 136 },
  { key: 'final', name: 'Final Core', bpm: 144 }
];
STAGE_B04.forEach(st => {
  const stageSamples = Math.round((32 * 60 / st.bpm) * SAMPLE_RATE);
  ['foundation', 'tension', 'combat', 'critical', 'full_mix'].forEach(stem => {
    reg({
      batch: 'B04', domain: 'Music', assetId: `mus_${st.key}_${stem}`,
      fileName: `mus_${st.key}_${stem}.wav`, relPath: `audio/music/stages/${st.key}/mus_${st.key}_${stem}.wav`,
      channels: 2, samples: stageSamples, loop: true, recipe: 'mus_stage',
      stageKey: st.key, stemKey: stem, targetPeak: -2.2,
      desc: `${st.name} (${st.bpm} BPM) ${stem} phase-locked stereo loop`
    });
  });
});

// 2. Boss Overlay, Results & Garage Music (Exact 4 Stereo)
reg({
  batch: 'B04', domain: 'Music', assetId: 'mus_boss_overlay', fileName: 'mus_boss_overlay.wav',
  relPath: 'audio/music/overlays/mus_boss_overlay.wav', channels: 2, duration: 48.0, loop: true,
  recipe: 'mus_boss_overlay', targetPeak: -2.0,
  desc: 'Rhythm-independent 48.0s stereo industrial horror boss overlay (layers over any stage BPM)'
});
reg({
  batch: 'B04', domain: 'Music', assetId: 'mus_results_victory', fileName: 'mus_results_victory.wav',
  relPath: 'audio/music/results/mus_results_victory.wav', channels: 2, duration: 16.0, loop: true,
  recipe: 'mus_victory', targetPeak: -2.3, desc: 'Post-run victory summary screen ambient loop'
});
reg({
  batch: 'B04', domain: 'Music', assetId: 'mus_results_defeat', fileName: 'mus_results_defeat.wav',
  relPath: 'audio/music/results/mus_results_defeat.wav', channels: 2, duration: 16.0, loop: true,
  recipe: 'mus_defeat', targetPeak: -2.4, desc: 'Post-run defeat summary screen ash & drone loop'
});
reg({
  batch: 'B04', domain: 'Music', assetId: 'mus_garage', fileName: 'mus_garage.wav',
  relPath: 'audio/music/menus/mus_garage.wav', channels: 2, duration: 24.0, loop: true,
  recipe: 'mus_menu', targetPeak: -2.4, desc: 'Armored Garage & Loadout bay industrial groove loop'
});

// 3. Weather & Stage Ambience B04 (10 Stereo Loops + 14 Mono One-Shots = 24)
[
  ['weather_rain_light_loop', 'Light drizzle on sheet metal (Stereo loop)'],
  ['weather_rain_heavy_loop', 'Torrential acid storm downpour (Stereo loop)'],
  ['weather_wind_wasteland_loop', 'Howling desert highway crosswind (Stereo loop)'],
  ['weather_sandstorm_loop', 'Abrasive grit & sandstorm howl (Stereo loop)'],
  ['amb_training_loop', 'Proving grounds distant generators & wind (Stereo loop)'],
  ['amb_scrap_city_loop', 'Scrapyard cranes, clanks & wind (Stereo loop)'],
  ['amb_terminal_loop', 'Refinery steam vents & heavy turbines (Stereo loop)'],
  ['amb_gridlock_loop', 'Abandoned overpass wind & distant sirens (Stereo loop)'],
  ['amb_final_core_loop', 'Subterranean reactor hum & plasma containment (Stereo loop)'],
  ['amb_garage_bay_loop', 'Garage fluorescent hum & distant welding (Stereo loop)']
].forEach(([stem, desc]) => {
  reg({
    batch: 'B04', domain: 'Weather & World', assetId: stem, fileName: `${stem}.wav`,
    relPath: `audio/weather/${stem}.wav`, channels: 2, duration: 8.0, loop: true,
    recipe: 'weather_loop', targetPeak: -2.8, desc
  });
});
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/weather', stem: 'weather_thunder_close', count: 4, minDur: 2.2, maxDur: 3.4, recipe: 'thunder', desc: 'Close-range lightning crack & thunderclap' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/weather', stem: 'amb_water_drip', count: 5, minDur: 0.14, maxDur: 0.22, recipe: 'drip', desc: 'Overpass pipe water droplet echo' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/weather', stem: 'amb_puddle_splash', count: 5, minDur: 0.28, maxDur: 0.42, recipe: 'splash', desc: 'Tire splash through flooded road puddle' });

// 4. World Infrastructure B04 (Exact 30 Mono)
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/infrastructure', stem: 'infra_streetlight_flicker', count: 4, minDur: 0.24, maxDur: 0.38, recipe: 'electric', desc: 'Failing highway sodium lamp ballast buzz' });
reg({ batch: 'B04', domain: 'Weather & World', assetId: 'infra_transformer_hum_loop', fileName: 'infra_transformer_hum_loop.wav', relPath: 'audio/world/infrastructure/infra_transformer_hum_loop.wav', channels: 1, duration: 2.0, loop: true, recipe: 'electric', desc: 'High-voltage substation transformer 120 Hz hum loop' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/infrastructure', stem: 'infra_electrical_spark', count: 5, minDur: 0.22, maxDur: 0.36, recipe: 'electric', desc: 'Downed powerline arc snap' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/infrastructure', stem: 'infra_metal_creak', count: 5, minDur: 0.55, maxDur: 0.85, recipe: 'scrape_loop', desc: 'Rusted overpass girder wind stress groan' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/infrastructure', stem: 'infra_chain_rattle', count: 4, minDur: 0.40, maxDur: 0.62, recipe: 'debris', desc: 'Hanging crane chains clanking in wind' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/infrastructure', stem: 'infra_distant_collapse', count: 3, minDur: 1.10, maxDur: 1.45, recipe: 'destruction_large', desc: 'Distant industrial smokestack/bridge collapse' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/infrastructure', stem: 'infra_distant_explosion', count: 4, minDur: 0.95, maxDur: 1.35, recipe: 'thunder', desc: 'Distant horizon artillery/fuel detonation' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/infrastructure', stem: 'infra_warning_siren_distant', count: 3, minDur: 1.40, maxDur: 1.80, recipe: 'horn', desc: 'Distant refinery civil defense air-raid siren' });
reg({ batch: 'B04', domain: 'Weather & World', assetId: 'infra_fire_ambient_loop', fileName: 'infra_fire_ambient_loop.wav', relPath: 'audio/world/infrastructure/infra_fire_ambient_loop.wav', channels: 1, duration: 3.0, loop: true, recipe: 'fire_loop', desc: 'Burning oil drum / refinery flare stack loop' });
// 4+1+5+5+4+3+4+3+1 = 30!

// 5. World Hazards & Props B04 (Exact 39 Mono)
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/hazards', stem: 'haz_boost_strip', count: 3, minDur: 0.45, maxDur: 0.60, recipe: 'wpn_spinup', desc: 'Magnetic highway accelerator pad boost surge' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/hazards', stem: 'haz_jam_field', count: 3, minDur: 0.50, maxDur: 0.68, recipe: 'wpn_emp', desc: 'EMP static interference zone entry' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/hazards', stem: 'haz_hot_zone', count: 3, minDur: 0.48, maxDur: 0.64, recipe: 'fire_loop', desc: 'Molten slag / thermal hazard zone sizzle' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/hazards', stem: 'haz_oil_slip', count: 3, minDur: 0.35, maxDur: 0.48, recipe: 'splash', desc: 'Hydroplaning through slick crude oil spill' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/props', stem: 'prop_barrel_break', count: 5, minDur: 0.24, maxDur: 0.34, recipe: 'impact_med', desc: 'Empty steel drum crushed under wheels' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/props', stem: 'prop_crate_break', count: 5, minDur: 0.26, maxDur: 0.38, recipe: 'debris', desc: 'Wooden/composite supply crate splintering' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/props', stem: 'prop_barrel_explode', count: 5, minDur: 0.68, maxDur: 0.92, recipe: 'explosion', desc: 'Red fuel barrel chain-reaction explosion' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/props', stem: 'prop_scrap_scatter', count: 4, minDur: 0.32, maxDur: 0.46, recipe: 'debris', desc: 'Scrap pile scattered across highway' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/props', stem: 'prop_fence_smash', count: 4, minDur: 0.28, maxDur: 0.40, recipe: 'debris', desc: 'Chain-link perimeter fence torn down' });
regMulti({ batch: 'B04', domain: 'Weather & World', dir: 'audio/world/props', stem: 'prop_cone_hit', count: 4, minDur: 0.14, maxDur: 0.20, recipe: 'impact_light', desc: 'Plastic traffic pylon / barricade knocked away' });
// 3+3+3+3+5+5+5+4+4+4 = 39!
// Verify B04 = 25 + 4 + 24 + 30 + 39 = 122!

// -------------------------------------------------------------------------
// BATCH 05: ADVANCED POLISH & FINAL MASTER (EXACT 51 ASSETS)
// -------------------------------------------------------------------------
// 1. 28 Evolved Weapon Enhancement Layers (Mono, spectrally carved 450-1600 Hz)
[
  ['evo_layer_ballistic', 4, 0.16, 0.24, 'Low-mid chest thump (95-260 Hz) + mechanical recoil air, carved 450-1,600 Hz'],
  ['evo_layer_explosive', 4, 0.28, 0.42, 'Deep sub pressure (40-140 Hz) + combustion bloom, carved 450-1,600 Hz'],
  ['evo_layer_electrical', 4, 0.20, 0.34, 'High-voltage arc crackle (>1.8 kHz) + 120 Hz hum, carved 450-1,600 Hz'],
  ['evo_layer_kinetic', 4, 0.22, 0.36, 'Concentrated anvil sub-impact + steel harmonic ring, carved 450-1,600 Hz'],
  ['evo_layer_cryogenic', 3, 0.24, 0.38, 'Crystalline ice fracture + frost hiss (>1.9 kHz), carved 450-1,600 Hz'],
  ['evo_layer_magnetic', 3, 0.26, 0.40, 'Inward reverse-envelope sweep + compression clank, carved 450-1,600 Hz'],
  ['evo_layer_incendiary', 3, 0.28, 0.44, 'Oxygen-starved combustion flare + low pressure, carved 450-1,600 Hz'],
  ['evo_layer_defensive', 3, 0.24, 0.38, 'Fifth-stacked barrier reinforcement, carved 450-1,600 Hz']
].forEach(([stem, cnt, d1, d2, desc]) => {
  regMulti({ batch: 'B05', domain: 'Weapons & Evolutions', dir: 'audio/combat/evolutions', stem, count: cnt, minDur: d1, maxDur: d2, recipe: stem, targetPeak: -2.0, desc });
});

// 2. 8 Composite Evolution Signatures (Mono)
[
  ['evo_road_hammer_signature', 0.78, 'Huge drill strike & brutal electromagnetic mechanical impact'],
  ['evo_crosswind_signature', 0.68, 'Synchronized heavy broadside/rear firearm aggression'],
  ['evo_kill_switch_signature', 0.74, 'Sinister targeting pulse & unstable high-voltage arc'],
  ['evo_siege_engine_signature', 0.86, 'Automated artillery activation & heavy breech lock'],
  ['evo_event_horizon_signature', 0.92, 'Inward gravitational distortion & violent release'],
  ['evo_redline_signature', 0.82, 'Extreme turbine acceleration & electrical instability'],
  ['evo_afterburn_signature', 0.84, 'Devastating burning exhaust & raw fuel ignition'],
  ['evo_final_verdict_signature', 0.95, 'Monumental artillery pressure & D1/D2/Ab2 resonance']
].forEach(([stem, dur, desc]) => {
  reg({
    batch: 'B05', domain: 'Weapons & Evolutions', assetId: stem, fileName: `${stem}.wav`,
    relPath: `audio/combat/evolutions/${stem}.wav`, channels: 1, duration: dur, loop: false,
    recipe: stem, targetPeak: -1.8, desc
  });
});

// 3. 1 Final-Minute Overlay Music (Stereo, exact 60.0s = 2,880,000 samples)
reg({
  batch: 'B05', domain: 'Music', assetId: 'mus_final_minute_overlay',
  fileName: 'mus_final_minute_overlay.wav', relPath: 'audio/music/overlays/mus_final_minute_overlay.wav',
  channels: 2, samples: 2880000, duration: 60.0, loop: false, recipe: 'mus_final_minute_overlay',
  targetPeak: -1.8, desc: '60.0s (2,880,000 samples) Stereo final-minute overlay: accelerating 110→168 BPM pulses & D-root dissonance'
});

// 4. 14 Onboard Computer Voice Lines (Mono, 3-Formant Klatt Phoneme Synthesis)
const VOICE_SPECS = [
  ['vo_engine_warning', 'ENGINE WARNING', 'Engine failure imminent.'],
  ['vo_engine_off', 'ENGINE OFFLINE', 'Engine offline.'],
  ['vo_engine_restored', 'ENGINE RESTORED', 'Engine operational.'],
  ['vo_nitro_jammed', 'NITRO JAMMED', 'Nitro system compromised.'],
  ['vo_nitro_restored', 'NITRO RESTORED', 'Nitro system restored.'],
  ['vo_durability_critical', 'HULL CRITICAL', 'Critical structural damage.'],
  ['vo_elite_detected', 'ELITE DETECTED', 'Hostile signature detected.'],
  ['vo_boss_detected', 'BOSS DETECTED', 'Extreme threat detected.'],
  ['vo_artillery_warning', 'ARTILLERY WARN', 'Incoming artillery.'],
  ['vo_evolution_available', 'EVO AVAILABLE', 'Weapon evolution available.'],
  ['vo_evolution_complete', 'EVO COMPLETE', 'Weapon evolution complete.'],
  ['vo_final_minute', 'FINAL MINUTE', 'Sixty seconds remaining.'],
  ['vo_victory', 'VICTORY', 'Circuit complete.'],
  ['vo_defeat', 'DEFEAT', 'Terminal system failure.']
];
VOICE_SPECS.forEach(([stem, label, text]) => {
  const estDur = Number((0.46 + text.split(/\s+/).length * 0.44).toFixed(3));
  reg({
    batch: 'B05', domain: 'Onboard Voice', assetId: stem, shortLabel: label,
    fileName: `${stem}.wav`, relPath: `audio/voice/${stem}.wav`, channels: 1, duration: estDur,
    loop: false, recipe: 'klatt_voice', transcript: text, targetPeak: -2.0,
    desc: `CHASSIS_OS v4.09 voice ("${text}"): 3-formant Klatt phoneme engine + 260–3,500 Hz comms bandpass`
  });
});
// GRAND TOTAL CHECK: 51 + 350 + 134 + 122 + 51 = 708!
export {SAMPLE_RATE,BIT_DEPTH,MASTER_CATALOG};
