# Procedural audio foundation

Extracted from the user-supplied Wreckoning Master Audio Production Studio. Original standalone studio preserved in studio.html. Source is dependency-free JavaScript; output is Float32 PCM at 48 kHz. The studio exports 24-bit WAV. The actual registry contains 706 assets, not the advertised 708 (B02 has 348).

Import listPresets and renderPreset from index.mjs. Render using relative path from preset metadata. Returns channels, peakDbfs and metadata; voice rendering may update the copied sample count. Rendering is synchronous and intended for offline or worker use, not per-frame gameplay. No cache or AudioContext is created by this module. Run node shared/procedural-audio/test.mjs to validate the entire catalog.

This pass does not change gameplay playback, launcher, audio mix, synthesis algorithms or existing presets. Loop seams, subjective quality, licensing, event mapping and memory/performance budgets require further validation. The source claims original synthesis without third-party samples; independent rights verification is outstanding.

## Worker rendering (Pass 84)

Use createRenderService from render-service.mjs. request(path, priority) returns a Promise for PCM; duplicate in-flight requests share one Promise. Higher priorities run first among queued jobs; the current render is not interrupted. peek(path) reads cached PCM synchronously. preload(paths) submits sequentially and returns per-path status, not PCM. close() terminates the worker and rejects pending work. Defaults: 32 MiB PCM cache, 64 outstanding jobs including the active job, 30-second timeout. Set maxBytes to 16 MiB on constrained devices. Oversized results are delivered but never cached. Cache evicts least recently used entries. Active playback buffers, temporary worker allocations and externally retained PCM are not covered by this budget. Worker errors and timeouts reject requests; later requests can create a replacement worker. No synchronous fallback rendering on the main thread. Existing game audio remains unchanged until integration. Browser and device performance still need measurement.
