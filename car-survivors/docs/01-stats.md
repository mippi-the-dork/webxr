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

## Statistical contract 05

Neutral multipliers are 1. Flat stats begin at 0 unless stated. Durability starts at 100, base movement 12 world units/s, pickup radius 3 units, base contact immunity 0.5s. Equipment stat changes add to the neutral multiplier unless explicitly multiplicative. Durability and pickup radius multiply per rank. Cooldown floor is 0.1. Contact hit = max(1, attack damage - armor); one shared invulnerability timer; revival restores 50% durability and grants 2s immunity (provisional). XP retains fractions internally. Threat currently scales enemy HP/speed and spawn interval; population modifiers are outstanding. Damage and projectile rank curves remain provisional. Luck, scrap gain, traffic density and fever are specified but not connected to their full gameplay consumers. No checklist completion claimed.

## Prototype 22 driving stats
Acceleration (30 baseline units/s²), Top Speed (12 baseline units/s before existing Speed bonuses), Braking (46 baseline units/s²), Turning (3.8 baseline rad/s). Each vehicle has a chassis multiplier and optional individual overrides. Speed equipment, garage and vehicle Speed bonuses retain additive behavior before top speed multiplier. No new equipment or garage upgrades yet. Tuning provisional.

## Prototype 24
Relative mass (Outlaw 1.0), independent of visual size. Ram damage proportional to player mass; knockback scales with mass ratio (cap 2.5), speed loss min(55%,22% × enemy/player mass). Chassis-specific base Nitro capacity, efficiency, recharge and boost power bonuses stack with equipment and Garage. All provisional.
