# Setup

1. Install Node.js 22.12+ (or 20.19+), then run `npm install` in the repository root.
2. Start the Three.js piano with `npm run dev` and open its localhost URL.
3. Play with touch, mouse, or A W S E D F T G Y H U J K.
4. For physical electrodes, build/upload the ESP32 firmware using [build and flash](build-and-flash.md).
5. Close any serial monitor, then click “Podłącz ESP32” in desktop Chrome/Edge and choose the USB device.

Web Serial needs localhost or HTTPS. MuJoCo, Menagerie and Python packages are no longer required. `python3 TouchBot/main.py` remains an optional launcher for Vite.
