# Weapon identity audit
Source baseline: weapon-data, composite-data, weapons, combat-effects, new-combat, weapon-art, combat-vfx, both renderers, event registry and weapon-audio. Lore is proposed, not existing canon. Audio descriptions identify mapped presets, not verified listening results. Current presentation is procedural. This audit includes the fire-trail and cleaver corrections in this commit.

## Base weapons (30)
| Weapon | Mechanical behavior | Proposed world identity | Current model/VFX | Current audio | Alignment issue |
|---|---|---|---|---|---|
| Machine Gun | Automatic nearest-target bullets | Salvaged turret-fed machine gun | Single barrel; muzzle flashes, yellow shots | Machine gun | Twin/multiple shots should match barrels. |
| Rocket Pod | Targeted explosive projectiles | Twin-tube rocket launcher | Twin barrels; rockets, blast rings and debris | Rocket launch + explosion | Physical rack should communicate multiple rockets. |
| Shock Coil | Nearby radial electrical damage | Capacitor-driven discharge coil | Ring module, cyan pulse | EMP pulse | Distinguish from repulsor and capacitor. |
| Scattergun | Short-range spread pellets | Twin-barrel scatter weapon | Twin barrels, spread and muzzle flash | Scattergun | Show individual pellet spread. |
| Road Mines | Armed proximity traps | Road-deployed charges | Rack, mine model, explosion | Mine drop + explosion | Show arming clearly. |
| Defense Drones | Orbiting damage pulses | Autonomous escort drones | Rack and periodic orbit-point bursts | Laser pulse | Persistent actual drone silhouettes missing. |
| Returning Saw | Piercing launched blade returns | Magnetic retrieval disc launcher | Blade kit; spinning projectile | Saw launch | Returning sound and physical circular blade need review. |
| Ricochet Cannon | Piercing rounds bounce at road edges | Hardened ricochet ammunition | Single barrel, green projectile | Autocannon | Make ricochet impact distinct. |
| Tesla Strike | Random nearby electrical strikes with area damage | High-voltage arc projector | Fork, lightning beam and burst | Tesla arc | Random targeting can be hard to anticipate. |
| Side Cleavers | Bilateral wedge sweeps with knockback | Powered side-mounted cutting arms | Blade kit on roof, paired arc outlines | Heavy metal impact, low pitch (changed) | Physical blades should extend from sides, animate through full damage region. |
| Mortar | Delayed area impacts | High-angle mortar tube | Single barrel, shell arc in 3D, ground circle | Mortar fire + explosion | Elevated tube and landing tell need emphasis. |
| Burning Fuel Trails | Distance-emitted rear tire fire, growing radius, contact DPS and lingering burn | Tire-fed incendiary oil injectors | Tank mount, paired growing flame sprites, burning enemy | Flamethrower ignition throttled | Rear wheel nozzle attachment and sustained crackle remain. |
| Cryo Projector | Rotating stasis beam, no damage | Cryogenic directional projector | Rail module, icy beam and frozen tint | Cryo burst | Beam width is thinner than actual cone; communicate stasis. |
| Reactive Shield | Regenerating hit-block charges | Electromagnetic reactive armor | Dish module, shield sphere | Defensive layer mapped but activation skipped | Missing recharge/absorb-specific feedback. |
| Rail Lance | Piercing forward beam | Electromagnetic rail accelerator | Twin rails, white line | Railgun | Beam width should match damage corridor. |
| Tailgun | Rearward projectile spread | Rear turret | Twin barrels, rear muzzle and shots | Machine gun pitched down | Verify mount consistently points rearward. |
| Shock Ram | Nitro-only forward cone damage and impulse | Charged bumper electrodes | Fork module, forward electrical beam | Tesla arc | Mount should be bumper; cone tell vs line mismatch. |
| Harpoon Winch | Targets farthest enemies within range and pulls | Motorized cable harpoon | Winch and straight beam | Harpoon fire | Cable/hook should persist through pull. |
| Oil Slick | Persistent oil zones damage and briefly freeze | Viscous traction-denial lubricant | Tank, violet circles | Synth fallback | Slow description conflicts with repeated stasis; not incendiary. |
| Crossfire | Alternating lateral volleys | Side-mounted gun batteries | Side kit, lateral muzzle and bullets | Autocannon | Verify only firing side flashes. |
| Seeker Missiles | Homing explosive missiles | Guided missile rack | Rack, homing projectiles and blast | Seeker swarm + explosion | Distinct guided trails. |
| Repulsor | Radial knockback damage | Impulse-field generator | Dish, expanding ring | EMP pulse | Should read as displacement rather than lightning. |
| Road Drill | Distance-charged forward area strike | Drivetrain-powered cutting head | Roof drill kit, burst ahead | Synth fallback | Frontal drill should be bumper mounted, attack range needs physical explanation. |
| Capacitor | Speed-charged radial damage | Regenerative kinetic energy storage | Battery, blue burst | EMP pulse | Charge buildup invisible. |
| Sentry Turret | Deploys stationary automatic guns | Fold-out autonomous gun emplacement | Rack, deployed loot model and firing line | Mine drop then machine gun | Turret silhouette and deployment animation needed. |
| Retaliator | Damage received charges radial attack | Impact-energy recovery capacitor | Battery, red pulse | EMP pulse | Charge feedback absent. |
| Arc Chain | Lightning hops between enemies | Adaptive arc-routing generator | Fork, linked jagged beams | Tesla arc | Distinguish from random Tesla strikes. |
| Wreck Bomb | Marks enemies to explode on death | Remote demolition tags | Dish, target rings and death explosion | Orbital beacon + explosion | Beacon sound and mount should communicate tagging, not orbital strike. |
| Magnetic Cutter | Pulls enemies toward point ahead and damages | Magnetic compression cutter | Ring, spiral effect | Gravity well | Cutting action not distinct. |
| Flare Barrage | Radial piercing projectile waves | Multi-directional flare launcher | Ring, radial projectiles | Shrapnel cannon | Incendiary name but no burn; distinguish flare from bullets. |

