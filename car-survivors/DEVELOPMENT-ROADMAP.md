# Wreckoning development roadmap

Updated 2026-12-16. Current: G1a, shared upgrade identity and numeric formatting implemented; CI and visual validation pending. All other listed passes planned. 55 passes; combine related work where practical. Update status and validation in the same commit as changes. Main/live game only; no alternate builds. Preserve progression, use targeted tests, avoid unnecessary Actions usage. Performance baseline accepted on user's configuration; see PERFORMANCE-CHECKPOINT.md.

## Agreed design constraints
- Shared cooldown indicator for reload, charge and ordinary cooldown; no distinct reload animation. Flash on activation.
- Upgrade states may coexist; use labels/icons as well as color. Stats rounded for display only, max three decimals.
- XP always awarded on eligible kills; preserve value exactly, relocate outside view, keep crates independent. Salvage Magnet and global XP Magnet affect XP exclusively.
- Bosses remain persistent, may relocate but never retire due to distance. Mark boss and reward direction.
- Authored time-based challenge first. Player power telemetry measures actual capabilities, not automatic proportional counter-scaling. Selective bounded scaling on major threats; no punishment for skill or immediate cancellation of evolution spikes. No automatic weakening after player damage. Respect population caps and XP feedback loops.
- Voluntary Threat Level modifiers provide endgame challenge; names, weights, rewards provisional. Allow late-game domination through mastery and investment.
- Retain previous enemy roadmap within M7/M8/M6/D4/V2/V6; visual/audio identity, telegraphs, formations, composition and regression remain required.

## Phase 1 Readability

| Pass | Status | Scope |
|---|---|---|
| G1 | In progress | Upgrade selection: ranks, new/upgrade, compatibility, requirement and recipe completion, evolved/overclock states, descriptions, three-decimal display; reusable presentation |
| G2 | Planned | Enemy brightness and player red flash/peripheral vignette |
| G3 | Planned | Distinct pickups, smaller dense-glow XP, unique boss crates |
| G4 | Planned | HUD activation/cooldown and evolved/overclock colors |
| G5 | Planned | Boss/crate floating and offscreen markers |
| G6 | Planned | Interface consistency and no accidental text selection (editable inputs exempt) |

## Phase 2 Experience

| Pass | Status | Scope |
|---|---|---|
| X1 | Planned | Audit missing visible XP drops |
| X2 | Planned | Guarantee eligible enemy XP and exact conservation |
| X3 | Planned | Spatial consolidation, tiers, offscreen relocation |
| X4 | Planned | Salvage Magnet radius XP only; ordinary pickups/crates unaffected |
| X5 | Planned | Rare global XP Magnet pickup, XP only |
| X6 | Planned | Economy validation |

## Phase 3 Mechanical identity

| Pass | Status | Scope |
|---|---|---|
| M1 | Planned | Weapon audit |
| M2 | Planned | Firing cycles: machine gun ten volleys then reload, tune capacity/interval/reload; other weapons as appropriate |
| M3 | Planned | Meaningful firing-cycle upgrades |
| M4 | Planned | Evolution recipe audit |
| M5 | Planned | Distinct evolved behavior |
| M6 | Planned | Evolution descriptions, effects, audio, overclock progression |
| M7 | Planned | Enemy silhouettes, specialists, pursuit/interception, formations |
| M8 | Planned | Boss identities, staggered missile volleys, telegraphs |
| M9 | Planned | Longer acceleration, handling, nitro |
| M10 | Planned | Engine audio communicates speed/load/acceleration |
| M11 | Planned | Rain parallax, far/mid/near camera response |

## Phase 4 Difficulty

| Pass | Status | Scope |
|---|---|---|
| D1 | Planned | Audit authored encounters and existing scaling |
| D2 | Planned | Player Power Rating as balancing telemetry first |
| D3 | Planned | Combat pressure telemetry |
| D4 | Planned | Authored map difficulty curves with relief periods |
| D5 | Planned | Selective bounded level scaling for major threats, not common fodder |
| D6 | Planned | Bounded population replenishment |
| D7 | Planned | XP feedback loop balance |
| D8 | Planned | Fresh/mid/full meta profile balance |
| D9 | Planned | Integrated difficulty testing |

## Phase 5 Endgame

| Pass | Status | Scope |
|---|---|---|
| T1 | Planned | Threat Level framework |
| T2 | Planned | Numerical modifiers |
| T3 | Planned | Mechanical modifiers |
| T4 | Planned | Run configuration UI |
| T5 | Planned | Unlocks and achievements |
| T6 | Planned | Rewards and milestones |
| T7 | Planned | Endgame balance |

