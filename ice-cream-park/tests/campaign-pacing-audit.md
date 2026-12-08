# Campaign and bonus pacing audit

## What the audit can establish

All 80 authored orders were replayed with the actual simulation. All 349 cones were accepted; all 80 references met all four mastery targets. The table below combines reference replays, existing static-layout censuses, and the rule-based difficulty estimate. The campaign census gives an exact count or an explicit cap; four bonus passing counts and three bonus mastery counts remain confirmed lower bounds, not exact totals.

A passing layout is not a distinct insight. Many counted layouts differ only by extra stands that reach the path but do not trigger on a relevant cone, or by equivalent tiles and patterns. Counts cannot measure the player's understanding, search time, enjoyment, or physical AR readability. Production duration measures a replay, not the player's planning time or retry time. Reference production totals about 31 minutes for the campaign and another 31.5 minutes for bonus orders at 1×; auto-travel and player speed can shorten playback.

## Design findings and changes

- Sundae School through Fruit Loop: keep early alternating exercises. Matching a single flavor, reversing a two-scoop stack, repeat triggers on slow cones, Cherry protection, same-beat stand clashes, and fast cone occupancy are taught separately before more complex combinations. Do not increase required perfection or lower the cost of stands because players report confusion.
- Scoop Salvage: the first four orders cannot pass using a static layout without an Unscooper. The fifth deliberately consolidates earlier Cherry and mixed-recipe rules.
- Mango Mainstay: the fixed stand introduction combines familiar speed differentiation with exactly one fixed stand; the next order supports deliberate cancellation. Keep the progression.
- Apple Patch: the first, second, fourth and fifth orders have **zero** passing static layouts using only default patterns. The third offers an intentional alternate route (935 area-only passing layouts, six area-only mastery layouts). Keep it as a chance for players to use what they already know or choose a pattern. The introduction explicitly explains that a fixed layout needs a different pattern; no coordinates or solution are revealed.
- Rocky Road: the first hazard order has a one-stand verified solution, 136 full-mastery layouts, and a preloaded cone. Keep the focused introduction. Clarify that a log removes a Cherry, not that a Cherry blocks the log.
- Birds & Berries: 9:1 has only five static mastery layouts but many passing layouts. 9:3 is the unique campaign order with materially different passing and perfect solution counts (236,565 vs 257). Its four cones include three types, so the quota can tolerate missing one type. Preserve this accessibility valve; perfection is the optional challenge, and the revised ticket clarifies which cones were accepted.
- Double Dip Drive: 10:3 has exactly one full-mastery static layout, but 109,464 passing layouts. Treat it as an optional optimization wall, not a campaign progression blocker. The final order has four mastery layouts and combines all the previously learned rules.
- Bonus: all six cones must match. Each level uses the same three challenge families (Counterpoint, Scoop Surgery, Grand Sundae). These are challenge types, not a promise of ascending difficulty within each set. 3:B1 and 8:B1 each have one exact passing layout; 5:B1 has two. Keep these post-campaign expert puzzles and preserve stable order IDs. Do not equate an incomplete census with a unique layout.

Difficulty labels are estimates, not measurements of actual player performance. The calibrated labels changed for 7:1 (Moderate to Tricky), 7:5 (Tricky to Hard), and 8:1 (Hard to Tricky). Other Apple Patch pattern-required orders were already Hard. Shared creator and community ratings remain on the rule-based scale.

### Static counterfactual checks

These checks use the existing exhaustive event census with the restriction applied before enumeration, normal budgets and unchanged recipes and quotas. They do not rule out live editing during production.

| Order | Restriction | Passing | Mastery |
|---|---|---:|---:|
| 5:1 | Unscooper unavailable | 0 | 0 |
| 5:2 | Unscooper unavailable | 0 | 0 |
| 5:3 | Unscooper unavailable | 0 | 0 |
| 5:4 | Unscooper unavailable | 0 | 0 |
| 7:1 | Default pattern only | 0 | 0 |
| 7:2 | Default pattern only | 0 | 0 |
| 7:3 | Default pattern only | 935 | 6 |
| 7:4 | Default pattern only | 0 | 0 |
| 7:5 | Default pattern only | 0 | 0 |

## Gold reward issue for the progression pass

