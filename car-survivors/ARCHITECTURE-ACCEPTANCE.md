# Wreckoning authored-road architecture acceptance

Status: functional migration verified; automated environmental capture verified; subjective visual review and hardware performance acceptance remain open.

## Acceptance evidence

| Pass | Scope | Result | Workflow |
|---|---|---|---|
| FF15.8h.1 | Recursive dependency inventory and extended regression | Passed: 11 retired modules, 198 source files at baseline | 49738562293 |
| FF15.8h.2 | Cumulative progression and persistence | Passed: 8 controlled run outcomes, 36 stage/mode combinations | 49739629416 |
| FF15.8h.3 | Production flow navigation | Passed: 12 scenarios, 200/362 enemies, all six stages | 49740527711 |
| FF15.8h.4 | Sustained director combat and conservation | Functional pass; performance risks remain | 49742134599 |
| FF15.8h.5 | Dense rendering and lifecycle | Passed: 24 additional scenarios, 18 browser tests | 49743394631 |
| FF15.8h.6 | Environmental capture matrix | Passed: 12 captures, 18 browser tests | 49745295582 |
| FF15.8h.7 | Architecture handoff | Documented; subjective presentation review outstanding | This document |

Workflow links: https://github.com/mippi-the-dork/webxr/actions/runs/ followed by the run ID.

## Performance baseline and risks

Production navigation at 362 enemies: mean 3.949–6.618 ms across stages, worst p95 10.478 ms (Training Circuit). Six-second controlled scenarios, not natural population growth. All visual yaw increments bounded at 7 radians/second, excluding offscreen relocation resets.

Late-wave director combat (30 seconds/stage, established rank-five build and invulnerability): mean 2.40–7.95 ms, worst 10-second-window p95 21.016 ms (The Gulag). Training Circuit had a 58.757 ms maximum outlier at low natural population. These are CI CPU measurements; they do not establish hardware frame rate. The director catch-up workload starts at a late timestamp with no existing enemies and queues previous scheduled events, so it is not equivalent to a naturally reached late-game state.

Dense synthetic rendering: desktop 3D triangles 125,954–260,849, mobile portrait 73,516–106,552; Training Circuit desktop submits 184 of 362 enemy models and portrait 2D submits 222. Viewport-dependent conservative culling is retained. No device GPU acceptance yet.

## Next development sequence

- P1: Profile actual campaign director, spawn candidate search, relocation, flow field construction, traffic separation and combat; identify recurrent cost versus startup catch-up and isolated spikes. Compare matched fixtures before changing behavior.
- P2: Optimize measured bottlenecks with same-seed comparisons. Retain offscreen spawning, clearance, persistent enemy identities, population/XP conservation and visual yaw.
- P3: Validate 2D/3D on real desktop and mobile devices, including late-game combat; establish practical frame-time targets. Review all-map screenshots and environmental readability. Do not claim 60 FPS from CI.
- E1: Enemy mechanical identity audit.
- E2: Vehicle silhouettes and recognition.
- E3: Pursuit and interception behavior.
- E4: Specialist enemy abilities.
- E5: Attack telegraphing.
- E6: Formation and group behavior.
- E7: Boss identities and encounter design.
- E8: Enemy audio identities.
- E9: Composition and difficulty.
- E10: Performance and regression.

P1–P2 should precede extensive new enemy complexity; E1 may proceed alongside profiling. E3/E6 must explicitly revisit pincer and formation behavior: the old radial formation and garage-entry systems were retired, not replaced with equivalent authored group tactics. Preserve the approved scattered five-lane spawn distribution and distant boss relocation policy. Solid environmental obstacles remain disabled by design pending separate acceptance. Review whether former legacy-only landmarks and decay/ruin aesthetics should be restored in authored scenery; do not assume parity.

## Regression policy

Routine pushes run standard regression and relevant browser smoke tests. Use [full-regression] for extended simulation validation and [render-acceptance] for the complete desktop/mobile matrix and environmental captures, or manual workflow dispatch. Avoid redundant CI runs. Final acceptance requires verifying workflow outcomes and reviewing screenshots, not simply checking that captures exist.
