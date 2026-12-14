# Authored Road Networks: Migration Plan

## Authoring contract
One SVG per map; preferably 1000×1000 viewBox, centered uniform 30-unit stroke, no fill, round caps and joins, no expanded strokes. Closed and open centerline paths may coexist. Endpoints on another centerline and ground-level crossings connect. Identical effective stroke widths across maps preserve relative map scale; 30 SVG units map to 36 world units. SVG transforms must be resolved before scaling. No overpasses in initial scope.

## Migration
- R1: pure world-space road graph, junction splitting, nearest projection, route queries, scale conversion; retain legacy map unchanged.
- R2: SVG importer with adaptive curve sampling, transforms, validation of stroke widths, junction tolerance, disconnected components and overlapping/degenerate roads. Generate deterministic fixtures.
- R3: road surfaces, union of junction polygons, road boundaries, lane markings and 2D/3D rendering.
- R4: road-relative input/camera, collision and ricochets; preserve current feel on the existing circuit.
- R5: enemy graph routing, junction choice, interception, steering commitment and obstacle avoidance.
- R6: spawn/recycle, road hazards, environment and landmarks.
- R7: map selection, stage mapping, persistence, benchmark and browser acceptance.
- R8: import supplied layouts and tune individual maps.

R1 is a tested-by-CI foundation only, not yet wired into live gameplay. Graph uses sampled straight segments, simple quadratic-time intersection construction, and linear nearest queries; indexing and curve handling are future work. Existing ring gameplay stays untouched. SVG artwork may be authored now; avoid ambiguous grade-separated crossings.

## Following milestone
After R8, resume all ten passes of the [Enemy Identity milestone](./18-enemy-identity-roadmap.md). R5 provides infrastructure for E3 rather than replacing it.

## R2 implementation
Pure path sampling for M/L/H/V/C/S/Q/T/Z, relative and absolute commands; browser XML adapter reads stroked paths, simple Illustrator class styles, nested group transforms and uniform scale. Reports components, junctions, dead ends and total length. Elliptical arc commands and nonuniform transforms are rejected; convert arcs to Bezier paths. Browser adapter still needs fixture validation. No live map integration.

## R3 junction fillets
Generate tangent rounded interior corners, nominal radius 0.5 times road width, clamped to available space and neighboring geometry. Use one authoritative surface boundary for mesh, collision, ricochets, scenery exclusion and curbs. Preserve authored centerlines and graph connectivity. Validate T/Y/X/fork/merge cases, acute angles and adjacent junctions. No additional SVG authoring requirements.

## R3.1 implementation
`road-surface.mjs` builds sampled capsule polygons and tangent fillet wedges from the R1 graph. `surfaceContains` queries their union. Nominal radius is half the road width, with half-edge tangent reach reserved on each arm; insufficient reach is reported. Degree-two sampled curve nodes are not treated as junctions. Short curve samples adjacent to junctions may suppress otherwise feasible fillets: improve tangent reach across degree-two chains in the next geometry pass. `test-road-surface.mjs` is imported by the main regression suite. R3 remains incomplete: polygon union contours, hole handling, triangulation, lane markings, rendering adapters, and boundary queries are outstanding. Live gameplay unchanged. Enemy milestone and weapon acceptance remain outstanding.

## R3.2 implementation
`road-boundary.mjs` extracts sampled union segments and oriented exterior/island loops, reports open contours, and exposes nearest boundary position, distance and inward normal. Uses an x-sweep broad phase and epsilon-based edge splitting/endpoint stitching; point-touch and numerically near-coincident edges require additional validation. Synthetic overlap, island and T-junction fixtures are in `test-road-boundary.mjs`. Geometry tests execute before the existing W12 Furnace Trails failure (`life<.25` assertion), which otherwise prevents new tests from running. Authored-map contour validation, triangulation and rendering adapters remain outstanding. No gameplay integration or artwork changes.

## R3.3–R3.5 acceptance
Five authored layouts are committed at 50% centerline scale and 36-unit road width. Automated contour and mesh tests passed for all five, preserving 15 islands; designer inspected the models and accepted their shapes. Road Inspector is a standalone 2D/3D preview, not live gameplay. Geometry is frozen unless a specific gameplay or visual defect is found.

## R3.6 visual dressing
Shared curb strips follow exterior and island contours; dashed markings use continuous path-distance phase and are omitted within 0.85 road widths of junctions. Inspector offers a dressing toggle and reuses the existing asphalt texture in 3D. Visual dimensions are provisional: curb width 0.85, dash 6, gap 5, marking width 0.38. Curbs are visual only and do not alter approved containment. Automated dressing validation passed for all five layouts (20 curb loops and 1,045 marking segments); designer visually accepted the dressing. R3.7 performance and R4 live gameplay integration remain outstanding. W12 stress failure and E1–E10 remain open.

