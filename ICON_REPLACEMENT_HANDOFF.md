# Icon Replacement Handoff Document

## Task
Replace the `icons` object in `H:\GitHub\webxr\car-survivors\hud.mjs` (line 13) with the new icons from `C:\Users\mippi\Downloads\hud_gear_icons.mjs`.

## Files
- **Source (new icons)**: `C:\Users\mippi\Downloads\hud_gear_icons.mjs` — 30 weapon icons (`weapon-*`) + 40 equipment icons (`equipment-*`)
- **Target**: `H:\GitHub\webxr\car-survivors\hud.mjs` line 13 — the `const icons={...}` object

## Current State
- `hud.mjs` line 13 contains one massive inline object with ~200+ old icon definitions (mixed weapon/equipment/stage/UI icons)
- The new file has clean, properly prefixed icons matching the new ID scheme:
  - Weapons: `weapon-machine-gun`, `weapon-rocket-pod`, `weapon-shock-coil`, etc. (30 total)
  - Equipment: `equipment-high-caliber-rounds`, `equipment-armor-plating`, etc. (40 total)

## What to Do
1. Read the new icons from `hud_gear_icons.mjs` (lines 2-72)
2. Replace the entire `const icons={...}` on line 13 of `hud.mjs` with the new object
3. **Keep lines 14-49 intact** — they create `stat-*` aliases after the object is created (e.g., `icons["stat-health"] = icons.health;`)
4. Verify syntax: `node --check H:\GitHub\webxr\car-survivors\hud.mjs`

## Important Notes
- The new icons use `weapon-*` and `equipment-*` prefixes exclusively
- The `stat-*` aliases on lines 15-48 reference old icon keys (e.g., `icons.health`, `icons.armor`) — **these old keys must exist in the new object** or the aliases will break
- Check that the new icon object includes keys for: `health`, `armor`, `regen`, `acceleration`, `velocity`, `braking`, `turning`, `grip`, `weight`, `nitro-tank`, `nitro-valve`, `nitro-pump`, `boost-injector`, `starter-motor`, `gun`, `reload`, `amount`, `duration`, `area`, `ram-bumper`, `impact-cage`, `magnet`, `luck`, `growth`, `greed`, `threat`, `density`, `revival`, `reroll`, `skip`, `banish`, `weaponSlots`, `equipmentSlots`, `size`
- If any are missing, add them from the old icons object or create simple fallbacks

## Quick Test
```bash
node --check H:\GitHub\webxr\car-survivors\hud.mjs
```
Should pass with no errors.