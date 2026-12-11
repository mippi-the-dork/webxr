# Stats and combat math

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 01-001 | Durability | maximum health
- [ ] 01-002 | Auto Repair | HP restored per second
- [ ] 01-003 | Armor | flat incoming damage reduction
- [ ] 01-004 | Speed | world movement multiplier
- [ ] 01-005 | Firepower | damage multiplier
- [ ] 01-006 | Area | effect size multiplier
- [ ] 01-007 | Projectile Velocity | projectile speed multiplier
- [ ] 01-008 | Duration | active effect lifetime
- [ ] 01-009 | Amount | extra attack instances
- [ ] 01-010 | Cooldown | activation interval multiplier
- [ ] 01-011 | Luck | favorable random outcome modifier
- [ ] 01-012 | XP Gain | experience multiplier
- [ ] 01-013 | Scrap Gain | currency multiplier
- [ ] 01-014 | Threat | enemy health, speed, quantity and frequency modifier
- [ ] 01-015 | Pickup Radius | collection distance
- [ ] 01-016 | Spare Life | revival count
- [ ] 01-017 | Reroll | refresh level choices
- [ ] 01-018 | Skip | decline level choice
- [ ] 01-019 | Banish | remove item from current run
- [ ] 01-020 | Blacklist | exclude content before run
- [ ] 01-021 | Traffic Density | extra enemies per spawn
- [ ] 01-022 | Disarm | harmless enemy chance
- [ ] 01-023 | Critical chance and damage | weapon-specific
- [ ] 01-024 | Pierce | target count
- [ ] 01-025 | Knockback | impulse and resistance
- [ ] 01-026 | Hit interval | per-target repeat damage gate
- [ ] 01-027 | Damage cap and minimum damage
- [ ] 01-028 | Contact invulnerability
- [ ] 01-029 | Stat stacking, rounding, caps and exceptions
- [ ] 01-030 | Enemy health scaled by player level

For each stat: baseline, units, modifiers, cap, calculation order, affected weapon flags and deterministic tests. Movement converted to world units; presentation must never change stats.