## R3.7 runtime preparation
`road-runtime.mjs` centralizes immutable authored-map geometry, boundary queries, clearance, routing, mesh buffers and dressing behind a lazy stage cache. Inspector uses this same runtime; renderer-owned GPU geometry/materials are disposed on rebuild and texture/renderer on non-BFCache page exit. Cache determinism, release, mesh buffer ownership and queries have regression fixtures pending CI. Existing road visuals are unchanged. No live integration yet. Linear geometry queries remain a performance risk for high enemy counts; spatial indexing and actual gameplay frame-time profiling belong to R4/R5. W12 regression still fails independently. Designer-approved shape and dressing are frozen barring defects.

## R4.1–R4.2 driving and collision
R3 runtime determinism/cache tests passed. Shared world-space vehicle handling preserves existing ring adapter; movement, steering, Nitro and traffic regressions passed. Authored-road drive adapter uses `road-collision.mjs` for clearance, bounded local steps, contact bisection, tangent sliding and angle-dependent impact retention. Default clearance 0.7; direct impact retains 25% velocity. Invalid starts stop rather than teleport. These are provisional collision values; exact swept collision, chassis footprint, recovery and live simulation/rendering integration remain outstanding. New collision fixtures pending CI. Existing ring gameplay and accepted road geometry unchanged. W12 and E1–E10 remain open.

## R4.3–R4.4 swept movement and ricochets
R4.2 collision fixtures passed. Swept circle contacts against oriented road contours replace sampled movement for authored runtime; chassis clearance derives from body and wheel dimensions. Ricochet motion reflects velocity and consumes remaining frame time after each contact, capped at 12 bounces, with existing impact FX/audio at contact. Weapon adapter activates only when s.roadRuntime is supplied. Other weapon behavior and legacy ring remain unchanged. Swept/ricochet fixtures registered; CI pending. Enemy/prop hit tests still use final projectile positions, and live authored stage activation remains outstanding.

## R4.5–R4.6 camera and driving acceptance
Camera projection, input orientation, pose, smoothing and swept/ricochet fixtures passed CI. The standalone Driving Sandbox exercises approved authored geometry, shared handling, Nitro, camera and collision. Designer reported that the sandbox seems fine; retain tuning as the provisionally accepted baseline. Existing browser smoke passed, but dedicated automated sandbox browser coverage is outstanding. Campaign activation remains disabled.

## R4.7 performance
Static 18-unit boundary grid broad phase is shared by clearance, swept vehicle contact and ricochets, retaining original segment order. Exact narrow phase and approved geometry are unchanged. Full-roster 240-step-per-map driving tests, 300 indexed-vs-linear sweeps and 300 clearance equivalence checks per map are registered; timing and candidate-count results pending CI. Remaining full-map linear queries include surface containment, nearest boundary and nearest centerline; routing and mass enemy profiling belong to R5. Live simulation still uses circular initialization (trackPoint), driveVehicle, roadSpeed/resolveRoadMotion, recycleDistant, tickDirector and track-based enemy pursuit; rendering still has legacy ring scenery, road and effects. Do not activate authored campaign maps until these dependencies are migrated and tested. W12 regression and E1–E10 remain outstanding.

## R4.8 driving sandbox acceptance
CI run 49246449265 verified all 250 vehicle/map combinations, 60,000 simulation steps, 30,000 boost frames, 1,297 boundary-contact frames, 1,500 indexed sweep equivalence queries and 1,500 clearance equivalence queries. No containment failure. Combined sweep benchmark 31.59 ms linear versus 5.21 ms indexed (6.06x), for 300 queries per map; not a frame-rate benchmark. Existing browser smoke run 49246449341 passed. Designer provisionally accepted sandbox handling. R4 foundation/sandbox milestone accepted; campaign driving integration and dedicated sandbox browser automation remain open, not claimed complete. R5 begins enemy navigation on the shared road graph before R6/R7 stage activation. W12 Furnace Trails life<.25 regression still fails; E1–E10 remain outstanding.

## R5.1 navigation audit
See [Enemy Navigation Architecture](./19-enemy-navigation.md) for current source dependencies, contracts and R5.1–R5.10 acceptance criteria. R5.1 complete; R5.2 edge-position routing next. No gameplay changes. E1–E10 remains separate.
