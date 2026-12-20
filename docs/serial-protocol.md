# Serial protocol

115200 baud, newline-delimited text, six channels in GPIO order 4, 13, 14, 27, 32, 33 (C4, D4, E4, F4, G4, A4).

Each firmware sample emits:

```text
RAW: 650, 200, 700, 710, 680, 690
T,0,1,0,0,0,0
```

RAW fields are unsigned 32-bit smoothed sensor readings. ESP32 V1 readings decrease on touch. UINT32_MAX means read failure and is interpreted as silent. T fields must be exactly 0 or 1. Other log lines and malformed frames are ignored. Both LF and CRLF and fragmented USB packets are supported.

The piano derives dynamic volume from RAW readings with an adjustable browser threshold (default 500). RAW is preferred when received within 300 ms; T-only streams use fixed volume. The browser slider does not change the firmware's threshold for T frames. Missing valid frames for over 600 ms silence electrode notes.