Gold currently requires strictly beating an authored reference's peak spending or stand count without exceeding the other. Only five campaign orders have a proven improving static layout (7:3, 9:3, 10:1, 10:4, 10:5). Another order, 4:1, has a verified Gold live-edit replay. The 45 zero static improvements do not prove that live improvements are impossible. But 1:1 and 2:1 require at least one paid stand, and their references already cost $1 / one stand; strict improvement is impossible even with live edits. The all-Gold cheat preset is a synthetic UI test, not proof that every Gold can be earned.

Seven parks have no proven static Gold improvement; one of those has the proven live Gold replay above. Bonus improvement counts were not computed. Do not promise an attainable all-Gold completion state under the current strict rule. Keep existing save and medal semantics unchanged in this pass; address the reward contract explicitly in the progression pass rather than quietly inflating the reference budgets or awarding Gold for ordinary mastery.

## First-time player test plan

Observe independent, uncoached players on orders 1:1–1:4, 3:5, 5:1, 6:1, 7:1, 8:1, 9:1, and 10:1. Ask them what the order asks, why they chose a position/pattern, and what happened after a rejected arrival. Record time to first intentional placement, failed attempts, hints, practice visits, skips/retries, completion, and whether they can explain the underlying mechanic. Distinguish misunderstanding the rules from misunderstanding the puzzle. Inspect first-use UI on touch and physical AR before making balance changes.

## Full order table

Reference production time includes waiting for the first eligible trigger; real times vary with speed and automatic idle travel. Observed interactions are recorded in successful reference cone histories, not requirements or prescriptions. Gold-improvement counts refer only to static layouts. No layout coordinates are included.

