# Wreckoning development roadmap

Current priority: game feel and frequent player interactions first. The P1–P14 sequence below supersedes the older phase ordering, not its outstanding scope. Main/live game only; preserve progression, targeted tests, avoid unnecessary Actions usage. Performance baseline accepted; see PERFORMANCE-CHECKPOINT.md. Update status and validation in the same commit as changes.

## Player experience delivery order

| Pass | Focus | Status |
|---|---|---|
| P1 | Driving feel, handling, engine audio | Initial implementation; live tuning pending |
| P2 | Ramming, collisions, destruction feedback | Implemented and focused tests passed; live feel pending |
| P3 | Weapon firing behavior, animation, VFX and audio | Initial base identity and feedback pass implemented; live polish pending |
| P4 | Enemy intelligence and combat reactions | Road-aware charge decisions and post-charge recovery implemented; live tuning pending |
| P5 | Bosses, specialists and encounter composition | Boss identity implemented; full encounter effectiveness pending |
| P6 | Environmental atmosphere and weather | Rain parallax, movement, audio and visual atmosphere remain |
| P7 | Radiation objectives and battlefield interactions | Radiation implemented on all six maps; live navigation and presentation pending |
| P8 | Reward reveals and progression feedback | Automotive crate reels, evolution/reward feedback and result presentation |
| P9 | Gameplay HUD and interface polish | Contextual tooltips and upgrade cards implemented; HUD and shared UI polish |
| P10 | Garage and permanent progression | 4+4 starting slots, independent expansion to 8+8, prices and catalog |
| P11 | Full-run difficulty and economy tuning | Authored pressure curves, telemetry, XP and Scrap pacing across meta profiles |
| P12 | Front-end overhaul | Main menu, garage, vehicle/stage selection, reference, settings |
| P13 | Content expansion | Battlefield variety and additional authored content |
| P14 | Threat Levels and endless overtime | Voluntary modifiers, unlocks, rewards, continued runs and records |

Validation is continuous: focused mechanical tests, live 2D/3D feedback, browser/mobile, performance and save integrity. Existing hidden QA menus support this work. Do not repeat completed mechanical transformations solely because historical checkpoints below described them as pending.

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
| G1 | Implemented; follow-ups below | Upgrade selection: ranks, new/upgrade, compatibility, requirement and recipe completion, evolved/overclock states, descriptions, three-decimal display; reusable presentation |
| G2 | Implemented; follow-ups below | Enemy brightness and player red flash/peripheral vignette |
| G3 | Implemented; follow-ups below | Distinct pickups, smaller dense-glow XP, unique boss crates |
| G4 | Implemented; follow-ups below | HUD activation/cooldown and evolved/overclock colors |
| G5 | Implemented; follow-ups below | Boss/crate floating and offscreen markers |
| G6 | Implemented; follow-ups below | Interface consistency and no accidental text selection (editable inputs exempt) |
| G7 / G7b | Implemented; focused regression passed; browser pending | Responsive upgrade selection, rank badges, distinct overclock states across cards/HUD/report |

## Phase 2 Experience

| Pass | Status | Scope |
|---|---|---|
| X1 | Complete | Audit missing visible XP drops |
| X2 | Implemented; XP-specific tests passed | Guarantee eligible enemy XP and exact conservation |
| X3 | Capacity consolidation tested; live visuals/relocation review pending | Spatial consolidation, tiers, offscreen relocation |
| X4 | Implemented; regression passed | Salvage Magnet radius XP only; ordinary pickups/crates unaffected |
| X5 | Implemented; regression passed; live presentation check pending | Rare global XP Magnet pickup, XP only |
| X6 | Focused regression passed; live pacing review V3 | Economy validation |

## Phase 3 Mechanical identity

| Pass | Status | Scope |
|---|---|---|
| M1 | Complete: 30 base weapons audited | Weapon audit |
| M2 | Machine Gun firing cycle implemented; remaining weapons planned | Firing cycles: machine gun ten volleys then reload, tune capacity/interval/reload; other weapons as appropriate |
| M3 | Machine Gun capacity and reload ranks implemented; remaining weapons planned | Meaningful firing-cycle upgrades |
| M4 | Complete audit: 39 recipes; M4a crate contract implemented and tested | Evolution recipe audit |
| M5 | All 39 transformations implemented; focused arsenal tests passed | Distinct evolved behavior |
| M6 | All 39 mechanic-specific profiles implemented; dedicated effects/audio and live presentation remain | Evolution descriptions, effects, audio, overclock progression |
| M7 | Implemented; focused tests passed; live tuning pending | Enemy silhouettes, specialists, pursuit/interception, formations |
| M8 | Implemented; focused tests passed; live tuning pending | Boss identities, staggered missile volleys, telegraphs |
| M9 | Relative-mass ramming and P1 driving curves implemented; live tuning pending | Longer acceleration, handling, nitro |
| M10 | P1 virtual RPM/load implemented; live audio and saturation review pending | Engine audio communicates speed/load/acceleration |
| M11 | Planned | Rain parallax, far/mid/near camera response |

## Phase 4 Difficulty

| Pass | Status | Scope |
|---|---|---|
| D1 | Initial matched opening pressure benchmark completed; full-duration audit pending | Audit authored encounters and existing scaling |
| D2 | Planned | Player Power Rating as balancing telemetry first |
| D3 | Enemy damage attribution implemented; broader pressure telemetry planned | Combat pressure telemetry |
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
| U3 | U3e implemented; browser pending | Advanced contextual tooltips: hover, keyboard focus, touch access, viewport placement, stable interaction, derived stats, recipe requirements, current/result comparisons |
| U4 | Planned | Gameplay HUD: glanceable vehicle dashboard, item icons, ranks, cooldowns, feedback, minimal text |
| U5 | U5a implemented; U5b reward reveal planned | Upgrade and reward selection: visual comparison, primary decision information always visible, details on demand |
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
P4: enemy intelligence and combat reactions. Review pursuit versus interception, specialist state readability, obstacle/junction behavior, formations and close traffic; improve player-facing reactions without undoing current speed, durability or damage tuning. Continue live P1–P3 playtest and audiovisual verification. Full-duration difficulty, XP/live presentation and browser acceptance remain outstanding.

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


## December 17 playtest expansion (planned, not implemented)
Gridlock Standard, Formula Car: 30:00, level 105, 71,143 wrecks, 48,347 Scrap, 146,732 XP, 414 damage taken, 99% moving, zero rams, six evolutions. Diagnostic snapshots 59.7 FPS, P99 17 ms, XP 400, audio 12/12 voices, >23k drops, >12k steals, >7k evictions. One run, not controlled balance evidence.

