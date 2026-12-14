# Scoop Loop release acceptance baseline

## Scope

Cycle 14 closes generalized release-polish work. This is a tested development baseline, not certification of every browser or device. Preserve the 50 campaign orders, 30 bonus orders, reference solutions and mastery benchmarks. Changes to protected puzzle content require deliberate design review.

## Evidence

- Validated source commit: 03292f219475d11cad1a4fa9427826dab6012d34
- Validation workflow: https://github.com/mippi-the-dork/webxr/actions/runs/49233160543
- 148 automated tests passed, zero failures.
- Chromium startup, menus, keyboard focus and first guided order passed at 1440x900, 2560x976, 390x844 and 844x390.
- Creator editing, undo/redo, persistence, draft links, fresh-session community links, Passport filtering and remix passed on desktop and mobile portrait viewport configurations.
- Runtime integrity tests cover 37 default model files and seven compressed soundtrack arrangements. Source WAV masters are excluded.
- Cache-reference changes through 8052ff7d04324d7556e346627f63f5b2febe23ad are implemented; their validation run 49233597628 was still in progress at review.

## Known gaps and release decisions

| Area | Evidence / remaining work | Disposition |
| --- | --- | --- |
| Campaign Gold | 48,697 candidate static layouts searched; witnesses for 07:3 and 10:1 verified at 60 Hz. Eight other parks unproven. | Investigate before representing all park Gold awards as attainable; no threshold or puzzle change without approval. |
| Accelerated music | All 14 optional 2x/4x masters absent; runtime uses normal-master playback-rate fallback and avoids unpublished variant requests. | Optional content, not a confirmed gameplay blocker. |
| Audio | Duration tolerance implemented; subjective listening, decoded loop seams and static-removal confirmation outstanding. | Manual acceptance. |
| Touch and AR | Responsive Chromium checks are not physical touch or tracking tests. | Manual acceptance on supported devices. |
| Performance | Source-level lifecycle audit, no measured long-session GPU/heap or low-end device performance. | Profile before broad performance claims. |
| Creator | UI editing/history/draft roundtrip covered; full analysis stop/restart, painting and editor-to-playtest not exercised by browser test. | Targeted follow-up if needed. |
| Community | Link/Passport/remix UI covered; interrupted run and completion covered at system level, not full browser gameplay. | Targeted follow-up. |
| Accessibility | Keyboard and focus checks passed; screen-reader and physical input interruption not certified. | Manual acceptance. |
| Deployment | Local served browser tests passed; live Pages propagation and warm-cache upgrade not verified here. | Verify live entry points and actual deployment before release signoff. |

## Manual acceptance checklist

- [ ] Open live game and Creator on a fresh browser; verify no startup errors or missing assets.
- [ ] Repeat using a returning browser with existing progression and cached assets.
- [ ] Confirm physical touch placement, confirmation, cancellation, upgrade and camera gestures.
- [ ] Verify AR placement, tracking loss/recovery and exit on supported physical devices.
- [ ] Listen to all seven normal arrangements, loop transitions, accelerated playback and independent mute controls; confirm no continuous static.
- [ ] Play representative early, middle, late and bonus orders; confirm feedback remains legible.
- [ ] Exercise Creator analysis cancellation, saved examples and manual playtest verification.
- [ ] Complete and interrupt a shared park, verify resume and personal best.
- [ ] Profile an extended session with repeated park changes on a representative lower-end device.
- [ ] Decide how to address unproven campaign Gold attainability using evidence, without changing enjoyable puzzles by default.

## Maintenance policy

Prefer reproducible player-reported defects and focused regression tests over additional open-ended polish cycles. Keep reference solutions out of player-facing notes. Do not reintroduce production WAV recordings. Do not change authored puzzle content or Gold thresholds merely to satisfy a bounded search. Record actual validation evidence before marking a release check complete.
