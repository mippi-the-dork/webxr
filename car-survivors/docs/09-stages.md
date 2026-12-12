# Stages and modes

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 09-001 | Dead End Drive | introductory boulevard
- [ ] 09-002 | Scrap City | industrial routes
- [ ] 09-003 | Terminal Velocity | perimeter road
- [ ] 09-004 | Gridlock | dense downtown
- [ ] 09-005 | The Final Circuit | endgame arena
- [ ] 09-006 | No Man's Mile | bonus desert road
- [ ] 09-007 | Black Ice | bonus winter route
- [ ] 09-008 | The Last Strip | bonus neon route
- [ ] 09-009 | Meltdown | hazardous facility
- [ ] 09-010 | Hell on Wheels | challenge fire route
- [ ] 09-011 | Training Circuit | short practice
- [ ] 09-012 | Salvage Garden | low-threat resource stage
- [ ] 09-013 | Mixed Traffic | randomized wave challenge
- [ ] 09-014 | Boss Convoy | boss-focused challenge
- [ ] 09-015 | Midnight Run | no ambient pickups challenge
- [ ] 09-016 | Rush Hour | dense enemy challenge
- [ ] 09-017 | Scrap Gauntlet | constrained challenge
- [ ] 09-018 | Hidden Test Track | secret stage
- [ ] 09-019 | Broadcast Finale | special encounter
- [ ] 09-020 | After Hours | special stage
- [ ] 09-021 | Normal rules
- [ ] 09-022 | Accelerated clock
- [ ] 09-023 | High-speed mode
- [ ] 09-024 | Inverted difficulty mode
- [ ] 09-025 | Endless mode
- [ ] 09-026 | Post-max weapon upgrading
- [ ] 09-027 | Fixed weapon-slot challenge
- [ ] 09-028 | Adventure chapter progression
- [ ] 09-029 | Additional content stage and chapter inventory

Layouts remain annular, with original scenery. Stage count and names provisional; per-stage exact wave tables are not complete.

## Prototype 12
Six playable stage configurations: Dead End Drive, Scrap City, Terminal Velocity, Gridlock, Training Circuit and The Final Circuit. Shared geometry, palettes, pressure and enemy weights differ. Training lasts 10 minutes; others 30. Unlock thresholds are best elapsed survival 0/3/5/10/0/30 minutes respectively. Six mutually exclusive modes: Standard, Accelerated Clock (2× stage time and spawn cadence), High-Speed (1.5× movement and +15% Threat), Inverted Difficulty (+80% Threat), Endless (repeat wave schedule with continued HP scaling), Single Weapon (one slot). Mode gates 0/3/5/10/30/5 minutes. Not final stage-specific encounter design; no visual inversion or post-max upgrading yet.

## Prototype 18 circuit
Shared five-lobed centerline radius 100 + 23 sin(5 angle). Radial road width 36. Tangential player input does not follow the centerline; blocked at curbs until corrected. Enemy pursuit uses track-relative coordinates. Both renderers, spawns, props, scenery and ricochet use shared track data. All stages share this provisional shape. Perpendicular width varies; browser tuning pending.

## Prototype 21
Five lobes, radius 190 + 24 sin(5a), exact normal-offset road edges ±18. Track projection via iterative nearest-centerline approximation. Camera ease; heading-limited driving and Nitro. Longer circuit intentionally reduces curvature. Browser feel verification pending.

## Prototype 31 stage identities
Dead End Drive: unchanged baseline, no hazards. Scrap City: industrial convoys, debris and heat. Terminal Velocity: pursuers, boost strips and interference. Gridlock: swarm/pincer traffic, oil and debris. Training Circuit: ten authored minutes, boost strips and lower population targets. Final Circuit: combined hazards, specialist formations and boss-heavy schedule. Each has a dedicated minute table and boss timeline; geometry remains shared. Hazard effects are player-only, fixed spatial layout, repeatable warning cycle. Numerical tuning and browser verification outstanding.