| ID | Phase | Acceptance scope |
|---|---|---|
| G7/U5a | Early usability | User wireframe: icon with resulting rank badge bottom-right, classification and name beside icon, info control top-right, description then stats below. Desktop three choices side by side, four 2x2; mobile vertical. Reroll/skip/banish bottom action bar; no horizontal scrollbar, avoid desktop scrolling where feasible; preserve keyboard/touch and all actions. Banish selection mode proposed. |
| U3e | Early usability | Evolution tooltip uses actual result and ingredient icons, ownership/current/result/required rank, multiple recipes; prefer cursor-relative mouse placement with viewport containment; overlap of other choices acceptable; anchor-relative keyboard/touch, stable reading. |
| G7b | Early usability | Saturated orange overclock, distinct evolved-overclock magenta, text/icon/shape cues; consistent HUD/card/result identities. |
| X3b | XP | White-hot pellet core, saturated edge, compact intense additive halo, no actual lights; 2D/3D. |
| X5a | XP | Global XP magnet visibly attracts all map XP rapidly for brief event; exact value conserved including overflow, credit on arrival, bounded visual streams and aggregated sound. |
| X5b | Pickups | Freeze and blast expanding visual waves from pickup origin, match actual effect range, no extra collision simulation. |
| M2a | Weapons | Rail Lance moving forward energy chevron, slower than bullets faster than player; damage, size, speed, pierce, interval/lifetime upgrades. |
| M2b | Weapons | Burning Fuel Trails charges by distance then active period, stronger DoT; recharge after active period, no permanent uptime by default. |
| M2c | Weapons | Sentry Turret shorter duration, rapid concentrated fire. |
| M5a | Evolutions | Dead Rail larger chevron follows road in direction of travel at launch; deterministic junction behavior. |
| M5b | Evolutions | Buckshot Storm three rotating barrels fire simultaneously, straight projectiles form spiral; overclock fourth/fifth barrel candidates, rotation/fire rate/damage. |
| M5c | Evolutions | Furnace Trails renamed Fire Bird, distance charge then active moving outward-expanding fire wake; preserve existing stable item ID/save compatibility. |
| M5d | Evolutions | Gun Nest renamed War Convoy (proposed display name; preserve stable ID), miniature invulnerable allied turret vehicles stay near player, expire with explosion, lightweight road movement. |
| M5e | Evolutions | Demolition Rain carrier rocket separates into guided submunitions with staggered impact explosions. |
| M7a | Enemies | Rear 180-degree pursuit catch-up ramps 2–3 seconds, capped provisional player normal top speed without slowing faster enemies, gradual decay/angular transition, reset relocation; respect freeze/telegraphs and handling. Validate pressure and fairness. |
| M10a | Audio | Audit voice saturation, repeated-event aggregation, priority, cache eviction; avoid blind voice-cap increase. |
| D8a | Meta | Start 4 weapon + 4 equipment slots; achievement-gated garage purchases unlock up to 8+8 independently. Preserve purchased content; audit all slot limits, HUD, upgrade filters, saves and benchmarks. |
| D8b | Meta | Double existing garage prices, expand achievement-gated purchase catalog, audit Scrap income and costs. Additional reroll/skip/banish purchases candidates only. |
| M4a | Implemented; regression passed | Purple crate guarantees at least one actual base-to-evolution transformation, may contain multiple; random eligible evolution, no player choice. Normal evolved rank upgrade not purple criterion. Resolve eligible outcomes transactionally; avoid invalid/duplicate rewards and stale purple promises; preserve exact grants. |
| U5b | Rewards | Automotive odometer reel reveal using actual item icons, possible eligible rewards, sequential left-to-right stops, final icons with full hover/focus/touch help. Results determined before animation, skip/reduced-motion support; no duplicate grants. |
| U7a | Results | Combine Overview and Rewards, rewards first, retain driving stats, Combat and Build tabs, item icons and classifications. |
| T8 | Endgame | At normal map victory offer continue same run into escalating endless overtime, retain build/state, record standard victory once, settle rewards without duplication, track overtime records separately, progressively rising authored challenge. Preserve retry/menu. |
| V8 | Validation | Repeat fresh/partial/full meta runs, rear pursuit, weapon identities, XP conservation, crate guarantees, 4–8 slots, migration, overtime settlement, desktop/mobile layout, audio/performance. |

Order: X1–X6 economy first; early G7/U3e/U5a usability correction can be grouped separately; M2/M5/M7 mechanics and M4a reward logic before final reward presentation; D8 slot architecture before final difficulty tuning; T8 after authored difficulty foundation; U5b/U7a after reward/overtime contracts. All numeric tuning, colors, proposed additional purchases and animation details provisional unless explicitly specified. No gameplay changes in this roadmap-only pass.

## December 17 playtest clarification
- Zero successful rams occurred despite attempts. M9a: remove relative size eligibility restriction; all vehicle sizes may ram all enemies subject to other requirements. Relative mass modifies damage and knockback continuously (smaller targets take more, larger less); retain Nitro requirement provisionally, audit minimum impact speed, angle, contact detection, retaliation and telemetry. No arbitrary size-based failure. Test light/heavy player against light/heavy/boss targets, actual successful contact, no duplicate hits. Exact formula and caps provisional.
- U3e: tooltip overlap is acceptable, not a defect; prefer mouse-relative placement, viewport containment, stable reading, keyboard/touch anchor fallback. Keep icon-based evolution recipes.
- M5d: rename Gun Nest to War Convoy (proposed), preserve stable item ID and discovery/save compatibility.
- M4/M5 mandatory ALL-evolution audit: inventory every evolution, compare base mechanics and evolved mechanics, identify stat-only or near-identical upgrades, define distinct behavior and tactical role for each before implementation. Every evolution must introduce a meaningful qualitative change in firing pattern, movement, targeting, activation cycle, spatial coverage, interaction or other gameplay behavior; numerical improvements alone do not qualify. Preserve recognizable relationship to ingredients; overclock may deepen evolved mechanics. Document base/evolved behavior, intended use, upgrade axes, visual/audio identity, edge cases and tests for every recipe. Existing five redesigns establish the standard, not the full scope. No gameplay changes in this clarification.

## X1 checkpoint: XP economy source audit
Confirmed xp.mjs XP_CAP=400, local merge only at >=120 drops within 1.5 units and not attracted; cap overflow adds value to farthest orb from player, regardless of death position or attraction. Three tiers at 5/20, no XP relocation in xp.mjs. dropReward calls dropXP on every processed death (e.xp||1); rawDropped increments before merge/overflow, creditXP tracks rawCollected and creditedXP. collectXP retains attraction and credits on arrival within 1.1. Vacuum immediately credits all ground value and clears drops. tickPickups uses build.magnet and collectCrates uses max(2,build.magnet), violating XP-only equipment intent. Source inspection confirms spatial disconnect, not demonstrated numerical loss. Next X2: regression fixtures for cap saturation, local merge, attracted orbs, ordinary and vacuum collection, exact raw ledger; then replace farthest-orb overflow with bounded spatial consolidation that preserves new death locality. X3: tiers/relocation/white-hot visual identity. X4 fixed non-XP collection radii. X5 visible global attraction and pickup waves. Audit director retirement separately from eligible deaths. No gameplay changes in X1; no new test execution.

## X2 checkpoint
Replace farthest-orb overflow with remote donor consolidation into nearest non-attracted neighbor, reusing donor slot at fresh death. Two linear scans, cap unchanged. All/nearly-all attracted fallback merges into nearest existing orb without changing trajectories. Added saturation, locality, attraction and collection ledger fixtures. Recovered the unpublished X2 changes on top of the intervening Tectonic Tactics commits. Local XP-specific regression passed with 2,000 distinct post-cap drops, exact conservation checked after each drop, protected attraction, all/nearly-all attracted fallbacks, ordinary and vacuum collection. Changed modules pass syntax checks. Remote donor visibility not yet guaranteed; X3 will address offscreen selection and tiers. Broader regression and deployment verification pending.

## X3/X4 checkpoint
Viewport projection with padded visibility, fallback radius, remote consolidation and white-hot XP cores implemented. X4 fixes ordinary supply and reward crate collection at the original unupgraded radius of 3; XP attraction retains build.magnet. Added supply isolation regression. Full execution and visual/performance verification pending. X5 global attraction remains planned.

## X5 checkpoint
Global XP Magnet marks existing XP for accelerated attraction, with credit on arrival and no supply/crate attraction. Existing vacuum ID retained. Initial speed floor 60 units/sec and distance-proportional speed; tuning and full regression pending. New drops after activation use ordinary attraction.


## X6 / X5b / M9a checkpoint
Focused automated XP regression passed: 2,000 post-cap drops, raw ledger after each drop, all/nearly-all attracted saturation, preservation of visible orbs using camera classification, moving-target global collection with a late ordinary drop, growth and milestone accounting, actual crate/supply isolation, sequential level choices with XP carryover. Capacity remains 400; if no two stationary offscreen orbs are available, closest-orb fallback preserves value and trajectories at the cost of exact death locality. Proactive relocation of accumulated XP below capacity and on-device appearance/pacing are not validated by these fixtures. Existing reward audio aggregates XP collections and rate-limits the pickup cue (0.15 seconds); global activation plays its own cue. Freeze and shockwave use the shared bounded cosmetic ring batch in 2D and 3D, expanding from actual pickup coordinates. Freeze keeps global targeting and sweeps to the furthest affected enemy; shockwave damage and ring both use the 35-unit pickup-centered radius, damage applied immediately. No added wave collision simulation.

