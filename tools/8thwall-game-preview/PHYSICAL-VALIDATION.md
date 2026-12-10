# Private physical AR acceptance
This is a game-only test of the original engine. Do not publish the staged distribution or use it for independent tracker research. Public redistribution approval remains separate.

## Developer setup
Use a Bash environment with Node/npm and the repository checked out. From the repository root:
```sh
bash tools/8thwall-game-preview/prepare.sh /tmp/private-game-preview
```
Choose a new output path outside the checkout. Serve that directory using an existing private HTTPS host with a certificate trusted by the phone. Restrict access to authorized testers; do not use a public tunnel or GitHub Pages. Preserve original engine files and notices. No phone app or npm installation on the phone is needed. Hosting is not provisioned by this repository.

## First device session
1. Open the private URL in Android Chrome or iOS Safari. Record device/browser/OS and orientation.
2. Tap Start AR; grant camera/motion access. Record status and whether live rear-camera imagery appears.
3. In a textured, well-lit room, slowly aim toward the floor. Record time from granted permissions to placement readiness; target 3 s with sufficient features.
4. Place board on estimated ground plane; measure 197 mm width using a physical ruler (target error <=10 mm). This is not a tabletop detector.
5. Tap distinct tiles; confirm score increments once per tile. Observe stationary drift over 30 s (<=10 mm); quantitative jitter needs a separate measurement method, not visual estimation.
6. Interrupt tracking, verify interactions blocked and alignment confirmation required before continuing. Record recovery time (target <=2 s when recoverable).
7. Exit AR; confirm camera indicator clears. Use Retry AR and repeat ten times; if retry fails, use Reload AR engine to preserve selected tiles while creating a fresh page. Same-page engine reuse remains experimental; the prior CI retry failed because engine scale configuration was repeated. The fix configures once per page. Record whether retries succeed without reload.
8. Cancel during startup. Interactions must immediately disable; the application waits for the engine startup outcome before requesting stop. If no outcome arrives before the 20-second startup deadline, it reloads the page to abandon the pending session and attempts to preserve the board. Verify camera indicator clears. Deny camera access and repeat; record clear failure and disabled interaction. Test backgrounding and orientation changes separately.
9. If stable, try ten minutes of play. Record frame timing if measured; target >=30 FPS. Do not mark unmeasured metrics passed.
10. Remove staged files when testing ends according to applicable license obligations.

## Conventional fallback
Choose Play without AR while the engine is loading, idle or ended. Select tiles on the regular 2D board; repeated taps do not increase score. Start AR hides the regular board; exiting AR allows it again. Reload AR engine explicitly preserves selected tiles through session storage (no tracking state). This is a prototype, not yet integrated with either game.

## Diagnostic report
Open Test diagnostics and tap Copy report after a session or failure. Paste the JSON alongside the physical observations below. It contains application state, camera status callbacks, elapsed startup timing and bounded event history, not camera imagery, sensor streams, device IDs or engine internals. Startup timing starts at the Start AR gesture, so it includes permission interaction and is not the post-permission acceptance metric. The report does not certify camera release, tracking accuracy or physical performance.

## Report
Device / OS / browser:
Camera acquisition and release:
Floor placement and measured width:
Acquisition/recovery times:
30 s drift / measured jitter:
Interaction / confirmation:
Ten start-exit cycles:
Permission denial / background / orientation:
Frame timing / endurance:
Errors and observations:
Unmeasured or blocked requirements:
