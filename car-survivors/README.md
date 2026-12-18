# Wreckoning

Prototype 01: spatial and combat foundation. Run via GitHub Pages or a static HTTP server. No build step. Uses the existing shared Three.js vendor file, read-only.

## Design contract
- Vehicular survival roguelite: comprehensive survivor-genre mechanical coverage, original miniature die-cast combat theme.
- Annular boulevard; buildings outside, low greenery inside. Character independent of physical player. Direct movement, automatic weapons.
- Browser 3D perspective near 45 degrees, camera faces outward and follows circumferential position; radial movement stays in frame. Top-down 2D alternative. AR anchored surrounding ring planned; never tie physical position to vehicle.
- WASD/arrows, click destination, hold to steer, touch equivalent.
- 20 starting vehicles, 50 total; finite refundable Garage upgrades; no unlimited permanent stat growth.
- Tilt-shift planned, preserve combat readability, optional quality settings.
- Shared fixed-step simulation, modular data-driven abilities planned.

## Status
Implemented: ring movement, basic pursuit, automatic projectile, HP, wrecks, experience pickups, 2D/3D switch, pause/restart. Placeholder geometry and tuning; no progression choices, AR, store or full reference inventory yet.

## Next
Validate camera orientation and framing, pointer/keyboard parity, then add upgrade choices, enemy waves, weapon definition system and exhaustive reference coverage matrix (base game and expansions separately; every item and upgrade tracked). Build AR on existing tracking architecture after browser spatial test.

## Manual verification
Open the game. Move across both boundaries and around the seam, click and hold, switch 2D/3D mid-run, verify health and kills persist, pause/restart, test mobile. Check that other launcher entries remain unchanged.

## Prototype 02
Corrected screen-right to positive tangent in both renderers, keyboard and pointer projection. Added XP thresholds, paused upgrade selection, six data-defined upgrades and multi-projectile bursts. Added road markings and camera matrix refresh. Browser verification pending. Tilt-shift, reference inventory and AR remain outstanding.

## Prototype 03
Six independently timed weapons, rank progression and acquisition, six weapon slots, passive slot groundwork, seeded upgrade choices, four enemy types, spatial grid projectile collision, capped shots/mines/effects/pickups with XP preservation. Both renderers display mines and damage effects. Tests added; browser and Node verification pending. Next: weapon-specific rank curves, evolutions, full reference catalog, miniature art/tilt-shift, AR.

## Development registers
See [the category checklists](./docs/README.md). Native terminology only; initial scope is incomplete and all entries remain unchecked until verified.

## Prototype 05
Central stat derivation and 19 ordinary equipment definitions, additive/multiplicative stacking, weighted selection, armor, contact immunity, regeneration, revival, variable HP, XP multipliers and weapon area/velocity/duration hooks. Existing weapon rank curves remain provisional. Luck, scrap, density and fever consumers pending. Tests authored but not run; no browser verification. Next: weapon-specific rank tables and advanced recipes.

## Prototype 06
Nine base weapon rank tables, seven advanced forms, stat allowlists, rank descriptions, returning blades, boundary ricochet, randomized area strikes and per-projectile piercing. Recipes temporarily offered at level-up; crate eligibility, fusions and gifts remain pending. Added dedicated test workflow; results not yet verified. All numbers provisional. Next: reward crates, enemy/wave director, additional weapon families.

## Prototype 07
Prototype 06 GitHub Actions passed (48891784039). Added 30 authored wave rows, 13 timed elite/boss events, threat/density-aware population caps, XP denominations, crate rewards and 30-minute survival victory. Advanced weapons now crate-only; crates dropped at or after five minutes may advance eligible weapons. Earlier crates upgrade owned equipment or grant scrap. Scrap is run-local until Garage persistence. Both renderers display crate and elite placeholders. New tests pending execution; browser and balance verification outstanding.