M9a: Removed relative nominal-size eligibility entirely. Boost, 6 units/sec speed, frontal dot >0.55 and 0.65-second per-target cooldown retained. Existing damage scales by player mass times clamp(sqrt(player mass / enemy mass), 0.35, 2.5); knockback and speed loss retain relative mass scaling. Existing enemy ram resistance retained. Added boost-only oriented chassis overlap detection beyond legacy nominal-radius contacts; ordinary contact damage radius unchanged. Focused tests cover light/heavy/boss targets, equal mass, bounds, front/rear, off-axis, low speed, no boost, cooldown, telemetry and production-step light vehicle versus heavy truck. Numeric tuning provisional; no live playtest yet.


## G7 / G7b / U3e / U5a checkpoint
Selection now uses a dedicated responsive renderer: three cards side by side on desktop, four in a 2×2 grid, single-column below 821 px. Rank badge on the item icon, classification/name adjacent, info button separate, description and up to four stat rows below. Additional stat rows and all relevant recipe paths remain available in details; the card shows highest-priority contextual recipe and the additional path count. Fixed action bar remains available when the card grid scrolls. Reroll, skip and banish preserve existing gameplay rules/token counts. Banish is deliberate selection mode, cancellable with the same button or Escape; repair cannot be banished. Stable mouse-relative hover/pinned tooltips, anchor-relative keyboard/touch, viewport containment, icons for results/ingredients, current→result/required rank, ownership/completion state, scrollable pinned details. Oversized lists require pinned details for scrolling. Saturated orange overclock and magenta evolved-overclock consistently indicated on cards, HUD and final build chips, with rank/classification text and shared item icons.
Local gameplay assertion subset, focused DOM contract for action wiring and token consumption, cursor/anchor geometry, rank badges, recipe coverage, report classification and changed-module syntax checks passed. Local Chromium binary missing and cloud browser could not access local server; added six real-browser integration cases to existing browser suite (1280×720 three/four, 1024×600 four, 390×844 four, 320×568 three and 844×390 four). Visual/browser CI and live verification pending. No combat, balance, reward or progression rules changed.


## M1 / M4 / M2–M6 first implementation checkpoint
[Weapon and evolution audit](WEAPON-EVOLUTION-AUDIT.md) records 30 base identities and all 39 evolution recipes with exact prerequisites, previous mechanics, proposed transformation, tactical role, rank/overclock axes, visual/audio intent and acceptance tests. Baseline: 29 single evolutions numeric/lineage-only, 2 added flat healing, 8 composite independent attack bundles. Implementation now begins replacing those inherited handlers with qualitative behavior; all other proposals provisional.

Machine Gun: 10 volleys at rank 1, 1.1-second base reload; ranks add magazine capacity (up to 14), shorter reload (0.8s base max), and existing damage/count/interval/penetration. Rate equipment affects both intervals and reload; overclock shortens reload. Empty aim or full projectile pool does not spend a volley. Shared HUD recovery interval shows the reload without dedicated overlay. Reload clack uses existing procedural audio. Bulletstorm retains aimed continuous piercing fire without magazine; first enemy impact creates two divergent, non-recursive reduced-damage fragments, same source attribution and existing 1,000-shot cap. Fragment damage fraction 40% at rank 1, increases at each rank/overclock. Split cue aggregated once per simulation tick. Buckshot Storm has three continuously rotating barrels firing three straight pellets per barrel at rank 1; amount adds pellets per barrel. No target requirement, rotor direction changes over time rather than curving existing bullets. Rotation increases with rank; overclock ranks 2 and 4 add fourth/fifth barrels. Shared mounted geometry and muzzle origins, existing advanced scatter audio. Updated stat previews and rank descriptions. All values provisional.

Focused gameplay assertion subset, 36 persisted campaign stage/mode progression contracts, audio registry/catalog and weapon cue tests, syntax checks and new arsenal coverage/weapon cycle tests passed. No actual 2D/3D visual or audio playback verification, no full performance/balance playtest. Remaining evolution and composite behaviors, crate guarantees, and Fire Bird/War Convoy names remain planned.

## M5/M6 checkpoint: first six evolved identities
Bulletstorm and Buckshot Storm retain their split-projectile and rotating-barrel transformations; Demolition Rain deploys staggered guided clusters, Fire Bird leaves expanding drifting wake patches, Dead Rail follows the authored graph at finite speed, and War Convoy deploys mobile interceptor escorts. Dead Rail chooses the most forward non-returning edge at each junction, with deterministic ties, a finite travel budget, and shared chevron hit/presentation geometry. Half-width increases from 2.2 to 3.45 units and speed from 24 to 29 units/sec by rank 6, plus overclock growth. War Convoy allocates distinct live slots, uses swept movement and clearance checks, and separates turret aim from chassis steering; constrained spawn positions can reduce the number deployed. Friendly rings remain on both stationary and mobile sentries. Component attacks carry their original mechanical identity but retain equipped composite attribution, not a new composite design. Fire Bird stops drifting on reaching the road boundary. Demolition Rain will wait for a target within 24 units. Existing audio assets are pitched distinctly for each of these evolved identities; dedicated sound assets and on-device checks still pending. Rail Lance remains a straight instantaneous attack pending the separate base-weapon pass.

Focused evolved behavior and weapon cycle regressions cover junction selection, finite range, hit deduplication, visible chevrons, escort placement/independent aim, cap/expiration, guided cluster tracking and wake movement. Remaining evolution transformations follow the audit; do not mark the other 33 recipes complete based on this checkpoint.

## QA tooling (planned, not implemented)
- In-run cheat menu: hold the gameplay Menu button for 10 seconds without triggering ordinary Menu activation; release early to use normal Menu. Provide controls for elapsed level time, player level, XP, individual owned weapon/equipment ranks and inventory, health/Nitro/resources and appropriate test encounter state.
- Separate front-end cheat menu: use a deliberate hidden gesture (exact button TBD), edit campaign completion, mode/stage unlocks, achievements, garage upgrades, scrap, vehicle ownership and item discoveries. Include explicit reset and confirmation for destructive changes.
- Apply changes through the ordinary state/profile mutation and refresh paths: recalculate player stats, validate inventory, reconcile director milestones, update HUD/unlocks and persist normally. Time edits need a defined encounter reconciliation policy to prevent duplicate or skipped event bookkeeping.
- No hidden cheated-run flag, different difficulty, achievement/reward restrictions, alternate save behavior, or altered simulation rules. The resulting state should produce the same player experience as reaching that state naturally. Only explicitly edited values change; tests compare equivalent ordinary and edited states, including persistence and settlement.

## M5/M6 checkpoint: group 2
Rail Lance now travels straight ahead as a narrow piercing chevron, stopping on road contact rather than steering; Dead Rail remains road-following. Five further evolution identities are live in source: Inferno Rockets (remote growing incendiary patches reuse nonstacking burn ledger), Reactor Ricochet (finite per-round wall-contact discharge budget, each zone damages each entrant once), Minefield (visible links between nearby armed mines, staggered propagation, no rearming or repeated detonation), Shock Front (finite expanding impulse ring, shared hit ledger per wave), Chain Storm (first struck enemy forks into round-robin independent paths with common total hit budget). Rank/overclock axes are in the shared stat builder and upgrade preview. Existing audio assets receive distinct pitch tuning. Initial values provisional; Shock Front currently improves speed and impulse rather than adding a second ring; Reactor discharge is a stationary electric zone, not a secondary projectile. Eleven of 39 evolved identities implemented; remaining 28 require mechanical transformation, including all coordinated composite-specific behaviors. Add group-2 tests to existing regression entrypoint. Live playtest and art/audio verification remain pending.

