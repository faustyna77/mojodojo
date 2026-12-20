# Runtime behavior

The browser handles newline-delimited RAW and T frames and limits incomplete lines to 4096 characters. Valid raw readings take priority over T states for 300 ms, allowing both frame types from existing firmware to coexist. Invalid and diagnostic lines do not refresh the watchdog.

If no valid frame arrives for more than 600 ms, electrode voices are released. USB disconnect also releases them and closes the port. Focus loss and document hiding release all notes. Audio starts only after a user gesture. Multiple independent input sources can hold the same note.
