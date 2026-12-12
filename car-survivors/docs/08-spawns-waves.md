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
