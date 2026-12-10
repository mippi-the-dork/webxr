# 8th Wall game-use evaluation

## Decision and scope

Evaluate markerless world tracking as an optional capability for Scoop Loop and Tactical Gym, not as a means of developing or improving independent tracking engines. No proprietary package has been downloaded, executed, copied into this repository, or approved for deployment.

Candidate: @8thwall/engine-binary 1.0.0, upstream distribution repository revision e1421ae742a9c5d654871367c64c1de3ad044caf. The repository package manifest identifies this version; registry artifact integrity and runtime compatibility remain unverified.

## License gate

- [Pinned binary license](https://github.com/8thwall/engine/blob/e1421ae742a9c5d654871367c64c1de3ad044caf/LICENSE)
- [Official license explanation](https://8thwall.org/docs/open-source/)
- [Official engine overview](https://8thwall.org/docs/engine/overview)

The MIT engine excludes standalone SLAM. The distributed binary includes world tracking but is separately licensed. Section 1.1 permits original-form use in games, subject to restrictions. Section 1.2 restricts competitive development, modification, reverse engineering and certain commercial products. Section 1.3 requires attribution and preservation of notices. Sections 7.2–7.3 allow termination on five days' written notice and require destruction of copies. Section 5 includes indemnification obligations.

Developer authorized proceeding with game-only evaluation without waiting for external clarification. No legal clearance inferred; public distribution remains a separate decision. Do not use the proprietary engine or its documentation to improve, train, reverse engineer or benchmark independent tracking implementations. Do not publish an engine-based SDK or toolkit. This document is a technical risk review, not legal advice.

## Game acceptance test plan

For the authorized game-only evaluation, create an isolated game-only test page, excluded from default deployment, using the unmodified distribution and documented API. Use a fixed-size interactive board (197 mm wide, 37 mm tile width, 40 mm pitch), with placement, tile interaction, and game state preservation. No raw camera capture or proprietary diagnostic export. No cross-tracker comparison.

| Test | Acceptance |
| --- | --- |
| Hosting | Same-origin HTTPS; no mandatory external requests or services; test with external requests blocked |
| Installation | Ordinary supported browser, no app/account/extension |
| Permission denial | Clear error and usable regular 3D fallback |
| Placement | Markerless board placement on intended surface; reject unsupported surface claims |
| Metric scale | 197 mm board width within 10 mm on physical device |
| Stationary tracking | Drift <=10 mm over 30 s; RMS jitter <=3 mm and 1 degree |
| Acquisition | <=3 s after permissions and sufficient scene features |
| Interaction | No game action when tracking invalid or pose stale; no duplicate actions |
| Recovery | <=2 s where recoverable; require explicit board alignment confirmation before interaction |
| Rendering | >=30 FPS on target devices; record actual frame timing |
| Session exit | Camera indicator clears; resources released; repeat 10 starts/stops |
| Device validation | Android Chrome and iOS Safari, portrait/landscape, permission interruption, background/foreground |
| Session duration | 10 minutes if feasible; no one-hour endurance |

These are existing game requirements, not claims about the engine. Desktop synthetic tests can validate lifecycle and UI contracts, not physical tracking accuracy. Document initial download size, startup latency, network destinations, resource release, and actual device results. Keep binary out of Git history if possible (termination and removal concerns); deployment packaging must preserve original files and notices. Provide a feature flag and 3D fallback independent of the engine.

## Open questions to send to Niantic Spatial

1. May we use the distributed binary solely for markerless AR gameplay in two self-hosted browser games while maintaining unrelated independently developed AR tracking code in the same repository, with no transfer of proprietary knowledge or comparative tracking research?
2. May we write a private game-specific adapter to the documented public API, shared between these two games, without distributing an engine SDK?
3. Are new games (not previously exported from 8thwall.com) covered, and may they be commercial under the stated conditions?
4. What notice, distribution, and termination/removal obligations apply to self-hosted web deployment, including browser caches?
5. Does the exact 1.0.0 distribution require any external runtime service or network request?

Use official contact channels; do not send proprietary research data or recordings. No message has been sent.

## Independent tracking work

Visloc remains independent. Its last reproducibility run 48427719073 had two successful compiles, 231/233 identical files; the WASM bytes and resulting review manifest differed. Both binaries were 2,600,906 bytes. The cause is not yet established. Resume that work separately without using proprietary engine information.

## Implementation pass
Private preview source in tools/8thwall-game-preview; prepare.sh stages exact npm version and original package outside checkout. Ground plane intersection is an estimated y=0 plane, not arbitrary table detection. Five by five board with 37 mm tiles and 40 mm pitch yields 197 mm width (corrected swapped dimensions in plan). Tracking NORMAL, 250 ms application freshness, alignment confirmation, terminal page hide/graphics loss; reload required between sessions initially. No actual engine execution or device validation in this pass. No binary committed. Confirm Three.js module dependencies and package integrity before runtime test.

## Local execution workflow
Corrected missing three.core.js and preserved Three.js license. Staging verifies exact npm identity and SHA-512 integrity before extraction. Added isolated CI smoke on Chromium/WebKit, no injected pose, local-only network policy, records initialization/exit/errors, no engine artifacts published. Desktop allowedDevices ANY for game smoke; this does not establish mobile support. Physical placement, camera release and normal tracking remain unverified. CI execution pending.

### First original-engine execution and stricter smoke (pending)
Run [48434381530](https://github.com/mippi-the-dork/webxr/actions/runs/48434381530) staged original package successfully; Chromium passed, WebKit failed with `Illegal constructor`. Both reported limited tracking and exit; no external requests or missing HTTP assets observed. Prior smoke could accept startup failure as success and did not observe camera tracks. Next smoke requires active phase and live getUserMedia tracks followed by ended tracks, captures error stage and stack (public browser error only), blocks service workers and routes all context requests. Workflow now triggers on preview changes. No error suppression or proprietary code changes. Root cause remains unknown; desktop simulated cameras are not physical validation. Repeated start/stop, permission denial and normal tracking remain pending. No game edits or public deployment.

### Camera observation gap and lifecycle diagnostics (pending)
Run [48440234062](https://github.com/mippi-the-dork/webxr/actions/runs/48440234062): original package 13,948,985 compressed bytes, 30,986,202 unpacked; both browsers reached active phase, zero external/missing requests and zero reported page errors before early failure. Both had zero observed getUserMedia requests/tracks, so acquisition and release remain unproven; prior WebKit error not resolved. New smoke observes standard and legacy camera APIs, media-element srcObject assignment and DOM video streams, records documented camera status callbacks and allows 10 s for actual live video tracks. Always exercises exit even when acquisition unobserved; cannot pass without positive observation and zero live tracks after exit. Generation checks added to deferred exception and failed-camera callbacks. No proprietary code inspection/modification, no threshold relaxation, no game edits or deployment. Repeat lifecycle and permission tests remain pending.

### Desktop-mode root cause and mobile-only smoke (pending)
Run [48447574397](https://github.com/mippi-the-dork/webxr/actions/runs/48447574397): both browsers reported hasDesktop3D, zero camera requests/tracks, no external/missing requests; exit disabled interaction. WebKit public error stack identified Touch constructor during exit-stage input; no proprietary source inspection performed. Official XR8.run documentation restricts world tracking to MOBILE/MOBILE_AND_HEADSETS (https://8thwall.org/docs/api/engine/xr8/run). Preview now uses MOBILE, gates placement/interaction on hasVideo, and rejects desktop mode rather than treating it as AR. Smoke uses Playwright Pixel 7/iPhone 13 profiles, camera permission and tap input, requires hasVideo plus independent live video observation, rejects desktop status. Desktop emulation may lack sensors/compatible APIs; no actual phone support claim. No proprietary code changes, no deployment/game edits. Physical testing remains necessary.

### Mobile camera capability diagnosis (pending)
Run [48455926834](https://github.com/mippi-the-dork/webxr/actions/runs/48455926834): Chromium mobile engine initialized then ended with camera unavailable/permission denied; WebKit failed before engine load because Playwright rejects camera permission override. No physical device inference. Next smoke skips unsupported WebKit override, probes actual browser camera on separate same-origin blank page (unconstrained, ideal rear, exact rear; each bounded and stopped), records public getUserMedia constraint categories and error names without device IDs, captures failed startup status/track observations and shutdown checks instead of throwing early. Prototype now requires cameraReady explicitly in event handler gate and keeps startup watchdog until active AND hasVideo. No camera constraint rewriting, no injected poses, no proprietary code changes. Browser capability probe does not replace engine acceptance. Physical validation and repeated sessions pending.

### Split integration and physical acceptance (pending)
Run [48463412242](https://github.com/mippi-the-dork/webxr/actions/runs/48463412242): Chromium basic/ideal camera succeeded, exact rear failed OverconstrainedError facingMode; all eight engine requests rejected same constraint. WebKit all three probes OverconstrainedError; both safely ended, no external/missing requests or page errors. Desktop touch issue not exercised in successful camera mode. Separate application rule fixtures from real original-engine smoke and physical acceptance. Integration can pass only a clean positive camera lifecycle or narrowly classified independently evidenced unavailable-camera path (explicit failed callback, terminal safe state, no live tracks, no cleanup/network/page errors); report separately, never imply camera validation. Production interaction rules extracted for deterministic fixtures; no injected engine poses. Private physical acceptance guide added, no HTTPS host provisioned or public distribution approved. No game edits.

### Passing split baseline and retry diagnostics (pending)
Run [48465052036](https://github.com/mippi-the-dork/webxr/actions/runs/48465052036) passed 960 interaction combinations, 10 generation checks and classification fixtures; both original-engine browser tests passed as camera-unavailable-handled, no network/missing/page errors. Camera lifecycle and physical tracking false. Next preview permits same-page Retry AR after successful synchronous stop/module removal, blocks retry on cleanup exception, retains selected tile state but requires fresh placement, guards startup timer by generation. Bounded application diagnostic report includes attempts, camera callbacks, elapsed first video/normal status, state and event history; no imagery/device IDs/engine internals. Browser smoke repeats actual original-engine unavailable-camera path ten times on same page and validates diagnostic output; positive camera retry and late physical resource release remain unverified. No physical host or game changes.

### Retry failure and conventional board (pending)
Run [48473176040](https://github.com/mippi-the-dork/webxr/actions/runs/48473176040): 960 rules passed, initial camera-unavailable path passed in both, both failed attempt two with generic retry assertion, no external/missing/page errors. Root cause unknown; not proof of engine incompatibility. New reports retain individual failed predicates and complete second-attempt diagnostics, keep CI red if retry fails. Added regular 2D 25-tile board sharing selection set, enabled only loading/idle/ended, hidden during AR, duplicate protection. Explicit fresh-page reload preserves tile identities through one-shot sessionStorage, not tracking; test checks identities and score. Added same-task start/cancel test and checks for terminal state/no live observed tracks after 1 s. No successful physical camera or late cleanup claim. No private host provisioned, no proprietary changes or game edits.

### Configuration-once and deferred startup cancellation (pending)
Run [48474571173](https://github.com/mippi-the-dork/webxr/actions/runs/48474571173): 960 rules, initial engine camera-unavailable path, conventional selection/deduplication and fresh-page tile restoration passed both browsers. Both retry attempts 2 failed with public error `Scale can only be changed before calling XR8.run()`; both immediate start/stop tests hit asynchronous null canvas exceptions. Fix configures scale/controller once per page, logs configuration, asserts one configuration across retries. Cancel during pending startup now blocks interaction immediately and defers stop until failed/exception/desktop callback or active+video readiness, avoiding immediate stop during incomplete initialization. At existing 20 s startup deadline, reload page instead of stopping incomplete pipeline; best-effort session storage preserves board and recovery message. Cancellation test requires immediate gate and eventual clean terminal state for known unavailable-camera case; deadline reload and physical late camera release not yet tested. No engine modifications or error suppression, no games edited or host provisioned.

### Passing lifecycle baseline and physical preparation (pending)
Run [48475200296](https://github.com/mippi-the-dork/webxr/actions/runs/48475200296) passed all stages: 960 rules, ten camera-unavailable attempts per browser, configuration once, fallback/deduplication, fresh-page restore, deferred cancellation and diagnostics, zero page/network/missing errors. No actual camera acquisition; prior positive-camera touch issue remains open. Added application callback timing and readiness metrics, bounded interval histogram and deterministic fixtures; diagnostic DOM serialization throttled during active session. Metrics are not display FPS or physical tracking. Added authenticated HTTPS local static server, explicit interface and trusted certificate inputs, no public deployment, manual certificate/firewall setup required. Physical guide updated. New tests pending; no changes to games or independent tracker.

### Physical preparation and HTTPS checks (pending)
Run [48475868389](https://github.com/mippi-the-dork/webxr/actions/runs/48475868389) passed 960 rules, timing fixtures, 20 camera-unavailable attempts and both cancellation/fallback/restore paths; zero page errors, zero timing samples as expected without active camera. Added private HTTPS synthetic fixture test with verified test certificate, auth, MIME, HEAD, method rejection, missing paths and traversal/symlink rejection; server restricts bind to private/loopback IPv4 and TLS files outside staged directory. Added native PowerShell staging (Windows runtime unverified), certificate trust instructions, readiness label and JSON save action. No actual server provisioned, no certificate installed, physical AR unverified. No proprietary changes or game edits.

### Confirmed HTTPS baseline and Windows launch (pending)
Run [48478046308](https://github.com/mippi-the-dork/webxr/actions/runs/48478046308) passed 12 HTTPS request cases with verified TLS, 960 application cases, timing fixtures, 20 unavailable-camera engine attempts, cancellation, fallback and restore, no browser errors. Added native Windows staging CI, independent manifest verification on Linux/Windows, Windows launcher using existing trusted TLS certificate and random temporary password; no automatic firewall or certificate changes. Added browser JSON download assertion. Real authenticated HTTPS engine asset delivery still pending (synthetic server fixtures only). Certificate issuance, physical camera and deployment remain unverified; no engine inspection or game edits.

### Cross-platform baseline and authenticated asset delivery (pending)
Run [48478619441](https://github.com/mippi-the-dork/webxr/actions/runs/48478619441) passed Windows and Linux staging (17 engine files and 9 required assets each), 960 rules, 12 HTTPS synthetic requests, 20 camera-unavailable attempts, and both JSON exports. Added optional OpenSSL-based seven-day private test CA/IP certificate generator (no trust installation, CA key removed after issuance), authenticated HTTPS byte/hash checks for every real staged engine file and seven application files, and condensed initial Windows/phone instructions. Real HTTPS byte delivery is not browser engine startup over TLS; physical test remains mandatory. Windows launcher now prints staging directory. No public hosting, engine inspection, proprietary changes or game edits. New CI pending.

### Public game-only feasibility test
User authorized standalone minimal gameplay test on existing GitHub Pages instead of private device hosting. Run 48479026490 passed authenticated original byte delivery (17 files, 30,986,202 bytes), 7 supporting assets, Linux/Windows staging and previous browser regressions. Public ar-test uses official documented jsDelivr package pinned 1.0.0 (https://8thwall.org/docs/engine/overview), original unchanged engine, visible attribution and linked original license. No engine binary committed, no public tracker toolkit, no independent tracking comparison, no modifications to Scoop Loop or Tactical Gym. Minimal 25-tile selection game with same readiness, cancellation, fallback and diagnostics. Public URL intended https://mippi-the-dork.github.io/webxr/ar-test/; Pages propagation and physical device tracking not yet verified. Private tools retained as optional. External CDN availability is a dependency; no paid account or local certificate for players. Subject to applicable license terms; not a legal clearance for competitive development.

### First physical game test and full-window fix
User report: GitHub Pages CDN 1.0.0 successfully acquired live camera (2191 ms from start), NORMAL readiness at 25205 ms (not post-permission timing), 1199 callback intervals at 31.4 Hz mean, p95 44 ms, max 72 ms, 386 >33.33 ms, 15571 ms readiness, zero observed losses. Conventional play worked; user reported board placement, but camera tiny upper-left under HUD prevented AR interaction. No physical scale, release or rendering FPS verified. Public-only revision 2 adds documented XRExtras.FullWindowCanvas pipeline before render modules, official xrextras CDN major 1, reduced pointer-transparent HUD, lower controls, hidden disabled buttons, and canvas CSS/backing/renderer viewport/engine resize diagnostics. No engine code inspection, no changes to private test suite or games. Retest full-window rendering and touch before physical acceptance. CDN helper availability and physical resize behavior unverified.