## M5/M6 checkpoint: group 3
Eight identities implemented or corrected in this batch (19 of 39 total, 20 outstanding including all eight composite-specific transformations): Life Circuit stores actual damage-derived repair reserve; Bloodsteel charges on kills and returns a traveling repair blade; Fortune Cutter tags per blade outbound and pays at most one scrap per tagged live target per volley on return, with a volley cap; Thunder Grid creates bounded persistent nodes and deduplicated electrical corridor damage; Black Thunder chills and shatters entrants to its linked network, with a shatter recovery window; Absolute Zero leaves cold corridors with per-target frost recovery windows rather than indefinitely refreshing radial stasis; Drone Fortress intercepts swept boss volley projectiles with per-drone recharge and retains its knockback; Aegis reacts to actual shield charges spent, counterpulses and forms a short directional barrier that absorbs one matching subsequent hit without spending a shield charge. Existing IDs retained. Direct scrap grant is intentionally not scaled by greed; healing, node, corridor, intercept and barrier values are provisional.
Focused coverage includes actual damage conversion, charged sweep payout arriving at the player, no empty healing, final shield charge counterpulse and barrier follow-up, outbound/return scrap dedup, link overlap dedup and expiry/caps, shatter, frost recovery, and swept projectile interception/recharge. Existing effects and audio are reused; dedicated asset work and live balance/presentation testing remain pending. Cold corridors currently apply immediate stasis on eligible contact, not escalating exposure. Composite-specific mechanics remain a separate pass.

## M5/M6 checkpoint: group 4
Six additional individual evolutions implemented (25 of 39 total, six individual and eight composite redesigns remain). Rear Reaper plants movement/spacing-gated rearward delayed volleys with frozen heading and a 24-emitter cap; Nitro Wrath charges while boosting and spends charge only on a successful damaging ram, discharging beyond the impact (direct evolution; Redline retains its previous component arc pending composite redesign); Chain Gang links targets to a moving lead vehicle pulled toward the player, retaining bounded/expiring groups and detaching dead or displaced members; Black Ice lays road-constrained strips, cures after a delay and slips each vehicle once per strip with a shared recovery window and damage deduplication; Iron Curtain fires simultaneous paired broadside streams with finite volley count and reset downtime; Hellhound Swarm distributes reservations across live targets, retargeting when a target is lost, with bounded retarget budget and deterministic reuse when missiles outnumber enemies. All have rank/overclock axes and updated stat labels/descriptions. Existing procedural effects and distinct pitch tuning reused. Ice is represented by shared ground-strip effects, not ordinary oil discs; actual slip uses swept road displacement. Values provisional; live presentation, skid sound, target lock presentation and balance require further polish. All existing IDs retained.

## M5/M6 checkpoint: group 5
All 31 individual evolution identities now have distinct runtime transformations (31 of 39 total); eight composite-specific designs remain. Asphalt Reaper distance charge launches finite ground discs using the authored road wave traversal with round contact and per-disc hit ledger; rank expands travel/width and overclock adds staggered discs. Overcharge creates a speed-maintained expanding discharge, pulses at a fixed cadence and collapses below the minimum speed; no recharge during an active field. Payback receives actual post-armor HP damage through the normal hit path, not shield blocks, stores bounded debt and releases a directional bolt at the recorded living attacker or nearest fallback near the damage origin after a delay; boss volley owner attribution is retained without changing directional shield geometry. Mass Extinction seeds weaker marks after a detonation only on living unmarked neighbors, sharing a finite propagation budget and decreasing generation count. Singularity moves a bounded magnetic anchor using road sweeps, draws enemies together using resistible impulses and damages once at collapse. Sunburst schedules finite alternating slow wide flares and fast piercing sparks; each wave uses the current vehicle origin and the original sequence phase, with distinct projectile shapes/trails. Rank and overclock axes, tooltips, existing assets and audio pitch tuning updated. Tuning remains provisional. Dedicated visual/audio playback, live balance and full road-performance testing pending. Composite-specific coordinated behavior is still next, not counted as complete.

## M5/M6 checkpoint: coordinated composite arsenal

All 39 evolution identities now have dedicated runtime transformations. The eight composites no longer dispatch parallel ingredient attacks: Road Hammer stores distance-built impacts for Nitro-triggered road-constrained fronts; Crosswind pairs side volleys that pull struck targets toward a rear convergence; Kill Switch consumes owned marks only through chain contact; Siege Engine designates with mobile escorts, then authorizes limited escort fire after timed artillery impact; Event Horizon gathers and snapshots living in-zone marks for one collapse; Redline requires cruise, boost and a successful damaging ram before a speed-maintained frontal discharge; Afterburn ignites newly laid road strips into bounded outward-drifting fire, leaving cooled slippery segments; Final Verdict sequences designation, gathering, artillery and staggered mark collapses, with sequential additional zones under overclock. Existing recipes, IDs, inventory slots and component mount models are retained.

Composite rank and overclock profiles now drive actual attacks, equipment compatibility, upgrade previews and descriptions. Existing procedural effects, composite audio signatures and pitch tuning provide phase feedback; Redline displays phase-dependent charge colors. Artillery uses timed designated impacts rather than a new shell model. Mark ownership and one-time consumption, cycle and charge bounds, escort authorization, successful ram gating, strip ignition/expiry, sequential zone budgets and recipe compatibility are covered by regression tests. Gameplay assertion subset and focused combat, progression, audio and UI tests passed. Tuning, on-device audiovisual review and full performance/balance playtest remain outstanding.

## M4a / V6 checkpoint: arsenal integration and evolution reward integrity

All 39 recipes now resolve through actual crates. At the existing five-minute drop eligibility gate, a crate is purple only while an evolution is available; its classification is refreshed after inventory progression or consumption. The entire crate resolves through seeded random eligible recipes, re-evaluating after each grant. All 1/3/5 grants are preserved; remaining slots provide owned upgrades or Scrap. No player selection or stale purple promise. Evolution history and attribution remain intact.

Added a deterministic controlled combat exercise (`node arsenal-benchmark.mjs`, JSON lines) and automated integration suite for all 69 weapons at entry, maximum normal and maximum overclock ranks (207 cases), 750 rank transitions and common-equipment compatibility. Includes incoming damage, scripted movement, boost/ram triggers, death marks and dense six-weapon stress. Every case contributed damage, absorption, healing or freeze; no nonfinite stats, foreign weapon attribution or duplicate kill attribution detected. This is not an AI-driven campaign balance test.

Corrected Crosswind and Afterburn using corridor/ignition reach as projectile collision radii; both now use ordinary .7-unit projectile radius before global weapon scaling. Siege Engine overclock adds escort capacity alongside designation capacity. Thunder Grid and Black Thunder initial strike bursts now hit each enemy once per activation regardless of overlapping nodes (persistent network tick already deduplicated). In the controlled 12-second rank-six exercise, Black Thunder damage fell from 133,801.2 to 82,917.9; this remains a strong dense-target specialist, not a campaign DPS prediction. Ram kill attribution is captured before weapon-triggered follow-ups.

All six road campaign stress routes, all six Dead End modes, existing gameplay assertion subset, eight composite regressions, 39 actual recipe rewards and focused arsenal tests passed. Dense six-weapon stress reached the cosmetic FX cap of 256 without exceeding it; visual prioritization under load remains a follow-up. No across-the-board damage normalization, browser visual verification, or full-length campaign balance pass was attempted. Next: encounter-level effectiveness and presentation polish with real playtest evidence; then remaining roadmap tasks.

## V6 / M6 checkpoint: combat readability under saturation

Both renderers now share a visibility-aware combat geometry budget of 4,096 segments (the existing 3D capacity). The 256-event pool admits critical evolution cues and hostile impacts ahead of muzzle/impact/wreck decoration, then favors nearby geometry within a priority class; visible whole effects are selected rather than cutting the final ring or beam midway. Existing caps and simulation RNG remain unchanged. Continuous Road Hammer, rail waves, Shock Front, Asphalt Reaper, Overcharge, Redline, singularity and barrier visuals refresh by controller identity instead of emitting overlapping copies each tick. Siege designation cables/markers refresh independently per target. Friendly gold designation rings, Crosswind rear corridor brackets, Afterburn ignition and contracting singularity collapse cues distinguish preparation from resolution.

Hostile warnings remain separate from friendly combat effects, sorted by distance to threat footprint and urgency when oversubscribed. The 2D warning contours are drawn over particles and weapon effects; 3D hostile warning cores/rings have explicit overlay ordering. Artillery rings retain the full actual impact radius throughout the warning rather than growing toward impact. Smoke close to the player is smaller and less opaque in 2D, and smaller/dimmer in 3D; distant smoke and mechanical combat behavior remain unchanged.

