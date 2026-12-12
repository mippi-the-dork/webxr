# Pickups, rewards and leveling

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 11-001 | XP fragments | multiple values
- [ ] 11-002 | Scrap coins | currency
- [ ] 11-003 | Scrap cache | larger currency reward
- [ ] 11-004 | Repair pickup | fixed healing
- [ ] 11-005 | Pickup vacuum | collect all eligible XP
- [ ] 11-006 | Freeze burst | temporary global stasis
- [ ] 11-007 | Screen blast | immediate damage event
- [ ] 11-008 | Lucky bonus | favorable reward chance
- [ ] 11-009 | Special gold event | temporary currency chain
- [ ] 11-010 | Reward crate | single, triple and quintuple rewards
- [ ] 11-011 | Advanced recipe crate | eligible transformation
- [ ] 11-012 | Map equipment pickup | slot exception rules
- [ ] 11-013 | Destructible scenery reward table
- [ ] 11-014 | Experience thresholds and level curve
- [ ] 11-015 | Choice weighting and rarity
- [ ] 11-016 | Three/four choice rule
- [ ] 11-017 | New item versus rank-up eligibility
- [ ] 11-018 | Reroll, Skip, Banish and Blacklist
- [ ] 11-019 | Full inventory fallback rewards
- [ ] 11-020 | Post-max random stat upgrade choices
- [ ] 11-021 | XP consolidation preserves value
- [ ] 11-022 | Reward screen pause and overflow handling



## Prototype 07 salvage crates

Elite and boss wrecks drop a crate plus XP. XP denominations 1, 2, 3, 10, 25. Crates contain one, three or five rewards based on seeded roll and Luck. Owned non-max equipment upgrades are chosen independently; if none, award 25 Scrap scaled by Scrap Gain. Crates dropped at or after five minutes can evolve one eligible weapon first. Collection pauses simulation until acknowledged. Pending XP choices are processed afterward. Wallet persistence, pickup types and exact reward probabilities pending.

## Prototype 11 environmental rewards

80 destructible roadside props, 3 HP each. Contact or eligible attacks destroy them; one seeded pickup per destruction; respawn after 45 seconds when player is over 25 units away. Pickups expire after 90 seconds, cap 128. Repair +30 HP; Scrap +5; Cache +25 (currency scaled by Scrap Gain); Salvage Sweep collects all existing XP; Cold Snap freezes ordinary enemies 6s, elites 3.9s, bosses 2.1s; Shockwave deals 100 ordinary / 30 special damage within 35 units; Scrap Rush grants currency per kill for 10s scaled by Fever. Rare pool probability min(35%,12% × Luck), four equally weighted outcomes; other outcomes repair/scrap/cache via thresholds .45/.85. All provisional. Both renderers show props and colored pickup markers. Final art, audio, individual icons and full reward coverage pending.

## Progression pass A
XP cap 400. New drops at capacity accumulate into the farthest existing pickup, conserving raw value. Blue 1–4, green 5–19, red 20+; tier derives from value. XP Gain applied at collection. Piecewise next-level XP: 5 + 10 per level through 20, +13 through 40, +16 thereafter. Milestone bonuses and exact pacing balance pending.

## Prototype 20 milestones
Next-level cost surcharges: level 19 +150 XP, level 39 +300 XP. At levels 20 and 40, newly collected raw XP uses +0.5 additive Growth; no retroactive amplification of banked XP. Global sweep uses same credit function. Fourth choice probability clamp((Luck − 1) × 0.5, 0, 1). Numerical pacing provisional; automated tests cover values and choice count.
