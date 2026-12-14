# Lab Rat — Release candidate acceptance

Status: stabilization roadmap addressed; manual release acceptance pending.

Baseline: 29973c1b085ee82c7b4b15241ab824bb46b563ac

## Automated evidence
- RC01: 1,535 synthetic portal assertions passed.
- RC02: 197 progression assertions passed.
- RC03: 265 research assertions passed.
- RC04: 324 combat assertions passed; Gatekeeper phase 2 gap subsequently reproduced and corrected in RC08.
- RC05: 73 save assertions passed.
- RC06: 23 input assertions passed.
- RC07: 19 audio assertions passed, simulated hour.
- RC08: both Gatekeeper phases exhibited windup, attack and recovery; all 72 rooms initialized and simulated; 11,040 steps.
These are historical targeted checks, not a single continuous end-to-end run. Browser, canvas, storage and Web Audio were mocked where applicable.

## Required manual acceptance
- [ ] Fresh campaign from Containment to final evacuation using ordinary controls, no cheats or injected state.
- [ ] All 13 mandatory equipment pickups and all 27 guardian encounters; verify checkpoints after deaths.
- [ ] Solve all 43 research reward opportunities through normal inputs; verify optional puzzles never block campaign completion.
- [ ] Backtrack through all six cross-sector links and local lifts; return to exploration after escape.
- [ ] Save/reload at vaults, guardian checkpoints, alternate entrances, final evacuation and completed campaign; test backup recovery and denied storage in disposable profiles.
- [ ] Desktop keyboard/mouse, physical controller, mobile touch in landscape; verify overlay isolation and reconnect.
- [ ] Chrome/Edge, Firefox, Safari where available; verify live deployment, no console errors, layout and audio playback.
- [ ] Listen to all sector music, boss transitions, warnings, mute/volume, background/resume; assess fatigue and actual resource usage.
- [ ] Verify Gatekeeper behavior against cover, including readable reverse windup and counterplay.
- [ ] Inspect all rooms for visual readability, camera clipping, shadows and HUD overlap.
- [ ] Review launcher description, credits and release labeling before removing prototype designation.

## Acceptance criteria
No reproducible campaign blocker, progression loss, unhandled runtime exception, mandatory puzzle bypass or input lock. Optional rewards must be obtainable. Record browser/device, room, reproduction steps, expected/actual behavior and severity for each defect. Fix blockers and rerun affected checks before acceptance. Balance and polish decisions require actual player feedback. Do not equate roadmap completion with release approval.
