# Diagnostics

The firmware prints one `RAW:` diagnostic line containing six smoothed touch values before each serial control frame. Use these values to tune `TOUCH_THRESHOLD` when an electrode does not reliably change state.

The host controller logs the most recent electrode state and the three actuator targets twice per second.