## Single evolutions (31)
All use the parent behavior, procedural silhouette and VFX, with an advanced purple plate on the mount, modified sound pitch/gain and a behavior-specific evolution layer. Individual changes below are relative to the parent; the parent row describes the inherited actual model/VFX/audio. These are not unique art assets. Advanced descriptions currently mostly say Advanced weapon.
| Weapon | Parent (inherited model/VFX/audio) | Mechanical difference | Proposed lore | Alignment |
|---|---|---|---|---|
| Buckshot Storm | Scattergun | More pellets, damage, pierce and faster volleys | Multi-chamber scatter battery | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Minefield | Road Mines | Stronger, larger, longer-lived mines at faster cadence | High-capacity dispenser | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Absolute Zero | Cryo Projector | Longer stasis, wider range, faster rotation | Industrial refrigeration accelerator | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Aegis Array | Reactive Shield | More charges and faster restoration | Layered reactive armor | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Bulletstorm | Machine Gun | Rapid multi-shot piercing fire | High-speed linked feed | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Inferno Rockets | Rocket Pod | More rockets and larger explosions | Heavy explosive rocket rack | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Life Circuit | Shock Coil | Larger faster damaging pulse; repairs vehicle | Energy recovery circuit | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Drone Fortress | Defense Drones | More orbiting emitters with bigger damage radius | Multi-drone command rack | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Fortune Cutter | Returning Saw | More blades and penetration | Multi-disc retrieval system | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Reactor Ricochet | Ricochet Cannon | Faster volleys, longer-lived piercing ricochet rounds | Reactor-hardened ammunition | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Constellation | Tesla Strike | More simultaneous area strikes | Distributed arc array | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Bloodsteel Blades | Side Cleavers | Wider stronger sweeps; repair on hits | Self-repairing hydraulic blades | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Demolition Rain | Mortar | Multiple larger and stronger shell impacts | Artillery battery | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Furnace Trails | Burning Fuel Trails | Wider hotter trails, longer burn and persistence | High-temperature tire injectors | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Black Thunder | Tesla Strike | More powerful, denser lightning strikes | Overloaded arc reactor | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Dead Rail | Rail Lance | Longer stronger faster beam | Heavy rail accelerator | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Rear Reaper | Tailgun | Dense rapid penetrating rear volleys | Rear-facing multibarrel turret | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Nitro Wrath | Shock Ram | Larger stronger Nitro cone | High-output bumper discharge | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Chain Gang | Harpoon Winch | Multiple longer-range pulls | Multi-winch capture assembly | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Black Ice | Oil Slick | More larger longer-lived damaging stasis zones | Experimental traction-denial compound | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Iron Curtain | Crossfire | Dense penetrating side volleys | Armored broadside battery | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Hellhound Swarm | Seeker Missiles | More longer-lived larger explosive missiles | Guided missile swarm rack | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Shock Front | Repulsor | Larger stronger frequent pulses | High-pressure field generator | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Asphalt Reaper | Road Drill | Shorter travel threshold, bigger frontal strike | Heavy drivetrain cutter | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Overcharge | Capacitor | Faster speed-powered wider stronger bursts | High-capacity capacitor bank | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Gun Nest | Sentry Turret | More longer-lived stronger sentries | Multi-emplacement dispenser | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Payback | Retaliator | Faster stronger larger retaliation | Impact energy amplifier | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Chain Storm | Arc Chain | More jumps, range and damage | Multi-node arc router | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Mass Extinction | Wreck Bomb | More longer-lasting high-damage marks | Demolition network controller | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Singularity | Magnetic Cutter | Bigger stronger frequent pull strikes | High-output magnetic compressor | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |
| Sunburst | Flare Barrage | Denser faster penetrating radial waves | Ring-mounted flare battery | Same family representation; needs recognizable evolution-specific silhouette and effect intensity. |

