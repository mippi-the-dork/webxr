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

## Pricing (implemented)

All Garage costs are double their original values: the 32 stat upgrades use doubled base prices (e.g. Firepower 200/400/600/800/1,000; Amount 1,000), and the eight slot purchases use the doubled 800/1,600/2,400/3,200 progression per tier. Refund all returns the same doubled amounts.

## Inventory slots (implemented)

Every profile starts with 4 weapon slots and 4 equipment slots. Eight separate Garage purchases (four per track) each add one slot, up to 8+8. Each tier has its own unlock condition and price:

- **Weapon Rack I–IV** - gated by lifetime wrecks ("total wrecks 0/1,000" style progress): 1,000 / 4,000 / 10,000 / 20,000. Prices 800 / 1,600 / 2,400 / 3,200 Scrap.
- **Equipment Rack I–IV** - gated by highest run level: 20 / 40 / 60 / 80. Prices 800 / 1,600 / 2,400 / 3,200 Scrap.

All eight are refunded by Refund all, apply to the next run, and are not stat bonuses. Single Weapon mode keeps its 1 weapon slot regardless of purchased capacity; equipment slots still apply. Values live in `SLOT_PROGRESSION` in `tuning.mjs`. Legacy saves with `weaponSlots`/`equipmentSlots` track ranks migrate to the equivalent tier purchases.

## Prototype 09
20 finite upgrade definitions with per-rank pricing (base price × next rank), exact refunds, individual enable/disable, versioned local profile and next-run application. Reroll, Skip and Banish have run-local consumable counters. Blacklist and Disarm pending. Run settlement awards crate Scrap plus floor-scaled kill/time/victory rewards; no duplicate settlement per run. Local storage only; no active-run persistence or cloud synchronization. Values provisional. See profile.mjs for actual catalog.
