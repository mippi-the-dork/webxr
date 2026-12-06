# Ice Cream Park: design assessment after tall-grass and onboarding pass

## Evidence and limits

The deterministic reference suite delivers 169/169 cones in 50/50 orders across
ten boards and proves static solution feasibility, all four mastery targets,
chronological arrivals, construction timing and auto-travel equivalence.
It does not measure difficulty, enjoyment, discoverability or physical AR
performance. Two people have played (the designer and one external observer's
player); the external player reports fun, challenge and cuteness. That is an
encouraging signal, not a representative sample.

## What the game is

A rhythmic spatial automation puzzle, not primarily a reactive tower defense
game. The player predicts the relationship between route, pace, phase, cart
coverage and requested stack. The planning/production cycle is build, observe,
diagnose, revise. Player expression is in layout, selective coverage, collision,
caps, and intentional removal of unwanted scoops.

## Assessment

| Area | Strength | Remaining risk / next observation |
|---|---|---|
| Core loop | Deterministic rules, brief construction while planning, visible results | Idle travel still consumes time. Is the player watching for learning or waiting? |
| Phase communication | Four paired cart groups, four tile shades, pulse outlines, audio tick, beat-four accent | At 4x the player may miss cause/effect; teach at 1x and let playback be their choice. |
| Cone rules | Shared beat, speed, preloaded stack, Cherry, correction all combine | Static tile rhythm is for 1x / entry beat 1. Watch whether slow/fast and shifted entry are incorrectly read as projections. |
| Causality | Clear flash on activation, conflict highlight, exit feedback and inspectable history | A conflict can be intentional, so red does not always imply error. Observe whether players inspect a failed cone. |
| Onboarding | Initial guide reduced to essentials, contextual introductions, accessible reference | No proof players remember tap twice on touch, aim in AR, move vs sell. Current design avoids mandatory lessons for optional actions. |
| Spatial affordance | Marked light plots, tall dark grass, stone fixtures and recognizable hazards | Check readability at actual AR placement scale and off-axis angles; grass should never mask tile boundaries or coverage. |
| Orders | Ordered recipes, A/B rows, pace badge, incoming stacks, chronological acceptance | Mixed rows do not show full spawn sequence at a glance. If players plan per cone, consider a short sequence only for varying inputs. |
| Economy | Refunds, undo/redo, clear, retry, optional mastery | Mastery should never appear mandatory; newly labeled BONUS. Watch how players interpret spare boxes and affordability. |
| Difficulty | 50 valid authored orders and deliberate escalation; few new mechanics after level seven | Reference solutions do not prove distinct realizations for every player, nor a smooth difficulty curve. Observe attempts and time by order. |
| Game feel | Cart squash, scoop bounce, timed SFX, exit stamps, order confetti | At fast speed effects must be legible without becoming noise. Distinguish successful delivery from final order pass. |
| Art | Flavor ornaments, clear carts, wafer cones, picnic/fountain props, tall vegetation | Next improvement should focus on intentional silhouettes, not more textures or decoration. |
| Mobile and AR | Shared geometry, explicit aim, camera fit, separate guides, fallback | Device frame pacing, tracking stability, touch targets, portrait and landscape still require real-device QA. |
| Replay | Four optional mastery goals, different approaches, order replay | Stronger after campaign completion if player-authored levels are possible. Do not substitute endless content for puzzle quality. |

## Recommended follow-up

1. Observe approximately five independent first-time players without coaching
   (both touch and AR where possible). Ask them to predict an outcome before
   pressing Start, then explain why the result occurred. Log first successful
   placement, attempts per order, time to first correct layout, and whether they
   discover inspection and undo. Separate comprehension errors from puzzle errors.
2. Fix genuine communication friction from those observations before adding
   new puzzle mechanics. Current rules provide enough combinatorial depth.
3. Test late levels on physical phones in portrait and landscape; measure actual
   frame time rather than infer performance from shared geometry.
4. Ship optional level builder after the campaign is stable. Start with grid
   size, cardinal route drawing, obstacles/plots, fixed carts, ordered recipes,
   speeds and quotas. Add logs/birds only when their timing previews are clear.
   Author must demonstrate a complete successful run before exporting, preferably
   all cones (not merely the quota). Shared play should be isolated from campaign
   progress; never overwrite a campaign save, unlock, or achievement.
5. Keep imported data bounded and versioned. A URL fragment can encode the
   content client-side without a service. The codec now normalizes and validates
   the format and reuses the existing board compiler. It is not a playable
   custom-level feature or a proof of solvability yet.

## Key acceptance criteria for future builder

- Share link reconstructs identical grid, routes, fixtures, hazards and orders.
- Invalid or unsupported fragment explains the issue and leaves saved campaign
  progress untouched; no execution of arbitrary code or HTML.
- Author can test immediately, undo, modify and re-test.
- Solved levels are shareable; invalid/unsolved layouts stay local drafts.
- Recipients can play without having completed the campaign, but creation tools
  unlock after completing it.
- Separate save namespace keyed by content ID. No backend needed in v1.
- Browser/AR UI shares one validation and simulation path.