## Composites (8)
Each retains independent timers and underlying component attacks in a single inventory slot. Current mounts combine scaled component kits; VFX inherit constituent effects; audio uses constituent behavior mappings, evolution layers and a low-gain composite signature. No new unique attack mechanics beyond the components and shared damage/frequency modifiers.
| Weapon | Components (inherited model/VFX/audio) | Mechanical behavior | Proposed lore | Alignment |
|---|---|---|---|---|
| Road Hammer | Road Drill + Shock Ram | Distance strikes and Nitro arcs | Integrated cutting ram | Shared mounting plate and inherited effects do not yet convey unified machinery. |
| Crosswind | Tailgun + Crossfire | Rear and alternating side volleys | Multi-directional gun carriage | Shared mounting plate and inherited effects do not yet convey unified machinery. |
| Kill Switch | Wreck Bomb + Arc Chain | Explosive tags and linked arcs | Remote demolition and arc controller | Shared mounting plate and inherited effects do not yet convey unified machinery. |
| Siege Engine | Gun Nest + Demolition Rain | Deployed guns and artillery | Mobile siege command system | Shared mounting plate and inherited effects do not yet convey unified machinery. |
| Event Horizon | Singularity + Mass Extinction | Pull and mark/death explosions | Magnetic demolition system | Shared mounting plate and inherited effects do not yet convey unified machinery. |
| Redline | Asphalt Reaper + Nitro Wrath + Overcharge | Distance, Nitro and speed attacks | Integrated powertrain weapon system | Shared mounting plate and inherited effects do not yet convey unified machinery. |
| Afterburn | Rear Reaper + Furnace Trails + Black Ice | Rear volleys, fire tracks, oil stasis | Pursuit denial assembly | Shared mounting plate and inherited effects do not yet convey unified machinery. |
| Final Verdict | Gun Nest + Demolition Rain + Singularity + Mass Extinction | Four independently timed attacks | Mobile siege and demolition network | Shared mounting plate and inherited effects do not yet convey unified machinery. |

## Priorities
1. Cleaver: remove shared saw pitch (initial fix shipped here); replace heavy impact proxy with dedicated short servo/swish/clank once listening-tested. Returning Saw may also be abrasive; audit independently.
2. Fuel: paired distance-emitted trail, increasing width, independent burning status; implemented here, provisional balance and sprite art. Add physically placed nozzles, road glow and crackle. Oil Slick remains a separate traction weapon.
3. Defense Drones / Drone Fortress: persistent physical orbiters should be visible between attack pulses.
4. Shield / Aegis: recharge, last charge and absorption feedback; distinguish charge count and current shield.
5. Cleaver / Road Drill / Shock Ram: physically plausible side/bumper mounts instead of roof modules; actual hit footprints should match VFX.
6. Cryo/rail/shock-ram hit widths: shape communication must match actual collision.
7. Oil/Black Ice: resolve actual stasis vs stated slow; preserve separate fire identity.
8. Capacitor/Retaliator/Road Drill: show charging and readiness.
9. Harpoon, Wreck Bomb, Sentry: visible physical cause and outcome, dedicated cues.
10. Every evolved weapon and composite: readable distinct silhouette, relevant description, differentiated audio; avoid making all evolutions louder or higher pitched.
11. Frequent audio: listening audit in full mix, especially high-Q resonances, saw, cryo, drone, chain, ricochet and repeated evolution signatures. Preserve meaningful threats and avoid monotonous pitched feedback.

