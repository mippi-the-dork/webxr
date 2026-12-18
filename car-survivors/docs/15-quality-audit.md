# Wreckoning: Gameplay and presentation audit (Pass 98)

## Purpose
Move from feature accumulation to quality of player decisions, encounter readability, pacing and distinct content identity. This is a source audit, not a hands-on playtest or visual approval. Preserve the annular road, automatic weapons, meaningful driving, finite Garage progression, 2D/3D simulation parity, deterministic simulation and existing saves. No AR implementation is implied by desktop browser coverage.

## Current baseline
- Six stages and six run modes, separate authored encounter schedules, stage-specific hazards and road obstacles. Five ordinary 30-minute circuits and one 10-minute Training Circuit.
- 50 vehicle definitions, five currently available without purchase gates (Prototype 18 deliberately changed earlier starter scope); 32 finite stat upgrades plus 2 independent slot tracks (Weapon Rack, Equipment Rack) in the Garage. The older design contract says 20 starting vehicles; do not silently change current gates or existing saves. Resolve desired starter policy before a progression rebalance.
- 30 base weapon behaviors, 39 advanced weapons including eight composite evolutions, equipment compatibility filtering, consumed ingredient reacquisition, unique currently owned items.
- 13 enemy definitions: six core types and seven specialists. Shared track-relative steering, convoy and roadblock formations, seven specialist records, three ranged boss attack definitions.
- Shared simulation; 2D and 3D renderers; gesture-gated audio, six stage recordings, persistent category settings, optional computer voice. Automated smoke tests are not an assessment of visual quality, real-time sound quality or human enjoyment.

## Prioritized work
| Pass | Priority | Player problem | Deliverable | Verification |
|---|---|---|---|---|
| 99 Enemy identity | P1 | Many enemies change stats but pursue similarly. | Differentiate pursuit, interception, heavy denial, support positioning and charge commitment. Add visible tells, preserve counterplay. | Deterministic target/steering tests; no off-road positions; representative 2D/3D playtests. |
| 100 Boss encounter depth | P1 | Bosses mostly share chase and two ranged patterns. | Distinct Warden and Overlord patterns, clear telegraph/recovery windows, meaningful positioning. | Attack schedule, cancellation, warning geometry and damage tests; dodgeable at starter speed. |
| 101 Stage identity | P1 | Different schedules and obstacles may still feel like variants of one route. | Distinct recurring spatial decisions and landmarks; stage-specific hazards with anticipation and alternate lanes. | Stage hazard/road occupancy tests; compare six stages visually; no blocked full-width road. |
| 102 Vehicle identity | P2 | Shared families reduce the impact of a 50-vehicle roster. | Reinforce handling tradeoffs, silhouettes and readable equipment; compare garage stats. | Representative light/heavy/fast/slow vehicles; 2D/3D size and handling parity. |
| 103 Build balance | P1 | Large inventory is not evidence of viable choices. | Measure weapon damage, upgrades, evolution readiness and survival across seeds/drivers; inspect outliers. | Full-run benchmarks; report distributions and tradeoffs; no blind global buff/nerf. |
| 104 Progression | P1 | Long-term goals and pacing need verification. | Assess first purchase, stage unlocks, weapon gates, recipe discovery and post-run goals. | Profile migration, finite upgrade/refund, save integrity, representative progression timelines. |
| 105 Onboarding | P1 | Current prompts teach movement/boost/XP but not engine shutdown, ramming limits, equipment compatibility or evolution. | Contextual teaching of rules when first relevant, non-blocking prompts, training clarity. | First-run keyboard/touch walkthrough; skip/re-enable persistence; no forced repetition. |
| 106 Presentation/QA | P1 | Automated smoke tests cannot establish communication quality. | Manual review of combat readability, mobile HUD, warning overlap, VFX, sound intelligibility, music seams and performance. | Real-device checklist with concrete observations and repro steps. |
| AR milestone | P2 / separate | Original anchored ring remains outstanding. | Evaluate tracking and placement with existing WebXR architecture without changing desktop controls. | Device-specific placement, stability, input, performance and fallback. |

## Non-negotiable constraints
- Preserve gameplay communication when improving visual interest. Do not obscure player, hazards, warning shapes, targets or reward feedback.
- No new mechanic solely because an audio preset or checklist placeholder exists.
- Do not increase enemy or effect budgets without measurement. Validate both renderers, keyboard and touch, pause/restart, and persistence.
- Treat old unchecked category registers as delivery targets, not a claim that implemented code is absent. Treat old prototype notes as history, not current truth.
- Avoid calling a pass complete simply because a commit exists. Track implemented, automated validation, manual validation independently.

## Confirmed source findings
1. Enemy steering uses a shared pursuit target after formation expiry; interceptors add an input-dependent angular lead. Support enemies share that pursuit path. Pass 99 should start here rather than adding redundant archetypes.
2. Warden/Overlord have separate ranged warnings but mostly shared steering and ability scheduling. Pass 100 must ensure overlapping warnings remain avoidable.
3. Training only teaches movement, boost, collection, upgrade and broad survival guidance. Engine shutdown and ramming restrictions are not explicitly taught in the existing sequence.
4. README and development register still retain historical initial scope (20 starters) even though the current economy gates 45 of 50. Record this as an unresolved design-contract discrepancy, not an implementation regression.
5. Benchmark policies bypass the start gate and are not human playtests; they cannot validate first-run onboarding. Avoidance policy should not treat traversable potholes as solid barriers; corrected in this pass to distinguish solid-obstacle avoidance from separate pothole-risk evaluation. No simulation changes from that policy edit.
6. Simulation computed two unused enemy-relative radial/angular values per enemy per tick. Removed that dead calculation without changing steering or RNG.
7. Audio passes 96 and 97 passed gameplay and shared audio validation when inspected. Browser tests were still running. Prior Pages deployments can be superseded by unrelated project commits; do not infer live status from a canceled deployment alone.

## Manual acceptance matrix
For each of six stages, record first 60 seconds, first elite, first boss, first evolution-capable crate, and late-run encounter where feasible. Capture survival time, build, input mode, renderer, viewport, FPS/p95, missed or ambiguous tells, soundtrack status, and a reproducible issue description. Test fresh profile and established profile separately; preserve real save data. Do not claim these cases executed until actual observation.
