# Weapons

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 02-001 | Side Cleavers | facing-based sweeping melee, opposite side at higher ranks
- [ ] 02-002 | Guided Bolt Launcher | nearest-target bolts
- [ ] 02-003 | Forward Machine Gun | facing-directed stream
- [ ] 02-004 | Mortar | arcing heavy projectiles
- [ ] 02-005 | Returning Saw | outgoing then returning blade
- [ ] 02-006 | Defense Drones | rotating contact attacks
- [ ] 02-007 | Incendiary Rocket | randomly directed heavy shot
- [ ] 02-008 | Burning Fuel Pools | persistent randomly placed zones
- [ ] 02-009 | Ricochet Cannon | bouncing penetrating shots
- [ ] 02-010 | Tesla Strike | random area strikes
- [ ] 02-011 | Shock Coil | close-range damage aura
- [ ] 02-012 | EMP Overload | periodic mass destruction with pickup risk
- [ ] 02-013 | Assault Drone | clockwise moving bombardment zone
- [ ] 02-014 | Bomber Drone | counterclockwise moving bombardment zone
- [ ] 02-015 | Port Gatling | diagonal paired firing pattern
- [ ] 02-016 | Starboard Gatling | complementary diagonal firing pattern
- [ ] 02-017 | Rogue RC Cars | autonomous wandering entities with interaction effects
- [ ] 02-018 | Plasma Column | vertical persistent damage region
- [ ] 02-019 | Drill Trail | charge while moving, release on stopping
- [ ] 02-020 | Cryo Projector | rotating stasis beam
- [ ] 02-021 | Reactive Shield | regenerating damage-block charges
- [ ] 02-022 | Scrap Bouncer | enemy-contact ricochet
- [ ] 02-023 | Cluster Grenade | bouncing projectile with explosion chance
- [ ] 02-024 | Bouncing Tires | horizontal bouncing attack
- [ ] 02-025 | Chemical Sprayer | rearward moving trail
- [ ] 02-026 | Turbo Cleavers | rapid facing attack scaling with movement
- [ ] 02-027 | Inferno Cannon | directional flame burst
- [ ] 02-028 | Burst Blaster | randomized multi-projectile burst
- [ ] 02-029 | Retribution Blade | nearest strikes and reactive damage
- [ ] 02-030 | Firework Barrage | random bursts and periodic large event
- [ ] 02-031 | Weapon Crate | choose an eligible weapon
- [ ] 02-032 | Advanced Weapon Crate | choose eligible advanced weapon
- [ ] 02-033 | Stasis Spear | stasis-sensitive directional attack
- [ ] 02-034 | Alert Beacon | counterattack support
- [ ] 02-035 | Confetti Cannon | celebration-themed projectile
- [ ] 02-036 | Arc Javelin | periodic strike projectile
- [ ] 02-037 | Rocket Pod | prototype extra, explosive targeted shot
- [ ] 02-038 | Scattergun | prototype extra, forward spread
- [ ] 02-039 | Road Mines | prototype extra, triggered traps
- [ ] 02-040 | Orbit Breaker | original ring-circling projectile
- [ ] 02-041 | Spoke Cannon | original radial attack
- [ ] 02-042 | Tidal Pulse | original concentric wave
- [ ] 02-043 | Afterimage | original damaging circuit trail

Each weapon requires targeting, hitbox, base damage, timing, speed, count, lifetime, pierce, knockback, rarity, unlock, all rank deltas, stat flags, advanced recipe and tests. Existing prototypes are not complete parity. Additional content families need item-by-item expansion.

## Prototype 06 weapon rank contract

Nine base weapons now have eight authored ranks. Seven advanced forms have separate base values. Runtime definitions in [weapon-data.mjs](../weapon-data.mjs) are the numeric source of truth; each rank records cumulative deltas to damage, interval, count, velocity, lifetime, radius or pierce. Stat allowlists prevent irrelevant global modifiers from affecting weapons. Returning Saw reverses toward vehicle at half lifetime; Ricochet Cannon reflects at ring boundaries; Tesla Strike selects nearby enemies without replacement. All values provisional, not verified parity. Piercing tracks already-hit enemies per projectile; returning blades clear history once on return. Knockback remains pending.

## Prototype 08 special behaviors

Five eight-rank definitions added: Side Cleavers (directional arc, rear sweep at rank 4), Mortar (delayed ground impact, visual ballistic arc), Burning Fuel Pools (half-second damage ticks), Cryo Projector (30-degree rotating beam steps, stasis, no damage), Reactive Shield (recharging block charges). See weapon-data.mjs for provisional numeric rank values and stat allowlists. Zone cap 150. Stasis disables movement and contact damage; boss duration reduced to 35%, elite to 65%. Shield absorbs one eligible hit before armor; normal contact immunity applies. Shield begins full. Both renderers show prototype markers; final art pending.
