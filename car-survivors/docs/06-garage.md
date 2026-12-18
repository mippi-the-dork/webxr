# Permanent garage upgrades

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 06-001 | Firepower | 5 ranks, +5% each
- [ ] 06-002 | Armor | 3 ranks, +1 each
- [ ] 06-003 | Durability | 3 ranks, +10% each
- [ ] 06-004 | Auto Repair | 5 ranks, +0.1 HP/s each
- [ ] 06-005 | Cooldown | 2 ranks, -2.5% each
- [ ] 06-006 | Area | 2 ranks, +5% each
- [ ] 06-007 | Projectile Velocity | 2 ranks, +10% each
- [ ] 06-008 | Duration | 2 ranks, +15% each
- [ ] 06-009 | Amount | 1 rank, +1
- [ ] 06-010 | Speed | 2 ranks, +5% each
- [ ] 06-011 | Pickup Radius | 2 ranks, +25% each
- [ ] 06-012 | Luck | 3 ranks, +10% each
- [ ] 06-013 | XP Gain | 5 ranks, +3% each
- [ ] 06-014 | Scrap Gain | 5 ranks, +10% each
- [ ] 06-015 | Threat | 5 ranks, +10% each
- [ ] 06-016 | Spare Life | 1 rank, +1
- [ ] 06-017 | Reroll | 5 ranks, +2 each
- [ ] 06-018 | Skip | 5 ranks, +2 each
- [ ] 06-019 | Banish | 5 ranks, +2 each
- [ ] 06-020 | Blacklist capacity | tiered unlocks and ranks
- [ ] 06-021 | Traffic Density | additional enemy spawn count
- [ ] 06-022 | Disarm | harmless enemies
- [ ] 06-023 | Upgrade price curve and purchase order
- [ ] 06-024 | Refund all and individual toggle behavior
- [ ] 06-025 | Versioned persistent wallet and transactional purchases
- [ ] 06-026 | Finite ceilings; no infinite permanent character stat purchases

Numbers are provisional conversion targets, not verified balances.

## Inventory slots (implemented)

Every profile starts with 4 weapon slots and 4 equipment slots. Two independent Garage tracks each have 4 ranks (+1 slot per rank, up to 8+8):

- **Weapon Rack** — gated by lifetime wrecks: 500 / 2,000 / 5,000 / 10,000. Costs 400 / 800 / 1,200 / 1,600 Scrap.
- **Equipment Rack** — gated by highest run level: 10 / 20 / 30 / 40. Costs 400 / 800 / 1,200 / 1,600 Scrap.

Both tracks are refunded by Refund all, apply to the next run, and are not stat bonuses. Single Weapon mode keeps its 1 weapon slot regardless of purchased capacity; equipment slots still apply. Values live in `SLOT_PROGRESSION` in `tuning.mjs`.

## Prototype 09
20 finite upgrade definitions with per-rank pricing (base price × next rank), exact refunds, individual enable/disable, versioned local profile and next-run application. Reroll, Skip and Banish have run-local consumable counters. Blacklist and Disarm pending. Run settlement awards crate Scrap plus floor-scaled kill/time/victory rewards; no duplicate settlement per run. Local storage only; no active-run persistence or cloud synchronization. Values provisional. See profile.mjs for actual catalog.
