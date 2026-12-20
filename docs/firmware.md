# Firmware behavior

The ESP32 firmware configures six touch channels, enables filtering, performs three stabilizing scans, then starts continuous scanning.

Every 200 ms it reads the smoothed value for each channel. A value below `TOUCH_THRESHOLD` (500) is reported as touched. Read errors are reported and represented as an inactive electrode in the serial frame.