## Fire parameters (provisional)
Base R1: 2 contact DPS, 1 burn DPS, 2s burn duration, 5s trail lifetime, .28 initial radius, 1.5 final radius. Furnace R1: 6 contact DPS, 4 burn DPS, 4s burn duration, 7s trail lifetime, 2.8 final radius. Distance spacing approximately .6 world units (cooldown reduces spacing); paired samples, more per second at speed including Nitro. 480 sample budget, oldest retired at cap. Same-source overlapping samples do not stack contact DPS; strongest burn refreshes. Firepower scales both DPS values, duration scales trail and burn lifetime, area scales final spread; amount no longer applies. Rank progression increases the requested values. No balance approval claimed.

## W1: Physical installation (implemented)
Shared chassis-relative weapon mounts replace universal roof slots in both renderers. Road Drill and Shock Ram use the front; Side Cleavers and Crossfire split into flank installations; Tailgun and dispensers use rear body positions; other equipment remains on compact roof slots. Composite components are installed by their mechanical role. Fuel emission follows chassis rear axle positions. These are visual placement changes, not attack-origin or collision changes. Dedicated articulated arms, animated muzzle alignment and evolved geometry remain later passes. Regression test import for trackCoords corrected.

## W2: Mechanical operation (implemented)
Shared visual poses animate side cleaver extension and blade sweep, drill extension and vibration, saw launcher recoil and deployed blade state, and harpoon winch recoil. Returning saw projectiles have rotating teeth in both renderers; harpoon beams become retracting cable/hook segments. Attack origins, targeting, collision, damage and cooldowns remain unchanged. These are reactive cosmetic animations, not wind-up telegraphs or persistent target-attached cables. Full physical range alignment remains W11. Verify in-game before declaring presentation polished.

## W3: Persistent deployables (implemented)
Drone models persist at shared combat orbit coordinates, with floating chassis, bilateral rotor housings, underlights and pulse feedback. Sentries unfold stabilizer feet and raise their turret, track existing aim, and recoil after firing. Mines show amber during the existing arming delay and pulse red when armed. Both renderers use shared visual parts (2D mine retains its existing circle). No activation timing, damage or targeting changes. Drone visual cap 64; existing loot instance caps retained. Visual quality and extreme loadouts require manual review.

## W4: Electrical identity (implemented)
Capacitor, Retaliator, Road Drill and Shock Ram use segmented mounted core readouts derived from actual charge, damage accumulation, distance and Nitro state, including independent composite components. Disabled Retaliator charge is amber; active discharges illuminate the core. Repulsor uses a broad pressure ring; Capacitor uses radial zigzag discharge; Retaliator uses warm angular impact rays; Shock Ram uses a forward fan with the actual cone half-angle. Tesla and Chain retain linked arcs. Both renderers share geometry and color states. No changes to activation rules, damage, cooldowns or audio. Readability and actual attack footprint alignment still require playtesting; W10 audio and W11 footprint audit remain outstanding.

## W5: Incendiary, cryogenic and lubricant identity
Fire lights now follow nearby growing wheel trails; burning enemy flames are prioritized in the existing instance budget. Cryo fan uses the actual .94 dot-product cone boundary. Frost and oil status rings communicate current status in both renderers. Oil Slick now reduces speed by 35% and steering authority by 22.75% for .7 seconds after exposure; Black Ice/Afterburn reduce speed by 60% and steering by 39% for 1.2 seconds. Crate enemies resist half of that reduction. Existing zone damage and spawn cadence unchanged. Oil no longer applies stasis or contributes freeze telemetry. Values provisional; no audio redesign in this pass. Existing 3D status ring budget shared with demolition marks; visual review required.

## W6: Ballistic and explosive presentation
Muzzle effects use chassis-relative weapon mounts and recorded firing direction, with matching elevation in 3D. Barrel/muzzle recoil follows activation, shotgun uses a wider five-ray flash, missiles have differentiated exhaust lengths/colors, ricochet boundary reflections emit a spark and impact cue. Mortar launch flash and shared ballistic shell pose add an arrival-direction guide in 2D. Projectile simulation origins, trajectories, damage and cooldowns unchanged; the muzzle-to-projectile initial offset remains a visual approximation. Existing particle/instance budgets retained. Actual visual QA required.

## W7: Defensive state feedback
Reactive Shield and Aegis Array now expose actual charges and recharge progress through segmented ground bands in both renderers, plus a HUD count and remaining recharge seconds. The 3D protective sphere responds to absorption and depletion. Shield hit, last-charge loss and restoration emit distinct low-key fallback audio cues. Engine offline state is explicitly labeled. No changes to charge counts, recharge timing, damage absorption, invulnerability or evolution rules. Existing shield initialization after engine restart is preserved. Visual/audio tuning remains subject to manual playtest.

