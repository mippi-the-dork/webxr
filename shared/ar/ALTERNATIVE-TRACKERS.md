# Alternative markerless tracker evaluation

Research only. No runtime dependency, game integration, provider preference, or save change. The one-hour soak is omitted by owner request.

## Candidate screen

- [visloc-rs](https://github.com/rsasaki0109/visloc-rs): first candidate. Project declares MIT OR Apache-2.0; Rust Basalt-derived monocular VIO, browser WASM and native replay. [Live demo](https://rsasaki0109.github.io/visloc-rs/slam/) describes portrait initialization, calibration, optional threads and recording. Demo telemetry and upload must NOT be carried into our implementation. Verify transitive licenses and exact source revision before vendoring. Single-threaded operation without cross-origin isolation is a required gate for our static hosting. Plane detection and persistent anchor behavior are not established by the demo.
- [OpenVIO](https://github.com/93won/openvio): MIT C++ estimator, monocular pinhole/fisheye, online camera/IMU time offset and extrinsic calibration. Native replay candidate; browser port not established. Verify dependency licenses.
- [Basalt](https://gitlab.com/VladyslavUsenko/basalt): BSD-3-Clause upstream; useful native reference, direct browser port would be substantial.
- Current ReactVision tinyvio remains baseline; its standalone source availability is unverified. Do not confuse unrelated projects of the same name.
- AlvaAR, ArgusAR, OpenVINS and ORB-SLAM3 excluded from shipping consideration due to GPL constraints on licensing flexibility, not because GPL forbids commercial use.

## Fair comparison

Use the existing Monado short up/down, panorama, back-and-forth and mapping-hard manifests and independent camera truth. See VALIDATION.md for archive checksums and conversion. Preserve original timestamps, frame dimensions, calibrated intrinsics and synchronized IMU. No reference pose enters the estimator. Verify accelerometer convention, gyroscope units, camera/body axes, camera-to-IMU rotation AND translation against original calibration before conversion. Existing tinyvio replay only accepts rotational extrinsics; report both matched-input rotation-only and full-extrinsic candidate runs separately. Do not infer that headset measurements transfer to phones.

Emit one row per original camera frame, including initialization/loss rows, normalized time, metric status, camera-world position in metres, camera-world XYZW orientation in the same camera convention, processing time and error flag. Use shared replay.mjs trajectoryMetrics, stabilityMetrics and assessReplay. Keep first-pose alignment without scale fitting. Compare full timeline acquisition, coverage, losses, errors, and shared-frame error as a supplemental metric; do not discard failed sequences or compare late-only segments as equivalent. Use unchanged thresholds (3s acquisition, 90% post-init coverage, 5cm position RMS, 2deg rotation RMS, 10% scale error and at least 10cm reference excursion). Surface geometry remains a separate untested gate.

## Promotion gates

1. Pin upstream commit and dependency lock, audit licenses, build reproducibly and run offline reference replay.
2. Verify adapter transforms with independent analytic poses, then compare all four recordings with tinyvio. No threshold tuning against evaluation trajectories.
3. Verify local WASM startup in Chromium and WebKit, including non-isolated single-thread execution and no outbound requests. No upstream demo telemetry or upload UI.
4. Add lab-only provider if justified. Reuse camera, calibration, timing, lifecycle, input gate and diagnostics. Pose-only tracking must not advertise surface placement: require independently verified bounded plane geometry before placement. Do not switch coordinate origins automatically.
5. Run existing fault, rendered alignment and game regression suites before physical Android/iOS comparison. No game defaults change without measured evidence.

## Current evidence

Candidate documentation reviewed; existing replay contract inspected. No candidate build or trajectory run yet: the current execution container cannot resolve GitHub and has no Rust toolchain. No candidate source or binary has been vendored. Upstream benchmark numbers are not directly comparable to our Monado results. Browser compatibility, plane geometry and performance are unverified. Existing providers remain untouched.
