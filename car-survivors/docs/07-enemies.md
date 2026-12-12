# Enemy bestiary

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 07-001 | Compact Car | standard pursuer
- [ ] 07-002 | Motorcycle | fast fragile pursuer
- [ ] 07-003 | Heavy Truck | slow durable pursuer
- [ ] 07-004 | Interceptor | predictive interception
- [ ] 07-005 | Rusty Sedan | weak initial swarm
- [ ] 07-006 | Pickup | moderate health
- [ ] 07-007 | Armored Van | heavy resistance
- [ ] 07-008 | Roadblock Truck | space denial
- [ ] 07-009 | Fuel Tanker | death explosion
- [ ] 07-010 | Tow Truck | pull or slow
- [ ] 07-011 | Police Cruiser | ranged fire
- [ ] 07-012 | Artillery Truck | telegraphed projectile
- [ ] 07-013 | Repair Van | support
- [ ] 07-014 | Drone Carrier | spawner
- [ ] 07-015 | Splitter Buggy | splits on death
- [ ] 07-016 | Burrow Rig | hidden emergence
- [ ] 07-017 | Riot Vehicle | shielding
- [ ] 07-018 |  Bulldozer | displacement
- [ ] 07-019 | Charge Buggy | charge and detonate
- [ ] 07-020 | Convoy Escort | formation
- [ ] 07-021 | Elite Muscle Car | tougher named variant
- [ ] 07-022 | Heavy War Rig | boss
- [ ] 07-023 | Final Pursuer | escalating time-limit threat
- [ ] 07-024 | Invulnerable Marshal | forced termination variant
- [ ] 07-025 | Map guardian | objective-triggered elite
- [ ] 07-026 | Swarm formations | moving wall, encirclement, cross-road rush
- [ ] 07-027 | Enemy resistance flags | knockback, stasis, instant destruction, debuff
- [ ] 07-028 | Enemy stats | HP, speed, damage, XP, radius, weight, hit interval
- [ ] 07-029 | Enemy separation | no stacking and capped crowd cost
- [ ] 07-030 | Complete per-stage enemy variant register | still to enumerate

Each actual enemy record must include appearance, behavior, stats, scaling, drop profile, spawn groups and tests. Current four types are prototypes.

## Prototype 07 enemy definitions

| Enemy | Base HP | Speed | Contact | XP | Size |
|---|---:|---:|---:|---:|---:|
| Compact Car | 2 | 5 | 10 | 1 | 1 |
| Motorcycle | 1 | 9 | 7 | 1 | 0.7 |
| Heavy Truck | 9 | 3.5 | 18 | 3 | 1.35 |
| Interceptor | 4 | 7 | 12 | 2 | 1 |
| Elite Muscle Car | 60 | 6.5 | 22 | 10 | 1.6 |
| Heavy War Rig | 220 | 4.5 | 30 | 25 | 2.2 |

Elite and boss drop salvage crates. Both presently use pursuit steering; distinct boss attacks pending. HP scales by Threat and +12% per elapsed three-minute segment. All values provisional.

## Prototype 08 status effects

Stasis blocks pursuit and contact damage for its duration. Elites receive 65% duration and bosses 35%. Knockback adds exponentially decaying displacement constrained to road bounds. Trucks resist 40%, elites 65%, bosses 90%; ordinary vehicles have no resistance. Values provisional.

## Prototype 25 specialists
- Ironclad: armor and ram resistance
- Redline: 0.65s warning, 1.4s charge
- Pit Crew: heal up to five nearby injured allies every 4s
- Blackout: 2s Nitro lockout within 10 units, 5s cooldown
- Powder Keg: 1s warning, radius 5 blast
- Road Warden: level-scaled armored boss with blast
- Overlord: level-scaled charging boss
Prototype values and tells pending playtest. No self-revival or extra spawn budgets.
