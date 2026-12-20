# Runtime behavior

The host process keeps an input buffer for serial data and processes complete newline-delimited frames. The buffer is capped at 4096 bytes to avoid unbounded growth when input is corrupted.

If a valid frame is not received for `TIMEOUT` seconds, all control states are reset to zero. This prevents stale serial input from continuing robot movement.
