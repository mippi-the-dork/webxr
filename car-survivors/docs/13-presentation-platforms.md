# Presentation, controls and validation

Status: In Progress. Each row is an individual delivery target. Check only after implementation and automated verification; browser presentation also requires manual verification. Values and names are provisional unless locked in the design contract.

- [ ] 13-001 | 45-degree outward-facing 3D camera
- [ ] 13-002 | Top-down 2D renderer
- [ ] 13-003 | Both road boundaries visible at target framing
- [ ] 13-004 | Independent controlled vehicle
- [ ] 13-005 | Keyboard movement direction
- [ ] 13-006 | Click destination and hold steering
- [ ] 13-007 | Touch steering
- [ ] 13-008 | Stationary anchored surrounding AR ring
- [ ] 13-009 | AR aim-to-move and tap movement
- [ ] 13-010 | No artificial physical tracking rotation
- [ ] 13-011 | Shared combat simulation and world-space damage
- [ ] 13-012 | Miniature die-cast vehicles
- [ ] 13-013 | Outer architecture and inner low vegetation
- [ ] 13-014 | Selective tilt-shift with sharp gameplay surface
- [ ] 13-015 | Scalable graphics quality and fallback
- [ ] 13-016 | Weapon attachments and persistent drone models
- [ ] 13-017 | Destruction effects and audio voice budget
- [ ] 13-018 | Performance benchmark with enemy/projectile/pickup counts
- [ ] 13-019 | Mobile portrait and landscape verification
- [ ] 13-020 | Accessibility and readable HUD
- [ ] 13-021 | Deterministic unit tests and browser smoke tests



## Prototype 13 HUD
Dedicated stage clock, progress meter, durability and XP, wreck and Scrap counters, weapon and equipment capacity slots, ranks, advanced markers and timed status text. Slot rendering only rebuilds on inventory changes. Upgrade cards use category, name, next rank and actual rank delta, original SVG symbols; distinct banish and token controls. Responsive compact layout and scrollable reward dialogs. Browser/mobile/keyboard accessibility verification pending; icons provisional. No checklist completion claimed.

## Prototype 14
Vehicle gallery with procedural portraits using shared chassis dimensions; twelve silhouette families cover all fifty vehicles. Selected vehicle detail, readable percentage/flat bonuses, locked progress meters and retained scroll position. Both renderers use the same visual chassis definitions; no gameplay collision changes. Original block geometry remains provisional. Corrected duplicate clock import in Prototype 13 regression suite; new workflow and browser verification pending.

## Prototype 15
3D miniature detail pass: beveled paint and glass, round wheels, hubs, lights, bumpers, contact planes and weapon-dependent mounts. Shared chassis dimensions unchanged. Added bounded instanced detail batches. Browser appearance and device performance not yet verified. Final individual models and tilt-shift pending.

## Prototype 16
Visual-only stage scenery configuration with varied building heights and colors, facades, rooftop fittings, sidewalk bands, vegetation and furniture. Static instancing; deterministic generation separate from run RNG. 2D uses shared building/tree layouts. Soft procedural contact texture. No collisions added. Browser/device validation pending.

## Prototype 21
Dashboard-inspired segmented Durability, XP and Nitro gauges, illuminated equipment indicators and six-digit odometer-style counters. Unlocked vehicles sorted first. 72% vehicle scale; base speed unchanged. Actual browser inspection pending.

## Prototype 32 instrument cluster
Three dashboard gauges replace horizontal HP/XP/Nitro bars. Keep numerical current/max values, player level, ability to hold Nitro on touch, clock/wave at top and existing equipment inventory/rank icons. Wreck and Scrap counters use rolling digit reels, no game-state interpolation. New-run reset and reduced-motion behavior. Responsive portrait/landscape CSS; browser visual validation outstanding. No new art dependencies.

## Prototype 33 vehicle feedback
Cosmetic chassis lean and pitch, steering and wheel rotation, braking lamps, Nitro exhaust and skid smoke. Fixed timestep, shared cosmetic state across render modes, bounded particle count, no gameplay RNG consumption. 2D renders trails and braking lamps; 3D additionally animates chassis and wheel geometry. No permanent skid marks or audio yet. Visual QA pending.

## Prototype 34 combat feedback
Weapon-specific projectile appearance, muzzle flashes, impact sparks, bilateral cleaver sweeps, Tesla/cryo beams, expanding blast rings, support ability colors, enemy warning rings and temporary wreck marks. Shared cosmetic geometry, fixed-step lifetimes and bounded batches. No new assets or gameplay changes. Visual QA pending.

## Prototype 35 audio
Procedural Web Audio synthesis, no external sound assets. Engine pitch follows speed and boost; tire/boost noise, weapon attacks, wrecks, enemy warnings and progression cues. Original repeating bass motif. Independent persistent master, engine, effects, music and mute. Gesture-gated AudioContext, bounded voices and event queue. In-game Audio opens while paused; close leaves pause in effect. Browser listening and mix testing pending.

## Prototype 38 onboarding
Nonmodal contextual prompts in active gameplay, highlighting Nitro and XP gauges when relevant. Steps advance by actual movement, boost time, collected XP and completing an upgrade choice. Hide during pause/menu/reward/upgrade; remember dismissal/completion separately from profile. How to Play enables prompts again. No forced tutorial or changes to encounter schedules. Browser verification pending.

## Prototype 39 Nightfall direction
Soot-black and gunmetal UI, rust/blood accents, bone text, cold XP, amber Nitro. Stormy nighttime environments with muted architecture, wet asphalt, fog, rain and lightning; headlights, warm street lights, weapon/explosion flashes. Prioritize gameplay visibility, bounded light budgets (12 vehicle headlight pairs, 4 street and 4 effect lights), reduced-motion weather suppression. No copied assets. Subsequent passes: ruined architecture, grime, puddles, detailed lights and stage differentiation. Visual QA pending.

## Prototype 40
Headlights derive from chassis fittings with explicit forward axis, tapered fading footprints in both views. Streetlight pool uses nearest real fixture positions. Chassis armor details and multi-part weapon attachments use existing chassis dimensions; emissive energy cores and revised paint materials. No collision or simulation changes. Manual visual review outstanding.

## Prototype 41 surface detail
World-space asphalt UVs, procedural grain and roughness maps, deterministic road-surface patches and player rear-wheel skid segments. Surface marks remain within road boundaries, expire after 24 seconds, bounded to 480 segments. Both rendering modes; cosmetic only. Puddles are stylized wet patches rather than physically reflected scenes. Visual QA pending.

## Prototype 42 vehicle identity
Family-specific armor and mechanical kits, health-driven damage panels and paint wear, 3D engine smoke at low HP. Shared portrait and gameplay chassis geometry. Hover chassis no longer display wheels. Cosmetic only; no structural collision changes. Browser visual QA pending.

## Prototype 43 combat pyrotechnics
Layered hot fire cores, expanding smoke and flying debris using bounded cosmetic particles. Rocket, mine, mortar, enemy bomb and wreck events feed the effect system. Projectile tracers align with velocity; both views support shared particle state. No gameplay RNG, hitbox or damage changes. Manual visual QA pending.
