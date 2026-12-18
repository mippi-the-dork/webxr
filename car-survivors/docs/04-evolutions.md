# Advanced weapons and recipes

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 04-001 | Side Cleavers + Reinforced Chassis → Bloodsteel Blades
- [ ] 04-002 | Guided Bolt Launcher + Quick Loader → Relentless Guidance
- [ ] 04-003 | Forward Machine Gun + Velocity Kit → Bulletstorm
- [ ] 04-004 | Mortar + Blast Amplifier → Demolition Rain
- [ ] 04-005 | Returning Saw + Lucky Dice → Fortune Cutter
- [ ] 04-006 | Defense Drones + Extended Battery → Drone Fortress
- [ ] 04-007 | Incendiary Rocket + High-Caliber Rounds → Inferno Rockets
- [ ] 04-008 | Burning Fuel Pools + Salvage Magnet → Furnace Pools
- [ ] 04-009 | Ricochet Cannon + Armor Plating → Reactor Ricochet
- [ ] 04-010 | Tesla Strike + Twin Mount → Constellation
- [ ] 04-011 | Shock Coil + Repair Pump → Life Circuit
- [ ] 04-012 | EMP Overload + Training Computer → Clean Sweep
- [ ] 04-013 | Plasma Column + Threat Beacon → Overpressure Beam
- [ ] 04-014 | Drill Trail + Turbocharger → Drag Strip
- [ ] 04-015 | Rogue RC Cars + Scrap License → Salvage Swarm
- [ ] 04-016 | Inferno Cannon + Overdrive Module → Hellfire Engine
- [ ] 04-017 | Cryo Projector + both Signal Antennas → Absolute Zero
- [ ] 04-018 | Reactive Shield + both Access Chips → Fortress Shell
- [ ] 04-019 | Assault Drone + Bomber Drone → Twin Squadron
- [ ] 04-020 | Port Gatling + Starboard Gatling + Spare Engine → Crossfire Array
- [ ] 04-021 | Side Cleavers advanced form + Turbo Cleavers → Redline Blades
- [ ] 04-022 | Burst Blaster → Dual Burst → Triple Burst
- [ ] 04-023 | Retribution Blade + Overdrive Module → Retribution Array (bonus ability)
- [ ] 04-024 | Stasis Spear + Extended Battery → Permafrost Lance
- [ ] 04-025 | Advanced weapon crate eligibility
- [ ] 04-026 | Maximum rank requirements and special dual-max requirements
- [ ] 04-027 | Reward crate time and eligibility rules
- [ ] 04-028 | Fusion frees slot; bonus ability retains parent
- [ ] 04-029 | Alternate forms and character-specific transformations
- [ ] 04-030 | Advanced weapon further-rank exceptions
- [ ] 04-031 | Recipe discovery collection

Recipes are initial design targets; each condition, rank and behavior must be checked before locking. No claim of exhaustive recipes.

## Prototype 06 implemented recipe rules

| Base weapon | Equipment | Advanced result |
|---|---|---|
| Machine Gun | Velocity Kit | Bulletstorm |
| Rocket Pod | High-Caliber Rounds | Inferno Rockets |
| Shock Coil | Repair Pump | Life Circuit |
| Defense Drones | Extended Battery | Drone Fortress |
| Returning Saw | Lucky Dice | Fortune Cutter |
| Ricochet Cannon | Armor Plating | Reactor Ricochet |
| Tesla Strike | Twin Mount | Constellation |

Requires base rank 8 and equipment rank 1. Provisional delivery via level-up choice (reward crates pending). Replaces base weapon in same slot, preserves equipment and prevents reacquisition of evolved parent. These are prototype recipes; distinct future facing-directed weapon may require revisiting Bulletstorm naming. Fusion and gift mechanics remain outstanding.

## Prototype 07 delivery update

Ordinary level-up offers no longer include advanced forms. An eligible crate dropped at or after five minutes evolves the first eligible recipe, then resolves remaining rewards. Eligibility evaluated at collection; rank and slot rules unchanged. This is a provisional first-circuit rule, not the final stage-specific crate table.

## Prototype 08 recipes

Side Cleavers + Reinforced Chassis → Bloodsteel Blades (heal on successful sweep); Mortar + Blast Amplifier → Demolition Rain (multiple large impacts); Burning Fuel Pools + Salvage Magnet → Furnace Pools (larger and longer-lived zones). All use current crate eligibility and rank 8 base / rank 1 equipment. Cryo and shield special multi-catalyst recipes remain pending.

## Prototype 30
Scattergun + Quick Steering Rack = Buckshot Storm; Road Mines + Ceramic Brakes = Minefield; Cryo Projector + High-Flow Pump = Absolute Zero; Reactive Shield + Impact Cage = Aegis Array. Existing rank-eight and advanced crate requirements apply. All 14 base weapons now have a recipe. At player level 25, equipped weapons may gain five additional overclock ranks after their normal cap. Evolution replaces base weapon and resets rank, including any overclock investment; provisional tradeoff. Advanced weapons cannot be acquired directly through normal choices. New tests pending.

## Recipe contract (48B)
Every ingredient has an explicit required rank, currently its normal maximum. A recipe may consume any number of weapons and equipment items. An evolution-capable crate is necessary; one evolution per crate, ordinary crates cannot evolve. Remove all ingredients and their bonuses, exclude consumed IDs for the rest of the run, insert result at rank 1, and free all unused slots. Each evolved weapon has six normal ranks and five optional overclocks. Constellation requires Tesla Strike, Twin Mount, Metering Valve; Black Thunder requires Constellation, Absolute Zero, High-Torque Starter. All implemented recipes are listed in Journal. Verification pending.

## Composite evolution tier (57)
- Road Hammer: road-drill + shock-ram + nitro-recycler; Distance-powered frontal strikes and Nitro electrical arcs
- Crosswind: tailgun + crossfire + speed; Rear fire and alternating broadside volleys
- Kill Switch: wreck-bomb + arc-chain + luck; Marks targets and chains lightning through enemy groups
- Siege Engine: gun-nest + demolition + nitro-tank; Deployable guns and delayed artillery impacts
- Event Horizon: singularity + mass-extinction + area; Pulls enemies together and marks them for explosive destruction
- Redline: asphalt-reaper + nitro-wrath + overcharge + nitro-recycler; Distance, Nitro and speed-powered attacks in one assembly
- Afterburn: rear-reaper + furnace + black-ice + speed; Rearward volleys with burning and immobilizing trails
- Final Verdict: siege-engine + event-horizon + guard; Four coordinated attack systems combine territorial control and chain destruction
All ingredients max normal rank, consumed, one result at rank 1. Component timers independent; damage attribution unified. When multiple recipes qualify, choose one from the evolution crate. Recursive dependency feasibility checks ensure no ingredient needs to be consumed twice. Provisional balance.

## End-of-round evolution unlocks
Fresh profiles start with every evolution locked. Reaching the max base rank of any one ingredient during a run (the ingredient's normal max, not its overclock max) qualifies that recipe; peak ranks are tracked even when the ingredient is later consumed. Unlocks are processed only in end-of-round settlement for wins and losses, and the run snapshots its unlocked evolution list at start, so a newly unlocked evolution cannot be used in the same run. The Journal's Recipes tab shows all recipes with locked results masked as ??? plus lock icons and known ingredient icons; the Unlocks board mirrors that masking. Unlocked recipes are eligible for evolution crates in later runs once all ingredients are maxed. Existing saves keep previously recorded advanced weapons as unlocked; sanitization preserves valid recipe results and discards unknown IDs. Covered by test-evolution-unlocks.mjs and test-journal.mjs.