## Prototype 08
Prototype 07 tests passed (48907007753). Added five base weapons, three advanced forms, persistent zones, delayed ballistic impacts, directional sweeps, rotating stasis, regenerating shields and knockback/resistance. 14 base weapons / 10 advanced forms. Both renderers show basic indicators. New regression tests pending; browser art and balance pending. Next: fusion, additional pickup types, Garage and further weapon behaviors.

## Prototype 09
Prototype 08 tests passed (48910407967). Added title screen, 20 selectable starting vehicles, 20 finite Garage upgrades, refunds/toggles, local profile, run settlement, reroll/skip/banish. Provisional weapon substitutions and vehicle visuals; no active-run persistence, additional unlockable roster, blacklist or disarm. New tests pending. Next: unlocks, pickup variety, stage selection, presentation.

## Prototype 10
Prototype 09 regression passed (48928917769). Full 50-record vehicle roster, 30 individual unlock conditions, persistent discovery counters, lifetime statistics and last 30 runs in Journal. Provisional unlock thresholds, weapon substitutions and placeholder geometry. New regression tests pending. Next: destructible props, pickups, stage modes and UI polish.

## Prototype 11
Prototype 10 regression passed (48929818231). Added 80 destructible props, seven pickup types, timed respawn, global XP collection, freeze, shockwave and Scrap Rush. Spatially queried prop damage for projectiles, blasts, sweeps and persistent zones. Both renderers show placeholder objects. Tests authored; browser and balance verification pending. Next: stage rules and modes, then UI and art.

## Prototype 12
Prototype 11 regression passed (48930557157). Six stage definitions and six exclusive run rules, stage and mode selection, survival-based access, persistent per-stage records, palette variations, weighted wave composition and pressure modifiers. Stages derive from the original 30-row wave table rather than independently authored tables. Accelerated mode changes stage clock and spawn timer, not fixed-step physics; Endless repeats stage schedules and continues elapsed-time HP scaling; single weapon mode caps weapon slots. All tuning provisional; new regression and browser verification pending. Next: HUD, inventory, miniature art and additional stage content.

## Prototype 13
Prototype 12 regression passed (48930800425). Replaced long gameplay text with instrument HUD: centered clock, stage/wave, progress, durability and XP meters, counters, weapon and passive slots with rank/advanced markers and hover/focus names, pickup/status feedback. Upgrade cards use original inline SVG icons and distinct category labels; reward panel styling, responsive layout and input gating improved. No tuning changes. Tests authored for HUD data helpers; actual browser layout and accessibility still require verification. Next: vehicle selection UX, miniature geometry and lighting.

## Prototype 14
Prototype 13 workflow failed due to duplicate clock identifier in test.mjs; alias corrected. Added twelve procedural chassis families mapped to all 50 vehicles, shared dimensions for 2D/3D and generated SVG gallery portraits, selected vehicle summary, readable stat labels and lock progress. Enemy silhouettes also vary by class. Geometry is still block-based and not final art; no collision or tuning changes. Browser verification and new workflow result pending. Next: beveled meshes, detailed fittings, lighting, environmental variation and tilt-shift.

## Prototype 15
Prototype 14 regression passed (48933553959). Added beveled body/cabin meshes, cylindrical tires and hubs, paired lights and bumpers, translucent contact planes, paint/glass material differentiation, fill lighting and up to six weapon-dependent roof fittings. Instanced batches retained; no simulation changes. Models remain procedural; shadows are flat translucent planes, not physically rendered shadows. Browser and GPU performance verification pending. Next: environment art, soft shadows and tilt-shift.

## Prototype 16
Prototype 15 regression passed (48934818955). Stage-specific deterministic scenery: 96 buildings with varied heights, colors, windows, doors and rooftop details; sidewalks, curbs, trees, lamps and benches. Nine static instanced component batches rebuilt only on stage change; 2D shares building and tree placements. Procedural soft radial contact shadow texture replaces flat rectangular shadows. No gameplay or simulation RNG changes. Browser appearance and GPU benchmarks pending. Next: tilt-shift and combat feedback.

