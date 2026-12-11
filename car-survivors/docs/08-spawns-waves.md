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