The new `test-combat-readability.mjs` covers saturated admission, near/far priority, independent controller refresh, complete-effect selection, culling before budget, hostile warning capacity and exact volley geometry. All existing focused combat and gameplay assertion subset tests passed; the 207-case arsenal integration and dense six-weapon stress remain bounded. Added a saturation fixture to the browser rendering suite for both render modes. Browser execution was attempted, but the local Chromium executable is absent, so screenshot, actual frame-time and visual verification remain outstanding. No balance values changed. Next: real encounter effectiveness and remaining M7/M8 enemy identity/telegraph work.

### M7a / M7 specialist pressure implementation

Rear pursuit now ramps over 2.5 seconds and decays over 1.25 seconds; only moving-player rear-hemisphere pressure contributes, with a soft lateral transition and speed gate (2–5 units/sec). Ceiling is the current unboosted normal player top speed including chassis, build and stage modifiers. It cannot reduce an enemy's natural speed; oil, stasis, windup, committed charges, acceleration, braking and road sweeps remain authoritative. Interceptors continue to use the existing shared feasible route forecast, not the rear allowance as a prediction speed. Relocation clears accumulated pursuit and committed-attack state.

Redline and Overlord commit to the announced charge heading instead of homing through the player's dodge. Windup stops the vehicle; a conservative swept maximum charge lane shows the threat in both render modes. Actual acceleration/oil may shorten travel; a boundary contact ends the charge. Powder Keg and Road Warden stop during their existing radial warning; Blackout now announces a 0.85-second interruptible, purple 10-unit pulse and only jams within its actual radius when it resolves. Pit Crew repairs the five lowest relative-health nearby allies with individual visible repair links and retries idle searches after one second. Specialist attacks cannot be initiated during active boss warnings; freeze cancels an unfinished specialist windup/charge or boss warning, and relocation invalidates unfinished boss warnings. Already launched projectiles continue independently. Warning corridor groups share the existing bounded renderer budget.

Focused tests passed for ramp/cap/decay, faster natural speed, soft angular transition, stationary and interceptor gates, freeze, locked charge movement, jam dodge and hit, repair ordering and boss warning cancellation. Production movement fixture reached 10.60 units/sec after two seconds from a 5-unit/sec base without leaving the road; existing movement, interception, separation, six-stage campaign session, combat geometry, 207-case arsenal and gameplay assertion subset passed. Values are provisional and require hands-on player pressure tuning; the road-wide performance suite and visual/audio browser checks were not run in this pass. Remaining M7 work includes actual formation placement and coordinated wave composition (the director currently computes spawn sides but does not apply them), additional specialist silhouettes, and further encounter effectiveness/playtest validation.

### M7b / Directional encounters and temporary enemy formations

The production director now turns its existing wave identities into actual approach sectors and coordinated spawn groups. Pursuit favors the rear of the player, heavy screens favor the front, and pincers divide each batch between opposing diagonal sectors (including odd batch budgets). Sector preference falls back to any safe offscreen placement when the road geometry or occupancy prevents the preferred approach. Mixed and relief traffic retain dispersed spawning. Swarms use shuffled five-lane slots with gaps rather than requiring every lane to fill.

Groups comprise at most five ordinary vehicles. Heavy formation anchors are weight-eligible trucks or Ironclads, repair vans trail the screen, and disruption/bomb units avoid the point slot when a non-support point vehicle was drawn. Specialist repetition is limited within each group when other eligible types exist, preserving existing minute/identity unlock gates. These composition changes intentionally modify the exact seeded enemy distribution; stage schedules, population ceilings, durability, XP, and scheduled reward-bearing enemies remain otherwise unchanged. Pursuit and pincer formations use staggered slots. Initial formation positions must pass vehicle clearance, camera padding, occupancy, and a same-road segment test, with small placement tolerances; blocked members fall back as ordinary traffic instead of teleporting or adding enemies.

Followers use a short, predicted leader-relative target through the existing swept flow movement adapter. Cohesion lasts up to seven seconds (ten for heavy groups), expires at engagement range, and breaks on leader destruction, freeze, committed attacks, relocation or separation. Unsafe local targets fall back to ordinary navigation. Interceptors preserve their shared interception role and do not follow formation targets. No extra graph route is built for individual formations. Tuning and visual verification remain provisional.

New `test-enemy-formations.mjs` is integrated into the standard test entry point. It verified 160 authored wave rows, 384 requested/placed vehicles in 48 controlled groups-of-batches across all six stages and 2D/3D camera projections, and 240 actual follower placements (59 pursuit, 64 heavy, 62 pincer, 55 swarm). Every placement passed road, camera and overlap checks. A dense Gridlock late-wave fixture reached 350 ordinary vehicles in 35 successful batches plus one no-spawn ceiling check, with 284 peak formation members, bounded field work and swept movement. Live movement adapter, formation break conditions, candidate cache/reference, 200/362-agent population suites across all six stages, solid obstacle pursuit, interception, director, legacy dependency and gameplay assertion subset passed. Full road-wide performance suite and hands-on visual/balance checks remain outstanding. Next: M7 enemy silhouette and recognition work, then M8 boss attack identities and encounter tuning.

### M7c / Shared enemy silhouette and attack-state recognition

Ten enemy types now replace their generic cosmetic family kits with bounded, unique geometry shared by 2D and 3D (no changes to collision/clearance, mass, handling, size, durability, weapon damage, XP, or AI). Ironclad has segmented armor and a broad front wedge; Redline has twin exposed boost packs and a ram bumper; Pit Crew has service boxes and a luminous repair cross; Blackout carries an elevated radar rack; Powder Keg carries strapped paired explosive packs; Road Warden has a single raised mortar with side blast packs; Overlord carries a triple volley rack with a separate charge bumper; the generic boss has twin mortar tubes; Interceptor has twin pursuit fins/blue stripe, and Elite has a reinforced hood and paired roof panels. Standard car, bike and truck retain the simpler baseline kits. Player chassis kits and friendly sentry bodies remain unchanged.

A separate bounded emissive instance batch in 3D and matching 2D equipment lights use shared state cues for committed charge, ability windup, actual successful repair, boss warning and freezing. Warning paint now retains the role hue while brightening modestly; existing radial and lane warnings remain the primary gameplay telegraphs. Boss cues reject dead, frozen and relocated owners. Static enemy kits reuse the existing 12-part-per-vehicle budget (observed maximum nine equipment parts); signals add at most four simple boxes per enemy and one render batch, not per-vehicle draw calls. The field guide includes all 13 live roster entries, with top-down previews generated directly from the gameplay model data and concise counterplay guidance. It is collapsed by default in How to Play.

Added `test-enemy-art.mjs` to the standard suite for ten distinct geometry fingerprints, all 13 guide entries, finite/contained cosmetic extents, actual caps, nonmutating cue selection, base chassis preservation and cancellation/relocation/freeze state. Reviewed a locally rendered model-data roster sheet in top-down and isometric projections; this is a geometry preview rather than a WebGL screenshot. Browser fixtures now include the actual mixed specialist roster, signal-instance caps and the field-guide interaction. Browser execution is still pending because the local runtime lacks Playwright's test package and a Chromium executable. Focused campaign presentation, combat geometry/readability, pressure, audio and legacy checks plus gameplay assertion subset passed. Full performance and hands-on browser playtest remain outstanding. Next: M8 boss attack identities and encounter tuning.

### M8 / Boss mechanical identities and staggered attack execution