## Progression pass A
400 XP pickup cap, farthest pickup accumulation preserving raw value, three visual tiers, piecewise XP requirements, archetype-specific level scaling at spawn, Threat population scaling and distant ordinary enemy recycling preserving health and kill count. Camera-independent provisional recycle envelope. Track deformation, individually authored wave events, milestone XP adjustments, viewport-aware spawning and performance balancing remain pending.

## Prototype 18
Prototype 17 regression passed (48936041428). Five-lobed radial circuit (23-unit amplitude), shared boundary and spawn geometry, curb-blocking player movement, track-following enemy pursuit, curved ricochet normals, scenery and camera alignment. Five starters: Outlaw, Roadkill, Last Call, Backfire, Hell Rider. Remaining 45 gated; prior earned unlocks and selected/history vehicles preserved. Browser and new regression verification pending. Radial width 36, perpendicular width varies. Future: viewport-aware spawning, wave identities and pacing benchmarks.

## Prototype 19
Prototype 18 regression passed (48936258937). Viewport-aware spawn and recycling tests use analytical projection matching the current 2D and 3D camera, with conservative vehicle height and pixel margins. Spawn positions search outward along valid lanes, never knowingly fall back to visible locations. Ordinary distant enemies retain HP/status and cannot recycle more than once per two stage seconds. Active encounter target and 65% minimum soft floor drive limited catch-up batches, bounded by 350 ordinary / 362 total enemies. Special spawns retry if no valid point. Browser verification and actual pacing benchmarks pending. Next: wave identities and milestone XP.

## Prototype 20
Prototype 19 regression passed (48936555235). Authored 30 named waves with five relief windows, variable population floors, mixed/swarm/heavy/pursuit/pincer identities and spawn-side distribution. Relief waves retire excess distant ordinary enemies without rewards and suppress recycling while above target; visible enemies remain. XP milestone surcharges at levels 19 and 39 (+150/+300), +0.5 additive Growth at levels 20 and 40 for new collection only, including global sweep. Luck grants fourth choice at 0.5 × excess Luck, capped at 100%. All values provisional; no distinct convoy AI or stage-specific wave tables yet. New tests pending.

## Prototype 21
Five-lobed track retained, centerline radius enlarged to 190 and amplitude 24, perpendicular width 36. Bounded player heading rate, acceleration/deceleration, curb braking, Nitro (Shift or hold button), camera angle easing, 72% vehicle scale and 88% projectile radius, dashboard-style segmented meters and odometer counters, unlocked-first roster. Previous prototype 20 tests passed. Formation/separation work deferred to avoid mixing unrelated AI changes with geometry correction. New tests and browser inspection pending; parameters provisional.

## Prototype 22
Prototype 21 regression passed (48939335102). Four physical handling multipliers for all 50 vehicles: acceleration, top speed, braking, turning. Family defaults with 11 individual overrides. Player speed bonuses stack with chassis top-speed multiplier; garage selection preview includes speed upgrade. Enemy heading-limited waypoint steering, bounded acceleration and separation through spatial grid; six-second lane/lead assignments for heavy and pincer batches. Recycling clears velocity/formation. No full rigid-body physics or coordinated roadblocks; tuning and browser playtest pending. New regression pending.

## Prototype 23
Prototype 22 regression passed (48941375271). Ten driving equipment types and ten finite Garage upgrades. Nitro capacity, efficiency, recharge, boost power, grip, acceleration, braking, turning, ram power and impact resistance. Capacity-aware HUD, Nitro refill drops, equipment icons. Front-facing contact at speed >=6 enables ram damage, 0.65s per-target cooldown, speed loss and knockback; surviving enemies retain normal contact damage, kills use existing reward path. Values provisional; browser and new regression verification pending. Next: individual vehicle Nitro/mass traits, coordinated encounters, pacing benchmarks.

