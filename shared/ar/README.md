# Shared AR tracking

One tracking contract for current and future WebXR Playground games. No game
progress, game storage, URL changes, network API, account or cloud tracking service.
Three.js remains the game renderer; tracking providers are independent.

## Providers

- **native**: WebXR immersive AR with hit test and DOM overlay; renderer owns
  its XR loop and camera. Shared native helpers are used by Scoop Loop.
- **tinyvio**: experimental camera + motion based world/surface tracking,
  using Viro Web Renderer 1.4.1's tracking-only session. Our scene adapter
  consumes poses and calibration rather than creating a Viro renderer.
- **mindar**: experimental image tracking with MindAR 1.2.5's low-level
  controller, not its bundled Three.js renderer (which uses obsolete Three
  exports). Uses a local .mind target and a measured printed width.

Both fallback providers have local dependencies. They run separately, not as a
simultaneous tracking fusion engine. Camera and motion permission require a
secure context; request motion permission directly from a gesture. Do not load heavyweight tracking engines
or start a provider before the user chooses AR. Native is preferred if supported.

## Contract

Import from shared/ar/index.mjs (or provider modules directly for gesture-safe
preloading). Construct with {renderer, overlay, onEnd} (native), or
{THREE, container} (tinyvio), or {THREE, container, targetUrl, widthMeters,
targetIndex} (image). Start from a user gesture, await start(), poll sample(frame)
during rendering, then await stop() to release resources. Each provider exposes
id, mode, available(), start(), sample(), stop(). Use one at a time.

Frames use a right-handed Y-up, metre-based Three.js/WebXR convention,
column-major matrices, with camera looking down -Z. Native uses the XR
renderer camera; its sample additionally exposes the native viewer pose.
Camera providers return cameraMatrix, projection (WebGL projection),
videoSize and placementMatrix (Y-up world anchor). Fit the video and canvas to
the same rectangle; the lab uses contain rather than crop. For a full-screen
transparent Three.js canvas, BrowserARView from browser-view.mjs adjusts the
projection for centered CSS object-fit: cover, resizes the renderer and returns
a center-screen ray only on valid tracking frames. For image tracking
the image is the origin: a centered horizontal XZ board, with +Y out of the
image. The physical image width establishes the scale.

Only render/place/interact when tracking is 'tracking'; hide content and
disable input otherwise. The tinyvio provider requires full metric confidence.
Reposition/exit/restart on rotation or tracking failure. Tinyvio's intrinsics are
estimated when uncalibrated, its planes may be inferred, and drift is possible;
its hit testing is bounded by estimated plane polygons or extents, not independently verified physical boundaries.
Image tracking requires the target to remain visible. No fallback from one
provider to another automatically; anchors cannot be assumed to share origins.

## Integration and testing

The standalone AR Tracking Lab at /ar-lab/ is the first consumer. The local calibration lab at /ar-lab/calibration.html estimates pinhole intrinsics from a printable square target. An optional locally saved profile can be supplied as calibrationProfile to SurfaceProvider; it is opt-in in the lab only, with exact camera matching and no automatic game integration. It has a
20 cm reference board, 25 interactive tiles, reticle placement and copyable
diagnostics. It does not touch Scoop Loop storage. The local compiler at /ar-lab/compiler.html
creates .mind files from user-provided images without uploading them. Scoop Loop uses the native session and frame helpers and BrowserARView for
explicit opt-in experimental surface and image modes. Native stays recommended
when available. The game freezes order simulation when tracking is lost and
resumes when it is recovered; exiting restores 3D in the same game instance.
No save schema, URL, or progression keys changed. Fallback modes still require
physical Android and iOS validation before being advertised as supported.

On an Android Chrome and iOS Safari device: start, allow permissions, scan a
textured table, place the board, check scale against a ruler, walk around,
tap tiles, lose tracking, recover, rotate, stop and start again. For image tests
print the target (default width 15 cm), verify actual width, then enter it in
the lab. Cover/uncover the image and verify content/input are disabled when
lost. Copy reports for failures. Do not advertise fallback support until
validated on physical devices.

## Licenses and supply chain

Local vendor snapshots are pinned, not fetched from a CDN at runtime.
See vendor/README.md for sources and scope. MIT license notices must be retained.
Viro's README identifies its bundled tinyvio engine as MIT, but a public
standalone source repository has not been verified. Treat the source availability
as an outstanding dependency risk, and avoid the proprietary 8th Wall binary
and GPL dependencies for this implementation.

## Reliability tools

`ManagedProvider` wraps browser providers with cancelable startup, late cleanup and background input suppression. The browser app can return to 3D even if the OS permission prompt is still open; a later grant is cleaned up without reviving the old session. The tracking lab includes bounded, local-only JSON diagnostics and a separate raw-sensor WASM replay page. See [VALIDATION.md](./VALIDATION.md) for test commands, recording format, dataset options, limitations and physical release gates.

The lab also has an opt-in synchronized timing path (SurfaceProvider option synchronizedTiming: true) with fresh camera scheduling, causal motion queues and pose readiness. A recovered pose does not prove anchor continuity; use AnchorConfirmation from timing.mjs to block input until alignment is checked. The default game path is unchanged pending device validation. See VALIDATION.md for the timing matrix and limits.

## Experimental marker-assisted surface mode

