# Playable vehicles

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 10-001 | Outlaw | muscle car | Machine Gun
- [ ] 10-002 | Brain Freeze | ice cream truck | Cryo Projector
- [ ] 10-003 | Roadkill | monster truck | Impact Ram
- [ ] 10-004 | Last Call | police interceptor | Pursuit Missiles
- [ ] 10-005 | Flatline | ambulance | Repair Pulse
- [ ] 10-006 | Undertaker | hearse | Spectral Mines
- [ ] 10-007 | Backfire | hot rod | Exhaust Flames
- [ ] 10-008 | Dumpster Fire | garbage truck | Scrap Bouncer
- [ ] 10-009 | Wrecker | tow truck | Grappling Cable
- [ ] 10-010 | Detention | school bus | Shrapnel Barrage
- [ ] 10-011 | Overkill | tank | Mortar
- [ ] 10-012 | Jackpot | limousine | Ricochet Cannon
- [ ] 10-013 | Fast Food | food truck | Burning Fuel Pools
- [ ] 10-014 | Buzzkill | dune buggy | Returning Saw
- [ ] 10-015 | Short Circuit | electric car | Shock Coil
- [ ] 10-016 | Hot Water | fire engine | Pressure Cannon
- [ ] 10-017 | Hell Rider | motorcycle | Burst Blaster
- [ ] 10-018 | Gridlock | bulldozer | Demolition Blade
- [ ] 10-019 | Payload | armored van | Deployable Turret
- [ ] 10-020 | Delivery Doom | delivery truck | Cluster Grenade
- [ ] 10-021 | Taxi | unlockable
- [ ] 10-022 | Steamroller | unlockable
- [ ] 10-023 | Tractor | unlockable
- [ ] 10-024 | Fuel Tanker | unlockable
- [ ] 10-025 | Forklift | unlockable
- [ ] 10-026 | Golf Cart | unlockable
- [ ] 10-027 | Snowplow | unlockable
- [ ] 10-028 | Party Bus | unlockable
- [ ] 10-029 | Street Sweeper | unlockable
- [ ] 10-030 | Personnel Carrier | unlockable
- [ ] 10-031 | News Van | unlockable
- [ ] 10-032 | Combine Harvester | unlockable
- [ ] 10-033 | Camper Van | unlockable
- [ ] 10-034 | Three-Wheeler | unlockable
- [ ] 10-035 | Monster Limousine | unlockable
- [ ] 10-036 | Mobile Crane | unlockable
- [ ] 10-037 | Logging Truck | unlockable
- [ ] 10-038 | Lunar Rover | unlockable
- [ ] 10-039 | Armored Locomotive | unlockable
- [ ] 10-040 | Dragster | unlockable
- [ ] 10-041 | Formula Car | unlockable
- [ ] 10-042 | Derby Car | unlockable
- [ ] 10-043 | Luxury SUV | unlockable
- [ ] 10-044 | Mail Truck | unlockable
- [ ] 10-045 | Radar Station | unlockable
- [ ] 10-046 | Cement Mixer | unlockable
- [ ] 10-047 | Experimental Prototype | unlockable
- [ ] 10-048 | Remote-Controlled Car | unlockable
- [ ] 10-049 | Alien Hover Vehicle | unlockable
- [ ] 10-050 | Junkyard War Rig | unlockable

Locked scope: first 20 available initially, remaining 30 unlockable. Each vehicle requires starting weapon, all starting stats, passive, scaling milestones, unlock condition, silhouette and tests. Additional passive mechanics can be distributed across equipment/perks rather than exceeding 50 vehicles.

## Prototype 09
All twenty starting vehicles selectable, each with provisional starting weapon and bonuses; existing weapons temporarily substitute for unimplemented signature weapons. Color and scale placeholders, not distinct final chassis. Thirty unlockable vehicles remain planned. See profile.mjs for current definitions.

## Prototype 10 unlock conditions

- Taxi | Complete 1 runs | Starting weapon ID: gun
- Steamroller | Destroy 250 enemies across runs | Starting weapon ID: cleaver
- Tractor | Survive 120 seconds in one run | Starting weapon ID: mine
- Fuel Tanker | Destroy 500 enemies across runs | Starting weapon ID: fuel
- Forklift | Complete 3 runs | Starting weapon ID: saw
- Golf Cart | Survive 180 seconds in one run | Starting weapon ID: pulse
- Snowplow | Destroy 750 enemies across runs | Starting weapon ID: cryo
- Party Bus | Discover 8 weapons | Starting weapon ID: scatter
- Street Sweeper | Survive 300 seconds in one run | Starting weapon ID: cleaver
- Personnel Carrier | Destroy 1000 enemies across runs | Starting weapon ID: drone
- News Van | Complete 5 runs | Starting weapon ID: tesla
- Combine Harvester | Destroy 1500 enemies across runs | Starting weapon ID: saw
- Camper Van | Survive 420 seconds in one run | Starting weapon ID: shield
- Three-Wheeler | Discover 12 weapons | Starting weapon ID: scatter
- Monster Limousine | Earn 500 lifetime Scrap | Starting weapon ID: ricochet
- Mobile Crane | Destroy 2500 enemies across runs | Starting weapon ID: mortar
- Logging Truck | Survive 600 seconds in one run | Starting weapon ID: cleaver
- Lunar Rover | Discover 1 advanced weapons | Starting weapon ID: tesla
- Armored Locomotive | Destroy 4000 enemies across runs | Starting weapon ID: rocket
- Dragster | Survive 720 seconds in one run | Starting weapon ID: fuel
- Formula Car | Complete 10 runs | Starting weapon ID: gun
- Derby Car | Destroy 6000 enemies across runs | Starting weapon ID: cleaver
- Luxury SUV | Earn 1500 lifetime Scrap | Starting weapon ID: shield
- Mail Truck | Discover 20 weapons | Starting weapon ID: mine
- Radar Station | Discover 3 advanced weapons | Starting weapon ID: tesla
- Cement Mixer | Survive 900 seconds in one run | Starting weapon ID: mortar
- Experimental Prototype | Discover 5 advanced weapons | Starting weapon ID: ricochet
- Remote-Controlled Car | Destroy 10000 enemies across runs | Starting weapon ID: drone
- Alien Hover Vehicle | Survive 1200 seconds in one run | Starting weapon ID: cryo
- Junkyard War Rig | Win 1 runs | Starting weapon ID: rocket

All 50 records now exist, with 20 initially available and 30 persistent unlocks. Weapon substitutions and visual placeholders remain. Conditions are provisional and evaluated at run settlement; old profiles retain known statistics but unavailable historical totals cannot be reconstructed.

## Prototype 18 starter revision
Five starters replace the earlier twenty: Outlaw, Roadkill, Last Call, Backfire, Hell Rider. Other 45 unlockable. Existing earned unlocks and prior selected/history vehicles retained on migration. Newly gated vehicles:
- brain-freeze: best 90
- flatline: runs 2
- undertaker: kills 75
- dumpster-fire: best 150
- wrecker: kills 150
- detention: runs 4
- overkill: best 240
- jackpot: earned 250
- fast-food: kills 350
- buzzkill: best 360
- short-circuit: discovered 6
- hot-water: kills 600
- gridlock: best 480
- payload: discovered 10
- delivery-doom: best 540

## Prototype 22
All fifty vehicles use handling profiles via twelve chassis defaults and eleven individual overrides. Vehicle selection displays actual acceleration, top speed (including enabled garage speed), braking, turning. Distinct handling data is separate from visual chassis and weapon bonuses.