| Order | Estimated difficulty | Required | Cone types | Reference cost / stands | Static pass | Static mastery | Gold improvement | Reference production | Observed interactions |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 1:1 | 1/5 | 2/2 | 1 | $1/1 | 94,333 | 18 | 0 | 16s | Standard |
| 1:2 | 1/5 | 2/3 | 1 | $2/2 | 431,654 | 95 | 0 | 20s | Standard |
| 1:3 | 1/5 | 2/3 | 1 | $2/2 | 1,000,000+ | 114 | 0 | 20s | Standard |
| 1:4 | 2/5 | 2/3 | 1 | $2/2 | 1,000,000+ | 36 | 0 | 28s | Standard |
| 1:5 | 1/5 | 2/3 | 1 | $3/3 | 1,000,000+ | 598 | 0 | 20s | Standard |
| 2:1 | 1/5 | 2/3 | 1 | $1/1 | 1,000,000+ | 15 | 0 | 25s | Standard |
| 2:2 | 1/5 | 2/3 | 1 | $3/3 | 1,000,000+ | 1,295 | 0 | 25s | Standard |
| 2:3 | 1/5 | 3/4 | 2 | $2/2 | 1,000,000+ | 180 | 0 | 29s | capped |
| 2:4 | 2/5 | 2/3 | 1 | $2/2 | 1,000,000+ | 98 | 0 | 38s | Standard |
| 2:5 | 2/5 | 2/3 | 1 | $3/3 | 1,000,000+ | 110 | 0 | 18.5s | Standard |
| 3:1 | 1/5 | 2/3 | 1 | $3/2 | 72,929 | 68 | 0 | 26s | Standard |
| 3:2 | 1/5 | 2/3 | 1 | $3/2 | 1,000,000+ | 68 | 0 | 26s | Standard |
| 3:3 | 2/5 | 2/3 | 1 | $4/3 | 865,946 | 334 | 0 | 40s | Standard |
| 3:4 | 2/5 | 2/3 | 1 | $4/3 | 1,000,000+ | 136 | 0 | 19s | Standard |
| 3:5 | 4/5 | 3/4 | 2 | $6/5 | 1,000,000+ | 1,528 | 0 | 26s | clash |
| 4:1 | 1/5 | 2/3 | 1 | $4/2 | 535,590 | 263 | 0 | 29s | Standard |
| 4:2 | 2/5 | 2/3 | 1 | $4/3 | 1,000,000+ | 216 | 0 | 20.5s | Standard |
| 4:3 | 2/5 | 2/3 | 1 | $4/3 | 1,000,000+ | 1,829 | 0 | 46s | Standard |
| 4:4 | 2/5 | 2/3 | 1 | $6/4 | 1,000,000+ | 8,472 | 0 | 29s | Standard |
| 4:5 | 4/5 | 3/4 | 2 | $6/4 | 1,000,000+ | 1,032 | 0 | 29s | Standard |
| 5:1 | 2/5 | 2/3 | 1 | $5/3 | 241,814 | 3,465 | 0 | 37s | Standard |
| 5:2 | 2/5 | 3/4 | 3 | $3/2 | 1,000,000+ | 251 | 0 | 41s | Standard |
| 5:3 | 3/5 | 3/4 | 2 | $4/2 | 1,000,000+ | 2,632 | 0 | 62s | Standard |
| 5:4 | 2/5 | 3/4 | 3 | $4/3 | 1,000,000+ | 236 | 0 | 41s | empty |
| 5:5 | 3/5 | 3/4 | 2 | $4/4 | 1,000,000+ | 65,393 | 0 | 41s | capped |
| 6:1 | 4/5 | 3/4 | 2 | $3/2 | 1,000,000+ | 134 | 0 | 36s | Standard |
| 6:2 | 2/5 | 2/3 | 1 | $5/4 | 1,000,000+ | 24,322 | 0 | 36s | clash |
| 6:3 | 3/5 | 2/3 | 1 | $3/3 | 1,000,000+ | 5,180 | 0 | 60s | Standard |
| 6:4 | 4/5 | 2/3 | 1 | $7/4 | 1,000,000+ | 3,810 | 0 | 24s | Standard |
| 6:5 | 4/5 | 3/4 | 2 | $7/5 | 1,000,000+ | 189,062 | 0 | 40s | capped |
| 7:1 | 3/5 | 2/3 | 1 | $3/1 | 3,280 | 7 | 0 | 43s | Standard |
| 7:2 | 4/5 | 3/4 | 2 | $5/2 | 543 | 4 | 0 | 43s | Standard |
| 7:3 | 3/5 | 2/3 | 1 | $5/2 | 5,272 | 34 | 6 | 74s | Standard |
| 7:4 | 4/5 | 3/4 | 2 | $7/3 | 501 | 6 | 0 | 47s | Standard |
| 7:5 | 4/5 | 2/3 | 1 | $5/3 | 61,247 | 19 | 0 | 43s | Standard |
| 8:1 | 3/5 | 2/3 | 1 | $1/1 | 1,000,000+ | 136 | 0 | 39s | log |
| 8:2 | 4/5 | 3/4 | 2 | $4/2 | 602,036 | 27 | 0 | 43s | log |
| 8:3 | 3/5 | 2/3 | 1 | $3/2 | 1,000,000+ | 10 | 0 | 66s | empty, log |
| 8:4 | 4/5 | 3/4 | 2 | $4/4 | 1,000,000+ | 50 | 0 | 43s | empty, log |
| 8:5 | 4/5 | 2/3 | 1 | $8/5 | 32,781 | 69 | 0 | 39s | empty, log |
| 9:1 | 3/5 | 2/3 | 1 | $3/2 | 1,000,000+ | 5 | 0 | 47s | bird |
| 9:2 | 4/5 | 3/4 | 2 | $5/4 | 109,645 | 55 | 0 | 57s | bird |
| 9:3 | 5/5 | 3/4 | 3 | $9/4 | 236,565 | 41 | 6 | 55s | bird |
| 9:4 | 4/5 | 2/3 | 1 | $4/3 | 1,000,000+ | 20 | 0 | 26.5s | bird |
| 9:5 | 4/5 | 2/3 | 1 | $7/5 | 597,924 | 46 | 0 | 47s | bird |
| 10:1 | 4/5 | 3/4 | 1 | $3/2 | 1,000,000+ | 19 | 16 | 42s | bird |
| 10:2 | 4/5 | 3/4 | 2 | $4/4 | 53,757 | 32 | 0 | 39s | bird, clash, log |
| 10:3 | 5/5 | 3/4 | 2 | $4/2 | 109,464 | 1 | 0 | 38s | bird, clash, log |
| 10:4 | 4/5 | 3/4 | 2 | $5/4 | 1,000,000+ | 64 | 16 | 39s | bird, log |
| 10:5 | 5/5 | 3/4 | 2 | $4/3 | 1,000,000+ | 4 | 1 | 42s | bird, log |
| 1:B1 | 4/5 | 6/6 | 3 | $5/3 | 26 | 26 | Not counted | 35s | clash |
| 1:B2 | 5/5 | 6/6 | 3 | $5/3 | 8 | 8 | Not counted | 38s | Standard |
| 1:B3 | 4/5 | 6/6 | 3 | $7/4 | 1,604 | 90 | Not counted | 29s | capped, empty |
| 2:B1 | 4/5 | 6/6 | 3 | $7/3 | 1,779 | 12 | Not counted | 48s | Standard |
| 2:B2 | 5/5 | 6/6 | 3 | $8/3 | 100,000+ | 1,000+ | Not counted | 48s | capped |
| 2:B3 | 4/5 | 6/6 | 3 | $7/4 | 100,000+ | 1,000+ | Not counted | 54s | capped |
| 3:B1 | 5/5 | 6/6 | 3 | $4/3 | 1 | 1 | Not counted | 51s | clash |
| 3:B2 | 5/5 | 6/6 | 3 | $5/3 | 23 | 23 | Not counted | 37s | capped |
| 3:B3 | 4/5 | 6/6 | 3 | $9/4 | 100,000+ | 296 | Not counted | 40s | capped |
| 4:B1 | 4/5 | 6/6 | 3 | $4/3 | 11 | 11 | Not counted | 45s | clash |
| 4:B2 | 5/5 | 6/6 | 3 | $8/3 | ≥12,309 | 471 | Not counted | 53s | capped |
| 4:B3 | 5/5 | 6/6 | 3 | $9/4 | ≥81,838 | ≥658 | Not counted | 59s | capped |
| 5:B1 | 5/5 | 6/6 | 3 | $4/3 | 2 | 2 | Not counted | 87s | Standard |
| 5:B2 | 5/5 | 6/6 | 3 | $5/3 | 11 | 11 | Not counted | 72s | capped |
| 5:B3 | 5/5 | 6/6 | 3 | $8/5 | ≥140 | ≥88 | Not counted | 65s | capped |
| 6:B1 | 5/5 | 6/6 | 3 | $4/3 | 22 | 22 | Not counted | 76s | clash |
| 6:B2 | 5/5 | 6/6 | 3 | $6/4 | 256 | 256 | Not counted | 69s | capped |
| 6:B3 | 5/5 | 6/6 | 3 | $11/5 | 100,000+ | 1,000+ | Not counted | 56s | capped |
| 7:B1 | 5/5 | 6/6 | 3 | $9/3 | 6 | 6 | Not counted | 72s | Standard |
| 7:B2 | 5/5 | 6/6 | 3 | $6/4 | 28 | 28 | Not counted | 92s | capped |
| 7:B3 | 5/5 | 6/6 | 3 | $11/5 | 88 | 42 | Not counted | 93s | capped |
| 8:B1 | 5/5 | 6/6 | 3 | $4/3 | 1 | 1 | Not counted | 66s | empty, log |
| 8:B2 | 5/5 | 6/6 | 3 | $7/4 | 10,241 | 531 | Not counted | 75s | clash, empty, log |
| 8:B3 | 5/5 | 6/6 | 3 | $8/5 | ≥343 | ≥32 | Not counted | 71s | capped, empty, log |
| 9:B1 | 5/5 | 6/6 | 3 | $9/3 | 2,664 | 112 | Not counted | 88s | clash |
| 9:B2 | 5/5 | 6/6 | 3 | $11/4 | 100,000+ | 1,000+ | Not counted | 89s | bird, capped |
| 9:B3 | 5/5 | 6/6 | 3 | $11/5 | 100,000+ | 1,000+ | Not counted | 79s | capped |
| 10:B1 | 5/5 | 6/6 | 3 | $4/3 | 15 | 15 | Not counted | 67s | clash, log |
| 10:B2 | 5/5 | 6/6 | 3 | $9/4 | 2,634 | 516 | Not counted | 69s | bird, capped, log |
| 10:B3 | 5/5 | 6/6 | 3 | $9/5 | 2,063 | 42 | Not counted | 69s | capped, log |
