# Diagnostics

The firmware prints RAW smoothed values before each T frame. Use a serial monitor at 115200 baud to inspect them, then close the monitor before connecting the browser.

In the piano, six meters show normalized electrode levels. Connection status distinguishes raw dynamics, T-only input and stale data. Adjust the browser threshold if untouched electrodes sound or touches are not detected. Graphics failures appear in the browser console and expose a fallback message while the note buttons remain playable.