## Prototype 24
Prototype 23 regression passed (48941749664). Vehicle-specific mass and base Nitro traits from chassis families plus six overrides; mass replaces size in ram damage, modifies knockback and speed loss, and weights traffic separation. Nitro traits combine with equipment and Garage bonuses; starting tank full. Heavy and pincer waves periodically deploy shared-anchor convoy or moving roadblock formations within existing budgets; off-screen validation for each slot; time-limited formation goals, no teleporting members. Gallery mass/Nitro summary. New tests and browser playtests pending; formations are waypoint-based, not rigid synchronized physics.

## Prototype 25
Fixed Prototype 24 formation test failure (48943116822): search whole formation footprint, reject partial groups, retry farther along circuit. Seven specialist archetypes (five ordinary, two bosses) with armor, ram resistance, telegraphed charge/blast, limited ally healing and temporary Nitro disruption. Colors and chassis shared in both renderers; specialists enter authored waves at explicit milestones, relief waves unchanged. Boss schedule uses Warden and Overlord. New regression and browser playtest pending; tell is white vehicle color, not final VFX; Nitro disruption currently lacks dedicated HUD message. No new budgets.

## Prototype 26
Prototype 25 regression passed (48943775058). Headless deterministic run benchmark with actual simulation at 60 Hz, three driving policies (idle, circuit, collection), five starters, configurable seeds and duration. Records checkpoint and final level, XP conservation, enemy pressure, wrecks, damage taken/ram damage, HP/Nitro, weapon/equipment ranks. No balance changes; benchmark output is policy-dependent, not human playtest data. Run `node car-survivors/benchmark.mjs` (default five minutes), set BENCH_SECONDS=1800 for full runs. CI benchmark report generated separately. Browser validation still pending.

## Prototype 27
Prototype 26 tests and benchmark passed (48944375133, 48944375156). Baseline 15/15 deaths before five minutes, seed 123. First tuning pass: pickup attraction radius 5 (was 3), persistent attraction, local merge after 120 drops, cap 400 retained. Early XP increment 7 (was 10); milestone surcharges 100/250. Guarantee eligible owned weapon choice; owned upgrade weight doubled, repair weight tripled below half HP. Early spawn interval up to 50% longer tapering over 180 seconds; contact damage at spawn scales 65–100% over first 300 stage seconds. No late wave population reductions. Same benchmark rerun requested by workflow. New regression and results pending.

## Prototype 28
Prototype 27 benchmark completed (48944696553): two Outlaw runs reached 300s, other starters died early. Regression failed on stale rank-one expectation after guaranteed owned upgrade; corrected assertion to compare prior rank + 1. Effective damage attribution by weapon ID across projectiles, explosions, traps, zones and direct attacks; excludes overkill and records killing blows, active seconds, DPS and shield intercepted damage. End-of-run report and focused/balanced benchmark policies. No further numerical balance changes. New regression and benchmark pending.

## Prototype 29
Prototype 28 regression and 30 benchmarks passed (48944964870, 48944964923). Starter tuning: gun interval .32 vs .27; rocket damage 3/interval 1.25/speed 28; scatter damage 2/interval .8/life .75 and nearest-target spread within 22 units; cleaver bilateral side sweep, radius 7/interval .95; fuel drops behind vehicle, interval 1.4/life 5/radius 3.5. Corrected stale/dead nearest targeting before weapon loop. Utility telemetry credits actual HP restored and incremental stasis duration applied (not elapsed freeze time). New boss crate freeze resistance. Same benchmark policies rerun via workflow. No claim of final balance; browser playtest pending.