## Phase 6 UI/UX overhaul

| Pass | Status | Scope |
|---|---|---|
| U1 | Planned | Full interface audit: information hierarchy, text density, interaction cost, game-like visual language, screen inventory |
| U2 | Planned | Shared game UI design system: typography, icons, panels, controls, states, focus, responsive layout |
| U3 | In progress | Advanced contextual tooltips: hover, keyboard focus, touch access, viewport placement, stable interaction, derived stats, recipe requirements, current/result comparisons |
| U4 | Planned | Gameplay HUD: glanceable vehicle dashboard, item icons, ranks, cooldowns, feedback, minimal text |
| U5 | Planned | Upgrade and reward selection: visual comparison, primary decision information always visible, details on demand |
| U6 | Planned | Title, garage, vehicle selection, unlocks, map and run configuration: game-like presentation and navigation |
| U7 | Planned | Item reference, evolution recipes, progression and run results: visual organization and contextual details |
| U8 | Planned | Pause, settings, onboarding, accessibility and input consistency |
| U9 | Planned | Integrated UI/UX review across 2D/3D, desktop/touch, viewport sizes and keyboard navigation |

Primary information must be visible without a tooltip; secondary details on demand; comprehensive reference separate. Do not replace necessary information with ambiguous icons. Use labels, shape and color together. Avoid website-like text-heavy layouts. Begin U1–U3 alongside G1/G4; full screen redesign follows mechanical and run customization work. Preserve existing functionality and progression.

## Phase 7 Validation

| Pass | Status | Scope |
|---|---|---|
| V1 | Planned | Weapon/evolution balance |
| V2 | Planned | Enemy/boss balance |
| V3 | Planned | XP progression pacing |
| V4 | Planned | Vehicle differentiation |
| V5 | Planned | Interface/accessibility |
| V6 | Planned | Performance regression |
| V7 | Planned | Campaign/persistence regression |

## Next actionable task
Inspect current upgrade selection, rank/recipe/overclock data and styles. Implement shared presentation without changing balance, add targeted tests, update G1 status. D1–D3 may begin early; final difficulty balance follows mechanical redesign. No gameplay implementation or validation claimed in this checkpoint.

## G1a implementation checkpoint
Shared pure item presentation helpers, rank transitions, new/upgrade/evolved/overclock/reward classifications, recipe requirement versus recipe completion labels, three-decimal stat display and text-selection protection. Existing recipe filtering and gameplay unchanged. Added regression assertions; CI pending. Next: verify CI, inspect weapon stat comparisons and tooltip infrastructure (U1–U3); G1 remains in progress.

## G1b implementation checkpoint
G1a regression, pacing and browser workflows passed (49933654175, 49933654215, 49933654242). G1b compares actual combat stat builders at current/resulting ranks, including composite components and current equipment bonuses. No inferred DPS or trigger-specific timing. Added regression assertions; CI pending. Next U1–U3 tooltip foundations and compact comparison hierarchy; visual validation outstanding.

## U3a checkpoint
G1b regression and browser smoke passed (49940833925, 49940833989). Shared structured tooltip renderer replaces native/CSS help on upgrade cards, HUD inventory and dashboard. Hover delay, focus, Escape, outside press, scroll/resize and detached-anchor dismissal; viewport-clamped placement. Touch on non-action HUD elements only; dedicated touch detail controls and richer content remain next. Added pure positioning tests; CI and visual/input validation pending. U3 in progress; G1 remains in progress.

## G1c ingredient presentation
Recipe rows reuse item icons and explicitly distinguish current ownership, current rank, required rank, acquisition on selection and completion on selection. Missing ingredients are dimmed/dashed; ready ingredients have a check label. No recipe logic changes. Visual and CI validation pending.

## U3b checkpoint
G1c regression and browser smoke passed (49943606985, 49943606983), covering U3a as well (earlier runs superseded). Upgrade cards retain rank, changed stats, acquisition description and recipe ownership. Redundant weapon rank prose and build context moved into structured help; separate sibling info button supports touch and keyboard without choosing an upgrade. Coarse-pointer target 44px. CI and visual/input testing pending. Next: review compactness, tooltip content and interaction edge cases.

## U3c checkpoint
U3b regression and browser smoke passed (49945329737, 49945329794). Tooltip placement now tries side positions before overlapping anchor; explicit details are pinned, scrollable, dismissible with close/Escape/outside press, with expanded state and focus restoration. Touch HUD tap pins rather than toggling off focus-opened help. Pending CI and direct interaction testing. Transient hover content remains noninteractive and height-limited; long details use explicit controls.