The three existing boss chassis now use explicit attack plans rather than resolving a single generic area warning or simultaneously releasing all three projectiles. Road Warden walks up to three fixed 3.8-unit artillery circles along the player's predicted forward heading, spaced 5.5 units with 0.55-second stagger and 1.35-second first warning. Each impact deals a provisional 14 damage (previously a single 22-damage impact); duplicate centers are suppressed when the road constrains placement. Its close-range bomb remains separate. Overlord commits to three independent missiles (center, left, right), first release after 0.85 seconds with 0.32-second spacing and fixed directions; each retains the prior 16 damage, speed 23, 2.2-second life and 1.1-unit hit radius. Its separate committed charge remains. Heavy Artillery creates simultaneous 3.5-unit blast circles on either side of the predicted route (5-unit lateral offsets), first impact after 1.15 seconds; a separately announced center follow-up appears when the first pair resolves and detonates 0.9 seconds later. Move through the center during the first pair, then into a cleared lane before the follow-up. Narrow roads use a single disclosed centered blast without a follow-up when both bracket centers cannot fit. Pair damage 24, follow-up 20. All tuning is provisional.

Bosses hold position during disclosed attacks (external knockback still applies) and recover for 1.4/1.1/1.6 seconds respectively at 55% natural movement speed, without rear pursuit assistance or specialist activation. Core start intervals remain 7/5.5/6 seconds. Freeze, destruction and relocation cancel outstanding warnings; launched missiles remain independent. Warning admission is atomic under the existing 24-warning/96-projectile caps, including missile reservations. Individual missile warning lines are clipped using the same swept road boundary as projectile travel, preventing false warnings and gap tunneling. Newly released missiles advance only during their residual release frame and expire at the exact lifetime; actual blast origin is used for directional defense while owner remains the Payback attacker. Distinct charge/missile colors, progress-sensitive 3D ring brightness, recovery lamp states, updated field guide and existing warning/release audio preserve recognition. Hidden preallocated center follow-up is not rendered until its full 0.9-second warning starts.

Heavy Artillery was previously defined but not scheduled in ordinary campaign play. Replaced one late existing encounter on Dead End (1230, previously Overlord), Scrap City (960, previously Warden), Gridlock (840, previously Warden) and The Gulag (1140, previously Warden) with Heavy Artillery; timing, number and crate eligibility are unchanged. Boss type durability/speed/contact/XP values follow its existing stats (25 XP rather than the replaced 22/30). Terminal and Training retain their original encounter identities.

New `test-boss-patterns.mjs` is included in normal CI and verifies the exact plans, individual deadlines, safe middle-lane/center-follow-up counterplay, narrow-road fallback, atomic caps and reservations, cancellation with launched projectile persistence, real road gap clipping and lifetime, and scheduled campaign boss crate eligibility. Actual campaign step confirmed stationary windup and subsequent recovery/resumed movement for every type: Warden 145/84 frames, Overlord 116/66 frames (including the beginning of a second barrage), Heavy Artillery 121/97 frames in fixed 60 Hz fixtures; movement resumes after recovery. Gameplay assertion subset (including all 207 arsenal scenarios), enemy art/pressure, road combat geometry and combat readability passed. Added pattern and missile counts to benchmark snapshots. Browser visual/audio and full performance/long-run difficulty regression still outstanding. Next: encounter effectiveness and difficulty/pressure evaluation before final tuning.


### M7/M8 / D1 / D3: Enemy speed, damage, and opening encounter effectiveness

Per playtest direction, all 13 enemy types receive exactly 25% more authored natural speed and twice the authored contact damage. Existing threat/mode speed modifiers and the opening contact multiplier (65% at start, reaching 100% at 300 seconds) still apply. Rear pursuit allowance ramps to 110% of the current unboosted player top speed (including handling, build and mode) rather than 100%; naturally faster enemies are never slowed by the cap. Ramp, decay, interception eligibility, braking, oil, freeze, committed attacks and recovery remain unchanged. Specialist charge movement inherits the higher base speed; missile projectile speed and other attack timings do not change. Powder Keg / Road Warden close explosions now deal 30/52 raw damage (previously 15/26); walking artillery 28 (14), Overlord missiles 32 (16), Heavy Artillery bracket/follow-up 48/40 (24/20). Damage is doubled before defenses, not after flat armor; impact resistance, shield, invulnerability, revival, player-inflicted ram damage and environmental hazards are unchanged.

New benchmark enemy damage attribution groups contact, bomb, missile and artillery by enemy kind; records hit attempts (including repeated contact frames and invulnerability rejection), accepted hits (including shield absorption), incoming damage after contact resistance but before armor/shield/invulnerability, and actual HP loss. Boss damage now uses the actual HP-loss ledger even on revival. Snapshots copy counters rather than aliasing live state. This is diagnostic only, not a dynamic difficulty adjustment.

Matched 30-second opening benchmark: seed 123, Outlaw, Standard, no garage upgrades, balanced upgrade policy, production simulation at 60 Hz, same circuit/collect/idle controller on all six maps, baseline previous commit vs requested tuning. 36 runs in total. Moving-driver survivors fell from 11/12 to 5/12; all idle runs died in both sets (old range 14.83–16.87 seconds; new 9.37–10.55 seconds). Remaining HP or death time below:

| Battlefield | Circuit before | Circuit after | Collect before | Collect after |
|---|---|---|---|---|
| Dead End | 39.99 HP | Died 16.90s | 51.41 HP | Died 14.37s |
| Scrap City | 86.96 HP | 60.88 HP | 49.58 HP | Died 18.40s |
| Terminal | 88.93 HP | 68.48 HP | 46.97 HP | Died 24.33s |
| Gridlock | 73.70 HP | Died 22.78s | Died 29.78s | Died 21.25s |
| Training | 100 HP | 90.86 HP | 100 HP | 100 HP |
| The Gulag | 86.33 HP | 63.55 HP | 24.90 HP | Died 18.13s |

This controller does not actively dodge ordinary enemy traffic and the sample represents one seed and one starter build, not a human win-rate or evidence of unavoidable damage. No compensating population, damage, health, progression or spawn adjustments were made. Ordinary contact was the main opening damage source; boss and specialist threats require later-wave evaluation separately.

New standard regression 'test-enemy-balance.mjs' verifies all roster baselines, actual production spawn values across three modes, opening and full contact, damage sources, defense ordering, revival and metric snapshots, unchanged hazards, 110% allowance across three player top speeds, and a mixed missile/bomb/contact overlap sharing shields and invulnerability. Focused pressure, boss patterns, all-map formations (350 late-wave ordinary vehicles), ramming, all-map session/relocation, combat readability, director, flow movement, obstacle pursuit and legacy dependency suites passed. Browser and full-duration difficulty/performance validation remain pending.

### Playtest correction: enemy health, War Convoy and radiation objectives

All 13 natural HP values are 125% of their previous values (fractional HP retained). The prior 110% rear-pursuit ceiling remains in force using unboosted, modified player top speed. Rear allowance decay now takes 2.5 seconds from full to zero rather than 1.25 seconds; ramp remains 2.5 seconds. Enemy speed and doubled damage from the previous pass are unchanged. Existing threat, mode, durability and boss level modifiers remain authoritative.

War Convoy retains its gun-nest identifier and base two vehicles / 12-second lifetime / 9 damage. The previous 1.8-second repeat interval was shorter than lifetime and allowed overlapping waves; expiry simply removed vehicles. The new single-batch rule prevents replacement during lifetime, and starts a five-second base redeployment delay after the batch ends (rank/cooldown modifiers apply to the delay, with a two-second minimum). Vehicles choose independent nearby enemies, prefer unclaimed targets, use shared graph route fallback, acceleration/braking and swept road movement, retain independent turret aim and avoid ally/player overlap. They seek a short standoff range when able to fire, and rush their targets in the last two seconds. At expiry each detonates once (5-unit radius, twice turret shot damage), with real damage, explosion VFX and audio. Firing remains hitscan, but now respects road line of sight, has a longer raised tracer and muzzle flash, and retains equipped-source damage attribution. Coordinated composite escorts retain their specific authorization and behavior; stationary sentry timing is unchanged. A full sentry pool cannot evict living War Convoy vehicles. Descriptions and the upgrade comparison identify the redeployment delay separately from lifetime. These values require player tuning.

Constellation replaces the display name Thunder Grid throughout current arsenal descriptions and documentation, retaining the thunder item ID, prerequisites, effects and progression.