## Prototype 30
Prototype 29 benchmark completed (48945415004); mixed results, only two runs reached 300s. Regression failed on old forward-cleaver fixture (48945414421); updated side-sweep and trailing fuel fixtures. Four advanced recipes cover remaining base weapons: Buckshot Storm, Minefield, Absolute Zero, Aegis Array. Level 25 unlocks five overclock ranks per equipped weapon beyond normal maximum, including advanced weapons; no extra slots. Overclock scaling +12% damage, -5% interval, +4% radius per rank where applicable, cryo +10% duration. Evolution resets rank to advanced base; overclock investment is not carried forward. Advanced discoveries derive from registry. Nitro disruption HUD warning. New regression pending; late-game balance unverified.

## Prototype 31
Prototype 30 tests and benchmarks passed (48945743692, 48945743662). Authored minute-specific stage schedules for Scrap City, Terminal Velocity, Gridlock, Final Circuit (30 rows each) and Training (10 rows), preserving Dead End Drive baseline. Stage-specific boss timelines, shared caps and existing encounter behavior. Five deterministic road hazard types: oil/debris slow, debris/heat damage, signal interference suppresses Nitro, boost strips refill Nitro. Heat and interference use 2s warning, 4s active, 2s inactive cycle; visual color and HUD notice in both views. No enemy hazard effects yet. BENCH_STAGES selects stage matrix. New regression/browser tests pending; hazard and population tuning provisional.

## Prototype 32
Prototype 31 tests and benchmark workflow passed (48946510693, 48946510559). Automotive bottom-center instrument cluster: three SVG arc gauges (HP, XP, Nitro), exact numeric readouts, low durability and jam/boost state styling, six-digit rolling Wreck/Scrap counters, illuminated equipment indicators, compact responsive layout and reduced-motion support. Odometers reset immediately on new run; display caps at 999999 while accessible count remains actual. Presentation-only; no balance changes. Browser visual verification pending.

## Prototype 33
Prototype 32 regression passed (48948804020). Fixed-step cosmetic motion state for player and enemies: wheel spin and steering, body pitch/roll under acceleration and turning, brake light response, bounded player Nitro exhaust and skid smoke trails in both views. Uses no gameplay RNG and changes no physics or combat values. Wheel/hub/spoke instance batches; trail cap 96. Browser visual verification pending. Next: weapon-specific VFX, attack tells, audio.

## Prototype 34
Prototype 33 regression passed (48949934765). Shared deterministic cosmetic combat primitives: muzzle flashes, distinct projectile sizes/colors, impact sparks, bilateral cleaver arcs, Tesla and cryo beams, expanding explosion/pulse rings, repair/jam colors, warning rings and short-lived wreck silhouettes. Both renderers. Cap 256 effects, 128 wreck marks, 362 warnings, 16 segments per effect. No combat stat or RNG changes. Browser verification pending; warnings are simple rings, not polished directional indicators. Audio and browser integration tests next.

## Prototype 35
Prototype 34 regression failed (48951563384) on arc fixture missing x/z coordinates; corrected fixture. Added original procedural Web Audio engine sound, brake/boost noise, weapon and wreck cues, enemy warnings, progression sounds and simple original bass loop. User gesture unlock; master/engine/effects/music volume and mute persisted independently. Bounded queue 64 and 24 concurrent transient voices, per-kind throttling, distance attenuation, silence engine/music during pause/menu/reward, no gameplay RNG. Browser audio and regression verification pending; provisional synthesis, not final sound design.

## Prototype 36
Prototype 35 regression and benchmark passed (48953326152, 48953326165). Added Chromium Playwright browser workflow, desktop startup/3D/2D/keyboard Nitro/pause/resume/restart, audio settings persistence and three viewport layout checks, screenshots and failure traces. Browser CI installs Playwright only for testing; no runtime dependency. Fixed view initialization reentry/fallback, held Nitro reset, paused audio settings input and idle boost intent. New browser workflow pending; no claim of visual/audio listening QA.

