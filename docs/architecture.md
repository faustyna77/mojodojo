# Architecture

- `src/main.c`: scans six ESP32 channels and emits RAW and T frames every 20 ms at 115200 baud.
- `web/protocol.js`: validates frames, bounds partial-line buffering and normalizes raw readings.
- `web/main.js`: maps electrodes, screen pointers and keyboard keys to independent note sources; handles USB lifecycle and a 600 ms serial watchdog.
- `web/scene.js`: Three.js keyboard geometry, raycasting, lights, shadows and active-key feedback.
- `web/audio.js`: Web Audio harmonic piano synthesis, envelopes, per-source gain and master compression.

Each input source owns a voice, so releasing an electrode does not silence another finger playing the same note. Pointer cancellation, focus loss and hidden documents release active notes. Fresh ESP32 frames can restart held notes when the page is visible. USB timeout releases only electrode voices.
