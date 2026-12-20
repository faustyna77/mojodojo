# Firmware behavior

The ESP32 firmware configures six touch channels, enables filtering, performs three stabilizing scans, then starts continuous scanning.

Every 20 ms it reads each channel and emits both RAW values and a binary T frame. A reading below TOUCH_THRESHOLD (500) is touched. Read errors are reported as UINT32_MAX and inactive in T. The browser independently applies its adjustable threshold to RAW values. Older firmware sampling every 200 ms remains compatible, with greater playing latency.
