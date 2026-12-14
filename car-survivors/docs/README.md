# Wreckoning development checklists

394 initial unchecked delivery targets across 14 registers. This is a working baseline, not an exhaustive item-level catalog. All terminology is native to Wreckoning.

- [stats](./01-stats.md)
- [weapons](./02-weapons.md)
- [passives](./03-passives.md)
- [evolutions](./04-evolutions.md)
- [perks](./05-perks.md)
- [garage](./06-garage.md)
- [enemies](./07-enemies.md)
- [spawns waves](./08-spawns-waves.md)
- [stages](./09-stages.md)
- [vehicles](./10-vehicles.md)
- [pickups rewards](./11-pickups-rewards.md)
- [unlocks progression](./12-unlocks-progression.md)
- [presentation platforms](./13-presentation-platforms.md)
- [content expansion](./14-content-expansion.md)

## Completion rules
- One stable ID per mechanic or content item; never count a family placeholder as item-level coverage.
- Expand each entry into numeric specification, behavior, prerequisites, exceptions and tests before implementation.
- Check only after code, automated tests and applicable browser verification.
- Keep original visual identity, names, art, narrative and ring-specific mechanics.
- Preserve 20 starting / 50 total vehicles and finite Garage progression.
- Track base scope and additional content separately. Full item-level expansion, exact numbers, rank curves and per-minute waves are still outstanding.

## Current quality priorities
[Pass 98 gameplay and presentation audit](./15-quality-audit.md) records the current source baseline, prioritized passes and manual acceptance requirements. Historical checklist rows remain unverified unless their acceptance criteria are met.

## Weapon identity audit
[Weapon-by-weapon identity and alignment](./16-weapon-identity.md) covers all 69 weapons, including proposed lore, current representations and prioritized mismatches.

## Authored road networks
[Migration plan and SVG authoring contract](./17-road-networks.md).

## Development sequence
1. Complete the [authored road network migration (R1–R8)](./17-road-networks.md).
2. Resume the [Enemy Identity milestone (E1–E10)](./18-enemy-identity-roadmap.md). All ten passes remain planned; map navigation work does not replace enemy differentiation.

Weapon milestone manual acceptance and outstanding regression validation remain open.
