# R5 Enemy Navigation Architecture

R4 driving foundation and sandbox accepted. R5 is navigation infrastructure, not the E1–E10 enemy identity redesign. Legacy ring simulation stays active until R6/R7 migration and acceptance.

## Source audit

| Module | Current contract | Authored replacement |
|---|---|---|
| traffic.mjs | enemyTarget returns {a,r}; steerEnemy uses trackCoords and short trackPoint waypoint; separateTraffic uses constrain | world objective, route cursor, waypoint steering, swept separation |
| sim.mjs | entry, abilities, boss attacks, steering, knockback, obstacles, contact, separation in that order | preserve update order; replace movement and position constraints only when runtime supplied |
| director.mjs | enemyTypes, wave weights, cap 350 ordinary/362 total, formation spawn, recycle | preserve composition, stats, caps and encounter clocks; adapt location provider in R6 |
| formations.mjs | shared angular anchor, lane and offsets, timed convoy/roadblock | world-space shared route anchor and slots; preserve intent, redesign in E6 |
| visibility.mjs | radial localPoint, angular distant threshold, ring spawn search | authored camera projection, distance and connected network candidates in R6 |
| enemy-entry.mjs | twelve garage positions, radial entry, cap 12 | authored entry or offscreen road spawn; no invented garage locations |
| road-obstacles.mjs | polar placement and committed bypass lane | world-space obstacle query and passing commitment in R5/R6 |
| boss-attacks.mjs | clamp predicted target, kill shots outside ring | authored containment for target and projectile bounds; preserve timing/damage |
| enemy-abilities.mjs | world-distance charge, bomb, repair, jam; abilitySpeed | retain timing, range and speed multipliers pending E4 |
| road-graph.mjs | nearest projection, node-to-node Dijkstra, sampled undirected edges | edge-position routing, shared goal distance field, weighted cost policy |

Existing baseline kinds: car, bike, truck, interceptor, elite, boss; specialist kinds armored, charger, repairer, jammer, bomber, warden, overlord. Preserve existing speed, acceleration, braking, turning, armor, contact damage, ability warnings, cooldowns, rewards, wave composition and population caps unless a measured defect requires change. Do not equate a navigation adapter with completed enemy identity.

## Navigation contracts

1. Objective policy produces a world-space destination and optional role intent. It does not move the vehicle.
2. Route planner projects start and goal onto graph edges, includes partial-edge costs, supports same-edge direct path and deterministic ties, and returns ordered waypoints/edge IDs. A disconnected goal returns no route, not a cross-terrain shortcut.
3. Route follower advances a cursor using distance and look-ahead, not one steering update per tiny sampled edge. A clear shortcut is permitted only when swept clearance confirms it.
4. Steering uses existing enemy handling, oil and ability speed multipliers. Collision is authoritative; no teleporting or centerline snapping during ordinary movement.
5. Local avoidance and knockback cannot move an entity through a curb or island. Keep current traffic separation semantics until R5.7.
6. Planner must support route costs beyond distance, but default remains shortest path. Future role policies may prefer interception, congestion avoidance, or alternate approaches. No new archetype tuning in R5.1.

## Passes and acceptance

| Pass | Deliverable | Status |
|---|---|---|
| R5.1 | Architecture audit and contracts | Complete |
| R5.2 | Edge-position routing and shared goal field | Implemented; CI pending |
| R5.3 | Route follower and physical steering | Planned |
| R5.4 | Junction decisions and route alternatives | Planned |
| R5.5 | Pursuit and interception objectives | Planned |
| R5.6 | Route commitment, invalidation and replanning budget | Planned |
| R5.7 | Local traffic avoidance and congestion | Planned |
| R5.8 | Population stress and performance | Planned |
| R5.9 | Isolated navigation sandbox | Planned |
| R5.10 | Designer and regression acceptance | Planned |

Acceptance: deterministic connected routes, safe containment, progress through intersections, no gratuitous U-turns, bounded replanning at up to 350 ordinary enemies plus 12 special slots, measurable navigation cost, legacy ring regression compatibility. R6 owns production spawning, recycling, entries and environment; R7 owns stage activation and persistence. W12 Furnace Trails assertion remains red independently. Dedicated sandbox browser automation still open.

## R5.2 routing foundation
`road-routing.mjs` builds reverse Dijkstra fields from projected edge destinations, using a deterministic binary heap. Partial edge costs and same-edge direct travel compete with endpoint detours. Positive per-edge cost multipliers support weighted routes; Infinity excludes travel along an edge. Routes return projected endpoints, ordered points and edge legs, geometric length and weighted cost. A disconnected or inaccessible goal returns null. Fields are explicit reusable snapshots, not automatically refreshed or cached. Off-center approach/departure, physical clearance of shortcuts, route following and replan scheduling remain later passes. Fixtures cover weighted detours, closed/disconnected edges and 350 route retrievals per authored map; CI results pending. No live enemy movement changed.