## Prototype 37
Prototype 36 simulation passed (48954435026); browser workflow failed at Playwright dependency installation on Ubuntu 26.04 (48954435037), no browser tests executed. Pinned browser runner to Ubuntu 24.04. New dedicated Home view with selected vehicle portrait, current route, primary start/resume actions, separated configuration navigation, original CSS/SVG branding and How to Play section with Training Circuit shortcut. No forced tutorial or progression changes. Browser tests include home navigation and training entry. Visual review and CI pending.

## Prototype 38
Prototype 37 simulation passed (48955894822); browser suite ran 5/6 passed (48955894804), desktop Nitro failed because view button retained focus and gameplay movement excluded BUTTON targets. Blur view/start controls and permit driving keys on ordinary focused buttons, retaining input/textarea/select/contenteditable exclusions and pause/overlay gates. New contextual tutorial prompts progress from distance driven, boost duration, XP collection, level-up selection, then a short completion cue. Persist completion/dismissal, re-enable through How to Play, no gameplay changes or forced training. New simulation and browser tests pending.

## Prototype 39
Prototype 38 simulation and browser suites passed (48957493361, 48957493312). Nightfall art direction pass: charcoal/rust/bone UI, stage-specific night palettes, darker architecture and vegetation, wet asphalt material, cool fog, storm flashes, screen rain with reduced-motion handling, vehicle headlight footprints, emissive lamps and capped local weapon/explosion lights. No gameplay changes. Headlight footprints and rain are stylized procedural effects, not volumetric lighting or physical reflections. Next: gated weapon pool and expansion, stricter vehicle achievements and purchase economy. Browser visual/performance review pending.

## Prototype 40
Prototype 39 simulation and browser tests passed (48960786187, 48960786211). Fixed headlight orientation via shared local +Z forward convention and actual chassis lamp positions, tapered gradient beam meshes and 2D equivalents. Street light positions derived from actual lamp fixtures rather than camera-angle approximations. Added chassis armor/grille/roof/exhaust details, multi-part weapon mounts, emissive cores, revised vehicle paint and lane markings. Cosmetic only; regression/browser and manual visual verification pending. Further grit, lighting, VFX and vehicle refinement planned.

## Prototype 41
Prototype 40 simulation and browser tests passed (48961427438, 48961427283). Added world-space track UVs, deterministic tiled asphalt color/roughness textures, stage-seeded road puddles, oil stains, grime and crack-like marks, and persistent player tire marks emitted from rear wheel contacts under braking or sharp steering. Shared 2D/3D surface layouts; 480-mark cap, 24-second lifetime, no gameplay effects. Puddles use stylized material highlights, not scene reflections. Browser/manual visual review pending.

## Prototype 42
Prototype 41 simulation and browser tests passed (48961889787, 48961889835). Added seven distinct procedural chassis kit styles across the twelve families (reinforced rams, exposed engines, pursuit spoilers, heavy armor, exhaust pipes, hover rails). Shared kits in portraits and both views. Health-driven paint darkening, damaged panels and 3D smoke below 45% durability, critical appearance below 20%. Removed hover wheels. Corrected 2D chassis heading to align local forward with the screen projection. Bounded instanced geometry, no collision or balance changes. Manual visual QA pending.

## Prototype 43
Prototype 42 simulation and browser tests passed (48962855534, 48962855527). Added layered fire, smoke and ballistic debris to rocket/mine/mortar blasts, enemy bombs and wrecks; 384-particle budget, original deterministic cosmetic motion, billboard gradients, projectile tracers in both views. Existing dynamic flash pool now also receives mortar and enemy bomb events. No damage or gameplay changes. New tests and visual review pending.

## Prototype 44
Prototype 43 simulation, browser and benchmark passed. Screenshot-driven pass: brighter directional/ambient light, less fog, subdued asphalt grain, burning fuel replaces flat orange disks with dark base and animated flame billboards, boarded windows, industrial tanks, roadside fences and rubble, wider desktop menu layouts and dark scrollbars. Both renderers share ruin/flame data. No gameplay changes. Props, title animation and detailed visual QA remain outstanding.

