# Procedural audio foundation

Extracted from the user-supplied Wreckoning Master Audio Production Studio. Original standalone studio preserved in studio.html. Source is dependency-free JavaScript; output is Float32 PCM at 48 kHz. The studio exports 24-bit WAV. The actual registry contains 706 assets, not the advertised 708 (B02 has 348).

Import listPresets and renderPreset from index.mjs. Render using relative path from preset metadata. Returns channels, peakDbfs and metadata; voice rendering may update the copied sample count. Rendering is synchronous and intended for offline or worker use, not per-frame gameplay. No cache or AudioContext is created by this module. Run node shared/procedural-audio/test.mjs to validate the entire catalog.

This pass does not change gameplay playback, launcher, audio mix, synthesis algorithms or existing presets. Loop seams, subjective quality, licensing, event mapping and memory/performance budgets require further validation. The source claims original synthesis without third-party samples; independent rights verification is outstanding.
