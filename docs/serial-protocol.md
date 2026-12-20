# Serial protocol

The ESP32 writes diagnostic lines and one machine-readable frame per sample:

`T,<left>,<right>,<up>,<down>,<close>,<open>`

Each value is `0` or `1`. The Python parser rejects malformed frames, non-integer values, and values outside this range. Use 115200 baud.
