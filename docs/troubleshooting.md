# Troubleshooting

- No sound: click or touch a piano key first, check the volume slider and system/browser audio settings.
- No 3D piano: enable WebGL 2 / hardware acceleration; use the note buttons as a fallback.
- ESP32 button disabled: use desktop Chrome/Edge on localhost or HTTPS. Mobile browsers and other browsers may lack Web Serial; on-screen play still works.
- Cannot open USB: close PlatformIO/other serial monitors and select the correct device. The board may reset and briefly recalibrate on connect.
- Notes sound without touch: lower the browser threshold. If touches do not register, raise it while watching raw values.
- Touch dynamics seem uneven: electrode geometry and grounding affect capacitance. The app maps signal amplitude to volume, not calibrated physical force.
- Slow notes: upload the firmware's 20 ms sampling version. Old 200 ms firmware still works but responds more slowly.
- Disconnected cable: electrode notes release after a serial error or a 600 ms timeout. Reconnect using the ESP32 button.
