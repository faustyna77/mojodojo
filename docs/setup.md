# Setup

1. Install PlatformIO with ESP-IDF support.
2. Build and upload the firmware for `esp32doit-devkit-v1`.
3. Identify the ESP32 serial device and set `PORT` in `TouchBot/main.py`.
4. Create a local Python environment and install MuJoCo plus pyserial.
5. Clone MuJoCo Menagerie next to this repository as `mujoco_menagerie/`.
6. Run `python TouchBot/main.py`.

The default serial port is macOS-specific and may need to be changed on another machine.
