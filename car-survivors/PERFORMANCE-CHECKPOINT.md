# Wreckoning performance checkpoint

## Current state: P2.4a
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

- P2.3a frozen flow builder reference and matched six-map benchmark, three radii, uniform/weighted costs, 1024-cell slices; exact distances, next cells, status and relaxation counts. Baseline CI pending; no production change.

- P2.3a matched 36 cases passed (49895311198); typical slices 0.35–0.70 ms, connectivity cache deferred pending evidence.
- P2.4a traffic policy shares one visibility projection for nested padding bands, preserves original spawn visibility function and policy thresholds. Matched test 26,896 cases; regression pending.

## Next
P2.1d: combined production spawn acceptance and profiling; matched parity verified; measure production director and relocation phases. Then P2.2 pursuit local guidance, P2.3 flow fields, P2.4 traffic/movement, P3 final performance acceptance.

## Working practice
Inspect relevant files only. Use matched reference and targeted tests; trigger broader profiling at acceptance milestones. Keep one compact checkpoint. Avoid duplicate audits. Shared main: use a current base and expected ref SHA; never force.
