# Spawn director and waves

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 08-001 | Fixed simulation clock independent of render mode
- [ ] 08-002 | Initial spawn group
- [ ] 08-003 | Minute-indexed wave transitions
- [ ] 08-004 | Minimum population per enemy group
- [ ] 08-005 | Spawn interval per enemy group
- [ ] 08-006 | Spawn batch size and weights
- [ ] 08-007 | Per-group spawn cap and global soft cap
- [ ] 08-008 | Threat and Traffic Density modifiers
- [ ] 08-009 | Special spawns exempt from ordinary cap
- [ ] 08-010 | Ring-aware spawn positions outside combat reference region
- [ ] 08-011 | Both circumferential approaches and radial entries
- [ ] 08-012 | Spawn exclusion near player
- [ ] 08-013 | Offscreen cleanup and reposition policy
- [ ] 08-014 | Boss timing and reward flags
- [ ] 08-015 | Formation events and environmental ambushes
- [ ] 08-016 | Wave overlap and previous-wave enemy persistence
- [ ] 08-017 | XP pickup distribution
- [ ] 08-018 | Time-limit encounter and victory rules
- [ ] 08-019 | Endless loop scaling
- [ ] 08-020 | Accelerated clock mode
- [ ] 08-021 | Deterministic seed and replay
- [ ] 08-022 | Per-stage authored wave table
- [ ] 08-023 | Wave stress test and mobile/AR parity

Every stage needs one row per wave with start/end, enemy IDs, minimum population, interval, amount, boss, reward and event. Exact reference timings and populations remain outstanding.

## Prototype 07 first circuit

[Director data](../director.mjs) contains thirty individual minute rows (0–29), specifying interval, batch, population cap and relative enemy weights. Ordinary population caps grow 12→350; timed encounters reserve up to 12 additional slots. Previous enemies persist. Elites at 0:45, 2:00, 4:00; first boss at 5:00; additional alternating events from 8:00 every 2:30, last scheduled boss at 29:00. Survive 30 minutes for victory. These are original prototype pacing values, not final balanced equivalents. Separate stage tables, minimum population guarantees, formations and cleanup remain pending.

## Prototype 12
Stages transform shared wave weights, population caps and spawn interval through configuration. Training compresses wave and encounter times to 10 minutes. Endless resets encounter cursor each cycle; elapsed-time enemy HP scaling continues. Independent per-stage authored wave tables remain outstanding.

## Progression pass A
Ordinary enemies retain base health modified by stage/Threat; elite and boss health use player level at spawn; endless cycle multiplier applies. Population target incorporates Threat and Density. Ordinary live enemies beyond 1.1 radians recycle to 0.65–0.8 radians ahead or behind, up to eight per step, without XP or kill credit. Special encounters exempt. These are provisional camera-independent distances; viewport-aware spawning and formations remain outstanding.

## Prototype 19 viewport and population contract
Both camera projections are modeled in visibility.mjs. Spawn candidates must be outside a 48-pixel padded viewport and >18 units from player; recycle origin must be beyond 1 radian, 65 units and a 100-pixel padded viewport. Bounded candidate search; no visible fallback. Recycle up to eight per step with two-stage-second per-enemy cooldown; preserve remaining HP, max HP, status and identity; no rewards. Elites and bosses exempt. Active population counts living ordinary enemies not classified as distant. Minimum soft floor 65% of scaled target, catch-up up to eight additional spawns per batch, hard limits 350 ordinary / 362 total. Not an instantaneous guarantee. Camera projection tests cover landscape, portrait and ultrawide; actual browser verification pending. Values provisional.

## Prototype 20 authored pacing
- 0: First Traffic — 1 per batch, 12 target, mixed
- 1: Rush Hour — 2 per batch, 25 target, swarm
- 2: Motorcycle Pursuit — 2 per batch, 35 target, pursuit
- 3: Heavy Traffic — 2 per batch, 55 target, heavy
- 4: Closing Lanes — 3 per batch, 70 target, pincer
- 5: First Siege — 4 per batch, 95 target, pincer
- 6: Clearance — 2 per batch, 55 target, relief
- 7: Street Chase — 3 per batch, 85 target, pursuit
- 8: Convoy Traffic — 3 per batch, 110 target, heavy
- 9: Cross Traffic — 4 per batch, 135 target, pincer
- 10: Second Siege — 5 per batch, 165 target, pincer
- 11: Salvage Window — 3 per batch, 100 target, relief
- 12: Fast Lane — 4 per batch, 145 target, pursuit
- 13: Packed Boulevard — 4 per batch, 180 target, swarm
- 14: Heavy Escort — 5 per batch, 210 target, heavy
- 15: Third Siege — 6 per batch, 240 target, pincer
- 16: Recovery Lap — 3 per batch, 150 target, relief
- 17: Cutoff — 4 per batch, 195 target, pursuit
- 18: Freight Jam — 5 per batch, 230 target, heavy
- 19: Double Pursuit — 5 per batch, 260 target, pincer
- 20: Fourth Siege — 6 per batch, 290 target, pincer
- 21: Scrap Harvest — 4 per batch, 180 target, relief
- 22: Interceptor Flood — 5 per batch, 240 target, pursuit
- 23: Industrial Crush — 6 per batch, 275 target, heavy
- 24: Full Grid — 6 per batch, 300 target, swarm
- 25: Fifth Siege — 7 per batch, 330 target, pincer
- 26: Final Breather — 4 per batch, 240 target, relief
- 27: Last Chase — 6 per batch, 290 target, pursuit
- 28: All Lanes Closed — 7 per batch, 330 target, pincer
- 29: Final Stand — 8 per batch, 350 target, pincer
Relief floors 35%, pincer floors 80%, otherwise 65%. Relief suppresses recycling above target and retires at most eight distant ordinary enemies every 0.25 stage seconds, without rewards. Pincer alternates spawn sides per batch; pursuit biases one side per batch. These are composition and deployment identities, not yet formation AI. Stage modifiers and compressed training schedule retained.

## Prototype 22 traffic
Enemy steering follows short track-relative waypoints with limited heading changes and acceleration/braking; nearby living vehicles repel via spatial grid, bounded displacement, no damage or XP. Heavy/pincer spawn batches get temporary lane and lead assignments for six stage seconds. This is initial formation behavior, not a synchronized convoy or roadblock system. Frozen vehicles remain stationary. Recycling clears movement momentum and formation.

## Prototype 24
Heavy/pincer batches of at least four may allocate up to six existing spawn slots to a shared-anchor convoy/roadblock, at most once per 18 stage seconds. Each position must be on the road and outside padded viewport. Convoys use two lanes and staggered rows; roadblocks spread across lanes. Waypoint anchor moves toward original player angle; expires after 18/24 seconds or recycling. No extra enemy budget or special rewards. Not hard collision barriers. Playtest pending.

## Prototype 25
Formation planner retries complete footprints farther off-screen; no partial formations. Ironclad enters heavy/pincer waves at minute 4, Redline pursuit/pincer at 7, Pit Crew heavy at 9, Blackout pincer at 14, Powder Keg at 18. Relief waves unchanged. Warden replaces first boss at minute 5, Overlord replaces later boss events. Tuning provisional.

## Prototype 31
Stage-specific minute tables and boss timelines in stage-encounters.mjs. Spawn, relief retirement and recycling use the same stage wave lookup. Training no longer compresses the 30-minute wave schedule. Existing population caps remain. Baseline Dead End Drive unchanged. No final pacing validation yet.
