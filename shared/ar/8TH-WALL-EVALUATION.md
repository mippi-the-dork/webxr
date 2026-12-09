# 8th Wall game-use evaluation

## Decision and scope

Evaluate markerless world tracking as an optional capability for Scoop Loop and Tactical Gym, not as a means of developing or improving independent tracking engines. No proprietary package has been downloaded, executed, copied into this repository, or approved for deployment.

Candidate: @8thwall/engine-binary 1.0.0, upstream distribution repository revision e1421ae742a9c5d654871367c64c1de3ad044caf. The repository package manifest identifies this version; registry artifact integrity and runtime compatibility remain unverified.

## License gate

- [Pinned binary license](https://github.com/8thwall/engine/blob/e1421ae742a9c5d654871367c64c1de3ad044caf/LICENSE)
- [Official license explanation](https://8thwall.org/docs/open-source/)
- [Official engine overview](https://8thwall.org/docs/engine/overview)

The MIT engine excludes standalone SLAM. The distributed binary includes world tracking but is separately licensed. Section 1.1 permits original-form use in games, subject to restrictions. Section 1.2 restricts competitive development, modification, reverse engineering and certain commercial products. Section 1.3 requires attribution and preservation of notices. Sections 7.2–7.3 allow termination on five days' written notice and require destruction of copies. Section 5 includes indemnification obligations.

Because this repository also contains an independently developed tracking implementation, obtain written clarification from Niantic Spatial about game-only evaluation and integration while independent AR research continues separately. The developer must review and accept applicable terms before binary download; public distribution is a separate decision. Do not use the proprietary engine or its documentation to improve, train, reverse engineer or benchmark independent tracking implementations. Do not publish an engine-based SDK or toolkit. This document is a technical risk review, not legal advice.

## Game acceptance test plan

After the license gate is resolved, create an isolated game-only test page, excluded from default deployment, using the unmodified distribution and documented API. Use a fixed-size interactive board (197 mm wide, 40 mm tile width, 37 mm pitch), with placement, tile interaction, and game state preservation. No raw camera capture or proprietary diagnostic export. No cross-tracker comparison.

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
