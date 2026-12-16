# Wreckoning performance checkpoint

## Current state: P3.3 hardware baseline accepted; optimization deferred
- P1.1–P1.4 complete: production simulation, navigation, spawn, relocation profiling and frozen matched reference.
- Prior profile: navigation 73.8% of mean simulation time; director dominant in 44/60 costly spikes. Spawn filtering and road clearance were primary director costs.
- P2.1a static clearance cache committed at c303d6730a3e9d23e3928f256d27b58e781bb9b8; regression and browser smoke passed.
- P2.1b: authored session uses immutable spawn candidates; one exact player/camera frame of eligibility and stable ordering, bounded to 16 queries. Road, player, camera, viewport, margin, bounds and padding isolate results. Occupancy and RNG stay live.
- Targeted local checks passed: distribution, all-map viewport safety, cache invalidation, authored campaign session and relocation persistence; matched 4,608 requests (4,592 successful, 16 unavailable on both), exact positions/RNG/occupancy.
- Local matched benchmark: original reference 0.460 ms/request, optimized 0.254 ms/request. Not directly comparable to CI machine. Warm identical empty-occupancy query microbenchmark: 0.116 ms without eligibility reuse vs 0.00144 ms with reuse; not representative of entire simulation.
- P2.1b regression and browser smoke passed (49867459327, 49867459153).
- P2.1c skips exact distance calculations for occupancy probes with conservative axis separation beyond the capped score. Exact near distances, fallback checks and RNG unchanged. Regression 49874691009 and browser 49874691024 passed. Matched 4608 requests, 4592 successes, exact parity; reference mean 0.9718875 ms, production 0.2938542 ms (69.8% reduction).

- P2.1d production profile passed (49878295449): worst window mean 7.68 ms, P95 10.46 ms; Dead End final window pursuit 4.236 ms of 6.253 ms navigation. Spawn optimization closed.
- P2.2a reuses conservative local cell clearance for actual short movement segment; exact swept fallback retained. Regression 49885103524 and browser 49885099727 passed. Pursuit mean improved across six maps in separate CI runs; worst simulation window mean 7.897 ms, P95 10.843 ms.
- Provisional acceptance: mean simulation <=5 ms, P95 <=8 ms, hardware 60 FPS; remaining optimizations conditional on measurements.

- P2.2b avoids distance calculations when the clearance bound cannot possibly certify a segment; preserves exact fallback and comparison order. Regression 49887416394 and browser 49887416269 passed. Do not pursue further micro-optimizations without matched evidence.

- P2.3a frozen flow builder reference and matched six-map benchmark, three radii, uniform/weighted costs, 1024-cell slices; exact distances, next cells, status and relaxation counts. Baseline CI passed; no production change.

- P2.3a matched 36 cases passed (49895311198); typical slices 0.35–0.70 ms, connectivity cache deferred pending evidence.
- P2.4a traffic policy shares one visibility projection for nested padding bands, preserves original spawn visibility function and policy thresholds. Matched test 26,896 cases passed; regression 49897338608 and browser 49897338531 passed.

## P3.1 acceptance baseline
Latest production profile: 30 seconds per map, 60 Hz simulation, late-wave director combat.
| Map | Peak enemies | Worst window mean ms | Worst window P95 ms | Maximum step ms |
| --- | ---: | ---: | ---: | ---: |
| Dead End | 362 | 5.791 | 7.686 | 15.479 |
| Scrap City | 359 | 5.183 | 7.332 | 13.507 |
| Terminal | 359 | 6.072 | 8.309 | 19.954 |
| Gridlock | 361 | 5.552 | 7.440 | 13.278 |
| Training | 30 | 1.589 | 3.090 | 10.838 |
| Gulag | 362 | 5.657 | 7.831 | 20.911 |

Separate CI runs are not controlled speed comparisons. Training is not a high-population stress case. Do not claim hardware FPS from simulation results.

## Acceptance protocol
- Simulation: provisional worst-window mean <=5 ms and P95 <=8 ms; report P99 and maximum separately. Investigate recurring spikes rather than isolated scheduler interruptions.
- Browser: real requestAnimationFrame intervals, simulation CPU time, render submission CPU time, long frames, actual elapsed time, viewport, mode, device pixel ratio and population. Render submission is not GPU execution time.
- Hardware: record browser, CPU/GPU, resolution, refresh rate and power mode; foreground tab, no debug overview, warm-up before sampling. Test both 2D and 3D on representative hardware.
- Sustained play: 30-minute normal campaign stress, with late-wave population and actual combat; record frame pacing, peak population, resource counts and memory where supported. No unbounded resource growth or gameplay degradation. Browser heap measurements are optional and not equivalent to GPU memory.
- 60 FPS acceptance: on a 60 Hz target, assess sustained frame rate and missed refreshes, with P99 total frame work <=16.67 ms where measurable. Higher-refresh displays require separate interpretation of RAF intervals.
- Keep automated smoke tests distinct from hardware acceptance. No new recurring expensive CI workflow.

## P3.2a
F3 overlay now includes bounded cumulative active gameplay capture, frame interval percentiles, long-frame counts, CPU means and peak population. Reset on toggle or stage/mode/viewport/DPR change; hidden and paused intervals excluded. Histogram uses 0.25 ms bins, overflow reported. Regression 49902250525 and browser 49902250503 passed.

## P3.2b
F3 enables diagnostics; Shift+F3 resets cumulative capture after warm-up; F4 exports JSON while diagnostics are enabled. Capture resets on run object identity as well as configuration changes. Export includes browser, capture configuration, summary and sampled geometry/texture first/last/peak counts. Resource counts are not GPU bytes. Browser validation pending.

## P3.3 hardware baseline (2026-12-16)
User-supplied F4 report, Dead End normal 3D, Edge Windows, 1711x1300 DPR 1. Capture starts at game second 56.833; 1736.942 seconds, 104184 frames, 59.981 FPS, P95/P99 17 ms (0.25 ms histogram), max 33.4 ms, 29 frames over 25 ms, zero over 50 ms. Mean simulation 4.372 ms, render CPU 3.758 ms, interface 0.810 ms; peak enemies 351. Geometry 31 and textures 8 at first/last/sampled peak. Practical acceptance on this configuration only; simulation percentiles, GPU timing, full memory, hardware specs and other maps/modes unverified.
## Next
P3.4 optimization deferred unless measured regression. P3.5 broader hardware acceptance later. Gameplay roadmap is DEVELOPMENT-ROADMAP.md; retain F3 capture and compare after major gameplay changes.

## Working practice
Inspect relevant files only. Use matched reference and targeted tests; trigger broader profiling at acceptance milestones. Keep one compact checkpoint. Avoid duplicate audits. Shared main: use a current base and expected ref SHA; never force.