Radiation objective is live in all six campaign stages and modes. Interpret the three-minute cadence as the first contraction beginning at 180 level-clock seconds, followed by a new contraction every 180 seconds (or the combined close/hold duration if longer). Each closes over 5% of total stage duration and holds for 5%, then resets to full road safety before the next contraction. A 30-minute stage has 90-second close and 90-second hold periods; Training has 30-second close and hold periods plus two minutes full safety between them. Endless resets at each lap. Destination centers are deterministic different drivable graph nodes, independent of combat RNG; quantile of sampled drivable road points rather than bounding-box area defines approximately 20% safe road coverage. Centers are sampled with clearance, and each new circle starts covering the entire map. Existing stage objectives, XP, boss rewards, spawns and difficulty do not change.

Outside the active circle, a hazard pulse starts after one real second of continuous exposure at 3 raw damage per second, increasing by 2 every five seconds to a provisional cap of 25. Re-entry resets exposure and pulse timer. Existing armor, shield, invulnerability and revival apply. There is a 30-second advance HUD countdown, closure/hold status, 2D shaded boundary and 3D ground ring, green radiation objective icon (also points at the final zone during contraction if the player is currently outside the final safe area), prominent warning and peripheral tint when exposed. Radiation damage/exposure and convoy detonations are included in benchmark snapshots. The manual encounter sandbox intentionally omits radiation during isolated regression fixtures; normal campaign play uses the objective. No browser visual/audio playtest or sustained late-wave balance validation has yet been performed.

New standard tests verify HP on all 13 roster types with actual spawn scaling, 110% rear cap and doubled decay, War Convoy actual pursuit, firing, bounded road placement, one detonation per vehicle and full five-second post-expiry delay, Constellation name, radiation cadence, exposure and reset, warning marker, actual campaign step and endless reset. Sampled final-zone coverage was 20.0% (rounded to 0.1%) on all six stages. All 207 arsenal cases passed, along with evolved/composite behavior, boss patterns, upgrade panel, enemy art, campaign presentation, readability and legacy dependencies. Next: hands-on navigation and presentation validation, broader late-wave difficulty and QA cheat menu.

### QA tooling implementation

Both hidden cheat menus are now implemented. Hold gameplay Menu for 10 continuous seconds (pointer or keyboard); short activation still opens the ordinary menu, and cancellation restores the previous pause state. Hold Home for 10 seconds on the main menu for separate profile controls. Long activation consumes the following click. Gameplay pauses during the hold and while the native modal is open so the player cannot die while operating the editor; closing restores the prior pause state. Normal play has no added UI button.

Run editor uses a draft and a validated Apply transaction: elapsed stage-clock seconds, level, banked XP, health, Nitro, run Scrap, wrecks and individual reroll/skip/banish tokens; select exact weapon/evolution IDs and ranks for the current rule's weapon slots and up to six equipment slots. Duplicate items and out-of-range ranks are rejected, including overclocks below level 25. Unchanged weapons retain controller state and cooldowns. Build edits recalculate stats with the existing refresh routine and reconcile crate eligibility. Ordinary level-up offers are refreshed if a pending choice becomes stale; XP above the ordinary threshold triggers normal level-up behavior. Resource edits are validated against the resulting build. Existing effects/enemies/pickups are retained.

Time edits set the stage clock and update the authored wave and radiation objective immediately. Crossed scheduled boss encounters are skipped, the first exact or future milestone remains available, and within the same lap rewind does not replay a boss event already accounted for. Existing enemies/rewards remain unchanged. This is not a reconstruction of a run's historical XP, rewards, spawns, random stream, or telemetry; set the specific test state desired by editing the corresponding values. The normal director continues from the new time. Positive time starts the run clock if it was not started previously. Endless uses the ordinary cycle index.

Profile editor supports overall Scrap/runs/wins/best/lifetime wrecks/earned Scrap; achievement counters; individual stage and vehicle records; each garage rank and enabled state; individual vehicle locked/eligible/owned states; weapon unlocks; discoveries and claimed stage challenges. Presets unlock all content/vehicles, max garage, add 100,000 Scrap, or reset the draft with confirmation. Changes only persist on Apply; Cancel and Escape discard the draft. Normal sanitizer and save key are used, so satisfied gates can restore eligibility and history can restore recorded best/wins; no unrelated storage changes. Profile changes affect future runs, not the current active build. No cheat flag, alternate simulation, reward rules, achievement restrictions or save branches.

New standard regression test covers duplicate and invalid inventory transaction rejection, slot/overclock bounds, actual scheduled boss spawning/reverse seek, ordinary level-up, preserved controller identity, same simulation and settlement as equivalent manually assembled ordinary state, all-content preset and normal profile round-trip, unchanged other-game storage, exact 10-second pointer and keyboard timing/cancellation/click suppression. A desktop/mobile browser case covers actual long hold, profile persistence, run edits including War Convoy, normal menu behavior, responsive containment and Escape cancellation. Chromium launcher exists but its underlying binary is missing in the local environment; browser case pending execution. No balance or gameplay changes outside the explicit test edits. Next: mid/late encounter effectiveness and live QA menu/radiation presentation verification.


## P1 checkpoint: Driving feel and virtual powertrain

Player-only shared drive integration reduces baseline launch acceleration from 30 to 18 units/sec², tapering by up to 35% as speed approaches the current target limit. Active braking is 34 units/sec², input-release deceleration 72% of that; high-speed steering falls by up to 22% with grip reducing the penalty. Vehicle family and equipment modifiers remain authoritative. Actual active Nitro increases acceleration by 35%; top speed, Nitro consumption, capacity, recharge and ram eligibility remain unchanged. No lateral drift or new collision solver. Garage displays the new peak acceleration/braking values. Campaign and driving sandbox share the same movement path; enemy navigation rates are unchanged.

Virtual five-gear presentation uses current normal top speed, hysteresis, smoothed RPM and throttle/acceleration load. Upshifts briefly drop RPM, but never interrupt actual propulsion. Sampled engine loops and procedural fallback share RPM/load, preserving vehicle families, audio settings and bounded voices. Tire-squeal threshold now fits the existing bounded steering signal. No new audio samples. Unobstructed baseline launch times at 60 Hz: Outlaw 0.83s, Hell Rider 0.60s, Steamroller 1.42s (without vehicle bonus modifiers; production build stats still apply). Values are initial tuning, not final acceptance.

Focused test-driving-feel covers all chassis profiles, speed bounds, acceleration equipment, boost acceleration, braking versus coasting, grip, timestep tolerance, normal gear progression and idle/off state, sampled/procedural audio telemetry and production road movement. Existing vehicle audio regression passed. Live sound and handling feel remain pending.

P1 verification: focused driving, authored collision, ramming, enemy balance and QA-state suites passed; all standalone audio tests and the core gameplay assertion block passed. Integrated campaign stress, sustained combat and all six Dead End modes passed in the broader suite; full-suite completion is not yet confirmed. Chromium wrapper lacks the underlying binary, so visual/audio playback and browser acceptance remain open. Other games untouched.


## P2 checkpoint: Collision and destruction feedback

P1 full regression subsequently completed successfully. P2 replaces generic rocket visuals on valid rams with raised directional metal-impact fans, hot contact cores and short-lived fragments. Severity uses impact speed and relative reduced mass, not damage, so large resistant targets still communicate a strong physical hit. Armor resistance >= 50% uses a cooler glancing-metal cue; ordinary enemy contact generates metal impact feedback only after the ordinary damage/shield path accepts the hit. Ram eligibility, velocity reduction, damage, knockback, cooldown, counters, Nitro refunds and evolution triggers are unchanged. Impacts apply bounded, decaying visual-only chassis pitch/roll to the vehicles involved.

Player road sweeps route actual speed lost to the road-collision sound and directional scrape effects, with a 2.5-unit/sec minimum and 0.23-second cooldown. Invalid starts and shallow/low-speed scrapes are silent. Potholes retain their existing speed loss and trigger their own directional feedback. Pre-start road effects now age normally. Camera recoil uses display-only translation capped at 0.48 world units, returns over 0.14–0.23 seconds, and is disabled on reduced-motion preference and inactive/choice/title/outcome screens. 2D and 3D projection/picking use the displayed camera while simulation camera coordinates and road steering frame remain authoritative.

