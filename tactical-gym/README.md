# Tactical Gym

Prototype 01, working title. The purpose is to validate spatial reasoning,
terrain manipulation, and squad synergy, not a complete rogue-lite.

## Play
Open `tactical-gym/` from the launcher. Select a unit, choose an action,
and choose a highlighted target. End phase when finished. Move and Reposition
can be undone until another action/facing/phase is committed. 2D and 3D
share the same simulation. The 2D view is also the no-WebGL fallback.

## Provisional decisions
- 7x7 cardinal grid, one surface/occupant per cell, elevation 0–2.
- Flexible squad phase, 2 individual AP per unit, deterministic damage.
- Bulwark blocks 2 direct frontal damage; shove ignores its shield.
- Shove hits walls/occupants for collision damage, drops for 2 damage per
  level, boundary impact for 3 damage. The world boundary is not lethal.
- Geomancer raises/lowers a mutable cell by one, carrying its occupant.
- Straight firing line checks solid terrain and walls (not other units);
  Manhattan range. Water is a visual/material property for later effects.
- Zero HP removes a unit for this prototype. Enemy elimination wins.
- AI is deterministic, role-based and intentionally not omniscient search.
- Local checkpoint uses webxr-tactical-gym-v1 only. Test scenarios never
  write the saved encounter. No player-facing forward simulation.

## Shared AR
Uses the existing shared/ar contract: NativeProvider, ManagedProvider,
BrowserARView, SurfaceProvider and ImageProvider. It references the same
local Three.js assets as the tracking lab. No foundation code, vendor
code, Scoop Loop code or Scoop Loop save state is modified. Tracking
providers are opt-in and only loaded when the AR chooser opens.
Board is 28 cm wide. Image target is the existing lab target at 15 cm.
Loss disables gameplay input and pauses AI. Surface/native tracking recovery
requires alignment confirmation; image mode is relative to the printed target.
Exiting restores the prior flat/3D mode and retains simulation state.
Physical Android/iOS validation remains required. Experimental providers
are not advertised as verified compatibility.

## Testing
Run `node --test tactical-gym/tests/sim.test.mjs tests/*.test.mjs`.
Browser smoke (Playwright installed separately):
`node tactical-gym/tests/browser-check.mjs`.
Set TACTICAL_CHROMIUM to an executable, TACTICAL_NO_GPU=1 for the
no-WebGL fallback, and TACTICAL_SCREENSHOT to an optional screenshot path.
The browser smoke checks movement, undo, terrain, enemy phase, reload,
fixture isolation, layouts and existing Scoop Loop storage.
In-game Test scenarios: ledge, line of sight, terrain.
The combat log reports actual action outcomes, not predicted sequences.

## Next
Playtest movement, spatial interactions and AP economy. Measure decisions
before building expeditions, complex elemental interactions, final art,
additional classes, tooling or permanent progression. The 3D prototype
uses basic static shapes; animation and combat game feel are not final.

## Prototype 02
Two additional isolated fixtures: **Squad synergy**, with a blocked shooting
line that the Geomancer can open by raising the Ranger's tile, and
**Displacement**, with two enemies in a collision path. Both have direct rule
tests. The UI provides distinct targeting border patterns in 2D, elevation
contrast, legal-target counts, disabled-action explanations and visible
post-action feedback (not future predictions).

Run `node tactical-gym/tests/strategy-audit.mjs` for a bounded comparison of
three deliberately simple automated player policies. Four seeds are used to
vary tie-breaking in each of four encounters. These policies aren't optimal
solvers or substitutes for player observation. In the opening encounter,
damage-only won 3/4, positioning 4/4 and systemic 2/4; none of these policies
used Raise or Lower. In the ridge fixture the systemic policy won 4/4 on
three player actions with all 17 HP retained; damage-only and positioning
won 4/4 on four actions with 11 HP retained. This establishes a useful
synergy test, not a statistically meaningful measurement of difficulty.
The initial encounter layout remains unchanged pending playtesting.
