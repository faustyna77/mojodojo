# Piano controller

The browser maps GPIO4/13/14/27/32/33 to C4/D4/E4/F4/G4/A4. Simultaneous touches produce chords. Raw readings below the adjustable threshold produce a level `max(0.08, (threshold - raw) / threshold)`, clamped to 1; other readings are silent. With T-only firmware, touched electrodes use a fixed level of 0.65.

On-screen raycasting selects the piano key. The front of a key gives a higher volume than its back; supported pens use reported pressure. The note buttons below the 3D view also work if WebGL is unavailable.

The old `TouchBot/main.py` entry point now launches Vite; it no longer imports MuJoCo or opens serial itself.