## G1d checkpoint
U3c regression and browser smoke passed (49956681549, 49956681627). Compact wrapping ingredient tiles reuse item icons, ownership markers, current/result rank and requirement. Full status explanations retained in shared tooltip and accessible labels. Added pure state assertions. No recipe or balance changes. CI and visual validation pending.

## G2a checkpoint
G1d regression and browser smoke passed. Presentation-only net HP sampling drives enemy body brightening, player red body tint and peripheral vignette in both modes. 140ms enemy / 260ms player decay, 240ms / 400ms retrigger limits. No combat changes. Net HP sampling may miss damage fully offset by healing within a rendered frame; lethal enemies removed before render do not flash. Added pure tests; CI and visual validation pending.

## U3d live screenshot correction
User screenshots revealed #upgrades button ID selector overriding the smaller info-control class (width, padding, display, margin). Excluded info buttons from full-width rule and explicitly constrained their dimensions/position with scoped selector, including coarse-pointer sizing. Cache version incremented. Pending live visual confirmation; no gameplay changes.

## G1e checkpoint
U3d regression and browser smoke passed (49961329145, 49961329030). Context-specific attack count labels, shorter base interval label, shared aligned equipment/weapon comparison rows, larger ingredient icons. Added label assertions. No gameplay changes. Visual confirmation of U3d and G1e pending. Resume G2b after validation.

## G2b checkpoint
G1e regression and browser smoke passed. Direct damage event counters in weak map cover central enemy damage, player hit after armor/shield checks and eligible ram damage. Existing net-health fallback retained for other paths. Healing/revival within a render frame no longer masks these events. No gameplay state changes. Tests added; CI and live feedback validation pending. Next G3 pickup identity.

## G3a checkpoint
G2b regression, browser smoke and pacing benchmark passed. XP core radius reduced from .22+.07*tier to .13+.045*tier; tighter glow and higher opacity in both renderers. Reward crates gain luminous lid strips in 3D and larger outlined silhouette in 2D. Existing batches reused. No collection or economy changes. Pending CI and visual confirmation. Next G3b distinct regular pickup silhouettes.

G3a follow-up: gold salvage and purple evolution crates now have matching additive ground halos in 3D (one bounded 32-instance batch) and radial glow plus luminous outline in 2D. Visual-only, pending CI and live tuning.

## G3b checkpoint
Distinct pickup geometry and 2D silhouettes for all eight types. Corrected outdated loot component bound for illuminated reward crates; ordinary loot remains bounded at six parts. No economy changes. CI and live visual confirmation pending.

## G4a checkpoint
G3b loot regression passed (49970036957). HUD weapon activation flash and actual timed cooldown shading, distinct overclock/evolved-overclock colors. Composite uses longest fractional remaining cooldown; conditional triggers and fuel show activation only rather than fake progress. No gameplay changes. Pending CI and visual validation; G4b conditional charge/shield audit next.

## G4b checkpoint
G4a CI still running at inspection. Distance and speed charge use actual accumulated charge; revenge combines actual damage threshold and cooldown. Same shading as timed weapons, no fabricated timer. Composite shows greatest remaining fraction. Shield HUD remains existing dedicated indicator; shield slot integration next. Added pure assertions. CI and live testing pending.

## G4c checkpoint
G4b regression/browser/pacing passed. Shield/Aegis slots now show actual remaining charges as pips, next-charge recovery and absorption/depletion/restoration flash. Corrected engine offline comparison from on to running. No gameplay changes. CI/live validation pending. Next G5 boss and crate location markers.

## G5a checkpoint
G4c regression and browser passed. Shared screen-space boss/reward/evolution markers with edge arrows, priority and overlap suppression. Both render modes, no ordinary XP markers. Provisional safe margins and marker sizes; CI and live verification pending. G5b camera-behind and HUD overlap validation next.

## G5b checkpoint
G5a regression/browser passed. Marker bounds follow header/build/footer geometry (clamped on small viewports), overlay below HUD, overlapping markers try nearby positions before suppression, behind-camera projection uses camera-space direction. Added placement assertions. CI/live validation pending; next G6 interface consistency.

## G6 checkpoint
G5b regression/browser passed. Focused consistency pass: remove redundant native slot title assignment, prevent tooltip reopening when closing and restoring focus, dismiss help for hidden anchors including class-driven visibility, reinforce nonselectable game controls while preserving editable fields. Phase 1 implementation complete; live visual/touch verification and G6 CI pending. Next X1 XP conservation audit.