Destruction tiers now scale burst radius, particle composition, duration and cue. Detached wheels/panels use chassis dimensions, two wheels on bikes, none on hover bodies; major wrecks shed additional panels. Existing shared 384-particle and 256-combat-effect budgets and 3D batches remain; player impacts can displace ordinary decor when saturated, and nearby boss wrecks reserve room without evicting impact sparks. Audio admission and aggregation favor player impact strength and preserve enemy warning priority. Sound assets are existing procedural samples, no new asset dependencies. Initial values are provisional.

Focused impact regression covers equal-mass and armored ram damage, accepted/rejected contact and shield/freeze behavior, actual pre-start road sweep, cooldown and potholes, directional geometry, chassis reaction and decay, saturation, camera translation bounds/reduced-motion gate and picking, light/heavy and bike/hover wrecks, audio severity and queue limits. Driving, road collision, ramming, enemy balance, QA state, War Convoy, radiation, combat readability, enemy visual yaw, core gameplay assertions, standalone audio suites and all 207 arsenal cases passed. No Chromium binary available locally; live 2D/3D visual/audio and playtest tuning pending. No other game changes.


## P3 checkpoint: Base weapon identity and mounted firing feedback

The M1 audit identified 30 mechanically differentiated base weapon archetypes; Machine Gun magazine/reload and Rail Lance traveling chevron were previously implemented. Two intended activation-cycle changes were still missing in runtime: Burning Fuel Trails/Fire Bird ignition and stationary sentry concentration.

Burning Fuel Trails now charges from actual traveled distance (32 units at entry rank), activates for three seconds, emits twin tracks only while moving during the active phase, and starts recharging only after that phase. Contact damage rises from 2 to 3 DPS and burn from 1 to 2 DPS. Fire Bird uses the same finite cycle with 28-unit charge and 3.6-second active time, retaining its higher damage, wider drifting/expanding flame wake and unique lineage. Existing spatial trail sampling, contact deduplication, caps and burn attribution remain intact. Teleports above 8 units do not build charge or paint a wake; stalled engine cancels active emission but preserves accrued charge. Rank/overclock, cooldown/duration equipment, upgrade previews, mount fuel gauge, HUD recovery and ignition audio use the real cycle.

Base Sentry Turret now deploys for four seconds at a five-second base interval, has a .30-second setup and fires every .24 seconds instead of .50 seconds. Ranks improve time, shot interval, damage, range and count. Sentry Battery continues to modify actual shot interval. Overclock shortens shot interval. War Convoy and coordinated escort fire/lifetime/redeployment behavior remain unchanged. Stationary tracer and muzzle flash originate at the turret head. Initial damage/time values provisional.

Eight base projectile weapons (Machine Gun, Rocket Pod, Scattergun, Returning Saw, Ricochet Cannon, Seeker Missiles, Tailgun, Crossfire) now emit from the shared mounted muzzle rather than the player's center. Very close targets use center fallback to avoid skipping them; out-of-road tips clamp to valid road. Targeted volleys re-aim from the actual launch point, maintaining base spread/count/damage. Aiming persists during cooldown, with rate-limited tracking and exact aim on activation. Shared 3D projectile height blends from muzzle to flight plane, 2D uses the same planar geometry. Separate muzzle fans/exhaust colors for rocket, seeker, ricochet and scatter, weapon-weight recoil and Machine Gun reload motion read actual weapon states. Existing evolution projectile controllers and coordinated systems are retained. Base projectile and mine saturation no longer emits false activation when the corresponding pool is full.

Dedicated P3 regression verifies fuel charge/active/recharge (including stationary/teleport/stall and HUD), sentry deployment and actual cadence, base muzzle/shot congruence, near-target fallback, reload pose and pool saturation. Updated legacy assertions to match intentional delayed sentry firing and actual fuel recovery state. All 207 arsenal cases and 750 rank transitions passed, plus core gameplay assertion block, evolution/compound controllers, War Convoy, QA, impact feedback, authored combat geometry, combat readability and standalone audio suites. Dedicated live VFX/audio playback and full-duration balance remain pending; no local Chromium binary. No other game changes.

### P4: committed charge counterplay

Redline and Overlord check a clearance-aware direct approach before telegraphing charges; blocked lanes retry after .30 seconds while normal navigation continues. Once announced, the heading remains committed. Natural completion produces 1.15 seconds of recovery; a boundary collision produces 1.65 seconds. Recovery suppresses rear catch-up, limits movement to 45% of base speed, dims ability lamps and releases unsuitable formation leaders. Overlord cannot initiate a missile pattern during this window. Relocation clears the transient recovery state. Existing base health, damage and speed tuning is unchanged.

Focused regression covers reachable/blocked initiation, committed heading, wall and natural recovery, boost suppression, recovery cues, road clearance, specialist and boss behavior. Initial values require live playtesting; the next priorities remain encounter composition and boss counterplay (P5).

### Base enemy speed reduction

All 13 enemy types have their authored base speed reduced by 15% (multiplied by 0.85): standard car 5.3125, bike 9.5625, truck 3.71875, interceptor 7.4375, elite 6.90625, boss 4.78125; Ironclad 4.0375, Redline 8.5, Pit Crew 5.84375, Blackout 5.3125, Powder Keg 6.375, Road Warden 5.3125, Overlord 5.84375. Threat/mode speed modifiers, rear pursuit allowance, charge movement and all other stats are unchanged. test-enemy-balance baselines updated for the 0.85 factor.

### Level-up invulnerability

Leveling up grants `UPGRADE_TUNING.levelUpInvulnerability` (default 1 second, tunable in tuning.mjs) of damage immunity and resets `s.levelInvuln` on every level up instead of stacking, so rapid consecutive level ups always leave a fresh 1-second window (a longer existing invulnerability is never shortened). While active, both renderers show a pulsing translucent blue sphere around the player (2D radial-gradient circle, 3D additive sphere). Timer pauses with the level-up choice and counts down during simulation. Covered by test-level-up-invulnerability.mjs.

### D8a: inventory slot unlocking

Implemented `SLOT_PROGRESSION` in tuning.mjs: fresh and existing profiles start at 4 weapon + 4 equipment slots, and two independent Garage tracks (Weapon Rack, Equipment Rack) add one slot per rank up to 8+8. Weapon Rack ranks are gated by lifetime wrecks (500 / 2,000 / 5,000 / 10,000); Equipment Rack ranks by highest run level (10 / 20 / 30 / 40); both cost 800 / 1,600 / 2,400 / 3,200 Scrap and are covered by Refund all. All 32 existing stat Garage upgrades also doubled in price (D8b). Purchases are not stat bonuses and are not toggleable. Run rules, upgrade offer limits, HUD inventory, QA run editor, inventory signature and the Garage UI read the active slot limits. Single Weapon mode keeps 1 weapon slot regardless of purchases. Existing saves without slot ranks migrate to 4+4 while preserving all other purchases; saved slot ranks sanitize to 0–4. Covered by test-slot-progression.mjs. Live Garage presentation verification pending.

### D8b: Garage price doubling

Doubled every Garage cost: the 32 stat upgrades now apply a 2x price mapping, and the two slot tracks start at 800 Scrap per rank (800 / 1,600 / 2,400 / 3,200). Refund all uses the updated prices automatically. Docs and test-slot-progression.mjs updated.

### Evolution unlocks at settlement

Fresh profiles start with all 39 evolutions locked. A run qualifies an evolution recipe when any one ingredient reaches its max base rank (normal max, not overclock max), including peak ranks recorded before an ingredient is consumed. Settlement for wins and losses unlocks qualified recipes and marks them complete on the Unlocks board. Each run snapshots `profile.advanced` into `s.evolutionUnlocks` at start, so crate eligibility, recipe affinity, tooltips, and `evolve()` exclude evolutions unlocked by that same run. Journal Recipes and the Unlocks board share the same masking: locked weapons/evolutions show ??? and lock icons, available ingredient icons stay recognizable, descriptions remain visible, and locked recipe requirements do not leak hidden names. Existing saves preserve valid advanced IDs; sanitization drops unknown IDs. Covered by test-evolution-unlocks.mjs and test-journal.mjs.