## W8: Individual evolution identity
Each of the 31 single evolutions has an authored functional geometry configuration and a specific mechanical description. Both renderers consume the same parts through weaponAssembly, including constituent parts of composite weapons. Bloodsteel has larger animated cutting heads. Geometry is cosmetic and does not imply an exact projectile count. Existing gameplay stats, recipes, audio and effects unchanged. Existing part budgets retained; visual differentiation at gameplay zoom remains to be reviewed.

| Evolution | Installation concept |
|---|---|
| buckshot-storm | Multi-chamber scatter battery |
| minefield | Armored mine magazine |
| absolute-zero | Insulated refrigeration rails |
| aegis | Layered field emitters |
| bulletstorm | Linked-feed triple cannon |
| inferno | Heavy rocket rack |
| life-circuit | Recovery circuit and return conduits |
| fortress | Multi-drone docking rack |
| fortune | Stacked disc retrieval system |
| reactor | Reinforced ricochet accelerator |
| thunder | Distributed arc electrodes |
| bloodsteel | Reinforced dual cutting heads |
| demolition | Multiple artillery tubes |
| furnace | Insulated high-temperature fuel chambers |
| black-thunder | Overloaded arc reactor |
| dead-rail | Extended acceleration rails |
| rear-reaper | Heavy rear gun battery |
| nitro-wrath | Reinforced bumper electrodes |
| chain-gang | Multiple cable drums |
| black-ice | Reinforced lubricant reservoirs |
| iron-curtain | Armored broadside batteries |
| hellhound | Guided missile rack |
| shock-front | Wide field pressure emitters |
| asphalt-reaper | Heavy cutting head and drive housing |
| overcharge | High-capacity capacitor bank |
| gun-nest | Multi-emplacement deployment rack |
| payback | Impact recovery accumulator |
| chain-storm | Multi-node arc router |
| mass-extinction | Demolition tag magazine |
| singularity | Nested magnetic compression rails |
| sunburst | Radial flare battery |

## W9: Composite installation integration
All eight composites retain independent attack modules with chassis-fixed shared mounting plates and colored power/feed buses across each occupied mounting region. This connects modules visually without rotating the support when weapons aim. The integration geometry is deliberately compact and procedural; it does not add attacks, equipment slots or alter recipes. Afterburn description corrected to reflect traction reduction rather than immobilization. Existing per-mesh limits remain, with crowded composite loadouts subject to visual budget review. W8 passed gameplay, browser and pacing tests; its Pages run was cancelled.

## W10: Weapon audio fatigue and identity
Twelve existing weapon presets now have short noise-led individual synthesis recipes with a 2.2 kHz low-pass ceiling. Saw and harpoon no longer share the sustained 880 Hz sawtooth. Lowered frequent electrical and cryogenic cues, reduced simultaneous count gain, extended repeated-event intervals, throttled both sampled and fallback effects, and reduced evolution overlays and composite signatures. Oil and drill use adapted existing samples instead of repeated oscillator fallback. Shield state sounds map to existing sampled cues. No music, gameplay cadence, warning priority or global voice budgets changed. Sound quality has not been listening-tested; values are provisional.

## W11: Damage footprint communication
Shared rail width, cone dot thresholds and mine trigger radius connect mechanical tests and presentation. Rail corridor follows its circular range cap; cleaver sectors show radial edges as well as outer sweep; cryo and Nitro fan edges match activation thresholds. Instantaneous radial attacks receive subtle full-radius outlines alongside their existing animated effects. Armed mines show their actual trigger radius separately from explosion effects. Persistent fuel patches have ground footprints matching their growing base contact radius (enemy body tolerance remains additional). Existing visual effect budgets retained, plus bounded ground disc batch. No damage or cooldown changes. W10 shared audio failure was a stale fallback request-count assertion following the new Oil Slick preset; updated test now checks both requested assets. Manual visual review remains required.

## W12: Weapon performance and bounded lifetime
Increased per-source trail capacity to 2,400 and global capacity to 7,200, supporting three distinct fuel sources (base, evolved, composite) without competing for their normal allocation. Retained distance-based emission, growth, DPS and duration. Rendering uses a separate 640-patch nearby/newest selection; simulations retain full patches independent of presentation. Squared-distance contact checks, bounded 96-entry mount layout cache, and early exit for non-charge weapons reduce repeated calculations. Added high-speed long-duration Furnace stress and six-weapon composite mounting tests. Extreme unsupported speeds may still hit safety caps; old nearby patches can be omitted visually when the rendering cap is reached. Balance remains provisional; no measured frame-rate or build win-rate claims. W11 all five workflows passed, including shared audio.