## Prototype 45
Prototype 44 simulation and browser suites passed (49002549166, 49002549606). Replaced cube props with banded barrels and reinforced crates, salvage chests, disc mines, Nitro bottles, repair kits and colored pickup assemblies; XP uses emissive faceted shapes. Matching 2D symbols. Independent cosmetic title convoy drives along the selected stage without altering the saved run; reduced-motion freezes the preview. No economy or collision changes. Browser and manual visual verification pending.

## Prototype 46
Prototype 45 simulation and browser tests passed (49003346165, 49003346113). Added subtle player ground marker in both renderers, localized cool player fill, stronger vehicle contact shadows, three nearest burning fuel lights and weapon attachments that track recent matching muzzle/beam direction without changing attacks. New tests pending; manual visual and performance review outstanding. Weapon/content progression expansion next.

## Prototype 47
Prototype 46 browser/simulation passed. Player-centered smoothed radial camera and speed zoom in both views, projection-aware spawn visibility, six-unit launch circle gates timer/waves, engine shuts down below 2 units/s for five seconds and automatically cranks for 1.15 seconds when steering resumes. New attacks and shield disabled while stalled; existing traps/projectiles persist. Boost-only frontal rams against equal/smaller nominal size, stronger knockback and recoil damage against larger vehicles. Added persistent achievement counters and per-vehicle records without removing old unlocks. Benchmarks bypass start gate intentionally. New tests pending; progression gates and purchasing next. Values provisional.

## Prototype 48A ignition statistics
Prototype 47 simulation, browser and pacing benchmark passed (49009540381, 49009542416, 49009540344). Shutdown Delay and Crank Duration are derived stats with chassis-family and starter-specific modifiers, two in-run equipment choices and two finite Garage upgrades. Vehicle selection displays effective starting values, HUD countdown warns of shutdown and cranking. Clamp delay to 2–10s and crank to .35–3s to preserve movement pressure. Existing profile format compatible. Vehicle unlock rebalance remains next. New tests pending.

## Prototype 48B evolution overhaul
Recipes support arbitrary numbers of weapon/equipment ingredients at their authored maximum ranks. All ingredients are consumed, removed from the upgrade pool for the run, and their passive bonuses recalculated; the result begins at rank 1 with six normal ranks and five optional overclocks. Evolution-capable crates drop from crate-bearing enemies after five minutes, with violet latch; ordinary crates cannot evolve. One evolution per crate, prioritized over ordinary rewards. Constellation uses three ingredients; Black Thunder combines max Constellation, Absolute Zero and High-Torque Starter, freeing weapon and equipment slots. Journal lists recipe requirements. Existing save format retained. New tests pending; balance provisional.

## Prototype 49 vehicle acquisition
Prototype 48B regression, benchmark and browser suites passed (49010942292, 49010942296, 49010942272). All 45 nonstarter vehicles have authored achievement gates and one-time Scrap prices (300–6000). Five starters remain free. Eligibility and ownership separate, owned vehicles first, then purchasable vehicles, then locked. Legacy unlocked/used vehicles grandfathered without charge; no automatic purchase of newly eligible vehicles. Vehicle-specific time/level/win records, route feats, evolution discoveries, cumulative ramming/props and lifetime goals. Historical run time/win facts backfilled conservatively. New tests pending. Dedicated Unlocks view and weapon pool gating next.

## Prototype 50 unlock board
Prototype 49 simulation and browser suites passed (49011322480, 49011322416). Added dedicated Unlocks navigation, searchable category/status filters, completion counts, exact achievement progress and direct vehicle purchase. Covers 45 vehicle achievements, four stage gates, five rule gates and 15 evolution discoveries. Preserves recent unlock notices on reload. Evolution discovery is binary, not misleading cross-run ingredient progress. Weapon pool gating remains next. New tests pending.