The lab's fourth provider is an opt-in hybrid, using the same camera frame and
intrinsics for the square fiducial detector and synchronized tinyvio. No second
camera stream, new tracking dependency, cloud service or game integration.
The reusable entry point is `makeProvider('marker', {THREE, container,
markerWidthMeters: .15, calibrationProfile})`. The original provider IDs and
game defaults remain unchanged. This is a single known square marker, not
arbitrary-image hunting or a general replacement for MindAR.

Print [marker-target.svg](../../ar-lab/marker-target.svg) at actual size (measure
the **black square**, not the paper or white margin). Lay it flat on a textured
surface, leave it stationary, and enter the measured width. With the marker
visible, place the board at its center. Move sideways while maintaining sight
of the marker and wait for scale lock. The direct pose uses marker corners,
physical width and camera intrinsics. Local calibration is recommended:
estimated intrinsics still permit testing but do not establish accurate camera
geometry. A moving marker invalidates the stationary-world assumption.

A similarity transform maps same-frame full-confidence VIO poses into marker
coordinates, with a fitted scale, rotation and translation. It requires at
least six spatially distinct paired observations, a minimum 8 cm marker-space
baseline, stable gravity alignment and a hold-out check. Rigid pose matrices
and board dimensions are preserved; only the VIO translations are scaled.
While the marker is visible, direct marker pose is used rather than extrapolation.
When it leaves view, the transformed VIO pose and bounded surface hit can be
used for at most 3 seconds or 50 cm from the last observation, whichever comes
first. VIO loss, stale frames, a conflicting marker observation or a camera
configuration change invalidates the bridge; return to the marker. On recovery,
check previously placed content before resuming interaction. These conservative
lab thresholds are engineering guards, not measurements of tracking accuracy.

### Shared interaction policy and device validation

Consumers can opt into `TrackingGate` from `shared/ar/index.mjs`. For each
provider sample call `gate.update(sample, placed)` and render from
`visible`/ `placementMatrix`. Use `canInteract` for placed-board input,
`needsConfirmation` to inspect an anchor after loss, and `gate.confirm()`
only following explicit user confirmation. Call `gate.interrupt()` on
backgrounding. The gate does not own the board, save data or provider
selection, and is not an automatic switch between coordinate systems.
The lab uses this policy; game integrations are unchanged.

The [guided validation page](../../ar-lab/validate.html) supports measured
physical board and drift observations and aggregated diagnostic JSON export
across the modes. Use it alongside the lab. See VALIDATION.md for the
stress, oracle, virtual endurance and browser test results and release gates.

### Session hardening and custom image targets

All browser providers now require recent distinct delivered camera frames
(requestVideoFrameCallback, or the delivered-frame counter fallback; never
the playback clock). The original surface path additionally requires recent
finite motion events. Camera identity, dimensions, orientation and reported
zoom changes latch a restart requirement, even when the original values
return. NativeProvider supports ManagedProvider cancellation and releases late
sessions and hit sources without attaching a canceled session to the renderer.
All placement and camera matrices must be finite rigid transforms.

ImageProvider uses the pinned MindAR 1.2.5 detector and tracker with a bounded
single-frame solver, three distinct valid poses before readiness, rigid pose
smoothing and an isolated same-origin iframe for its TensorFlow/WebGL caches.
The worker is stopped, the in-flight input tensor disposed, the realm removed
and the camera released on exit. A worker timeout requires a restart. The
image compiler also uses a disposable realm, supports cancel/timeout, and
produces local files. Test a compiled .mind file directly in the tracking lab
without adding it to a game or uploading it. See VALIDATION.md for the
repeatable developer screening suite and observed results. No new remote
service, dependency, provider preference or save schema was introduced.

### Fault isolation and imported tracking data

The shared browser compositor and managed native provider treat graphics
context loss as a restart-required condition, not fresh tracking. The lab
also stops camera capture on renderer loss; a restored GPU requires a new
session. Image tracking monitors graphics contexts inside its disposable
engine realm. Imported .mind files are bounded and checked for the pinned
compiler's v2 format before camera startup, and the compiler checks exported
targets before offering downloads. The offline sensor replay parser rejects
malformed calibration, timestamps and observed poses before running WASM.
See VALIDATION.md for the repeated-session, corruption and graphics tests.

### Image tracking optics (experimental)

The existing local camera-calibration profile can also be used by
ImageProvider through the optional calibrationProfile parameter.
Only an exactly matching profile is used; default game callers
retain estimated intrinsics. The lab exposes this option for image
tracking and reports the calibration source. Synthetic visual stress
benchmarks quantify the effects of focal and principal-point mismatch,
lighting, obstruction, noise and rapid motion in VALIDATION.md.

For timing and recovery regression, `tools/ar-recovery-cycles.mjs` runs
repeated visual obstruction, frozen feed and delayed capture metadata
through the real image and marker providers; `tools/ar-sensor-stress.mjs`
replays seeded timing, noise and optics errors against a recording.
Freshness diagnostics expose the selected timestamp source and rejected
delivery counts. Callback arrival is still a best-effort fallback on
browsers without usable timestamps; it is not measured sensor latency.
See VALIDATION.md for results and limitations.

Camera optical changes now require a new tracking session; viewport
resizing alone does not. Optional compiled-target details report feature
distribution, not recognition quality. See VALIDATION.md for compound
fault fixtures, target-diversity checks and independent offline
parameter/resolution screening. Live browser tests remain necessary
for new camera-configuration handling.
