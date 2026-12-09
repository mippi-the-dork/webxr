# Experimental visloc marker provider
Opt-in AR Lab only. Existing games and providers are unchanged.
The pinned WASM package is not shipped by this change. For an isolated local test,
run tools/ar-visloc-build.sh using the pinned upstream source described in VISLOC-BUILD.md,
then copy its pkg directory to the repository root as pkg/. Serve over localhost
or HTTPS. Do not publish binaries until notices and distribution review are complete.
The lab checks for the local WASM package; the mode is disabled when absent.
Requires a matching local camera calibration and a measured stationary square marker.
Phone camera-to-IMU rotation follows pinned upstream phone demo; translation is
explicitly approximated as zero. Nominal IMU and camera rates are 60/30 Hz.
The provider uses the existing camera lifecycle, marker detector, bridge, and
tracking gate, with one worker request and one replaceable pending image.
No automatic timing correction, raw capture, markerless plane placement, or
game integration is enabled. Hiding the page or changing camera configuration
requires restart. Recorded input/browser checks are not physical phone validation.