## Prototype 51 weapon progression
Prototype 50 simulation and browser suites passed (49013256780, 49013256747). Five free base weapons; nine gated by survival, stage, vehicle level, prop destruction or evolution discovery. Unlocks persist and affect new runs only. Selected vehicle's starting weapon remains upgradeable independently of the pool. Previously discovered base weapons grandfathered on migration, not every previously available weapon. Unlocks board includes weapon requirements. Simulation benchmarks retain unrestricted pools for controlled comparisons; new tests pending.

## Prototype 52 weapon expansion
Prototype 51 simulation, benchmark and browser passed. Eight new weapon behaviors (forward rail, rear gun, boost arc, pulling harpoon, oil trail, alternating broadside, homing explosive seeker, repulsion pulse) plus eight evolutions and achievement gates. Total 22 base / 23 evolved. Oil briefly interrupts enemy movement rather than implementing a new speed modifier; new visuals reuse shared primitives. New tests pending; numerical balance and dedicated models outstanding.

## Prototype 53
Eight new weapon families and evolutions: road drill/distance, capacitor/speed charge, sentry, retaliation, chaining arcs, explosive death marks, vortex attraction and radial volleys. Nine equipment options specialize triggers and interactions. 30 base / 31 evolved / 40 equipment. Previous browser suite passed; previous simulation and benchmark were queued at start. New tests pending. Sentries use provisional mine-like meshes, marks use transient VFX. Balance not finalized.

## Prototype 54 late-game pacing
Prototype 52/53 browser suites passed; simulation/benchmark runs queued at inspection. Preserve XP requirements through level 40; quadratic post-40 cost, ordinary durability ramps 1x→4x from minute 5–30, elite durability bounded by level 50 with time multiplier, global spawn interval floor .16s and batch cap 10. Targeted preliminary Bulletstorm/Furnace reductions and Drone/Fortress coverage improvements based on reported winning run. Benchmark adds evolution-oriented build and park-after-five policies, drive/stall/distance/ram metrics. Marked death explosions resolve up to eight cascading passes. No fresh full-duration benchmark results available yet; numerical tuning provisional.

## Prototype 55 run debrief
Responsive four-tab victory/defeat report: overview driving and combat totals, sortable per-weapon contribution/utility, final build/evolution history, and exact settlement reward/unlock summary. Retry and continue stay visible. Real simulation seconds distinguished from accelerated stage clock. Report reads settlement snapshot, never pays twice. Browser suites for 53/54 passed; regression and benchmark jobs queued at inspection. New tests pending. No balance changes.

## Prototype 56 weapon presentation
30 behavior-specific attachment layouts, cached bounded parts, evolved accent geometry, 16 new weapon family icons and 11 equipment icons. Shared 2D/3D attachment art, corrected 2D vehicle heading, dedicated sentry shape and firing yaw, persistent enemy mark rings, oil color, crate distinctions, beam/ring differentiation and seeker trails. Pass 55 browser failure (8 passed, report Continue button inaccessible) traced to global header/footer styles; report now uses scoped divs and fixed action layout. New tests pending; manual visual and GPU performance checks outstanding. No combat balance changes.

## Prototype 57 composite evolutions
Eight recipes spanning direct multi-weapon combinations, evolved-weapon combinations and a third-stage combination. Each occupies one weapon slot and runs independently timed component attacks under one damage attribution ID; normal ranks and overclocks improve all components. Recursive graph feasibility tests reject reused consumed ingredients. Evolution-capable crates offer a choice when multiple recipes qualify, one evolution per crate. Benchmark auto-selects a valid option. Total 30 base / 39 evolved / 40 equipment. Shared attachment silhouette uses first component for now; balance and manual verification pending.

## Pass 98: current quality priorities
See [Gameplay and presentation audit](./docs/15-quality-audit.md) for the current implementation baseline, prioritized work and unresolved scope decisions. Older prototype entries above are historical. Pass 98 removes unused per-enemy calculations and distinguishes solid-road avoidance in the benchmark policy; no damage, steering or economy tuning changes.
