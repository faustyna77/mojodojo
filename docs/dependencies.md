# Dependencies

The web app uses Three.js and Vite, installed with `npm install`. Node.js 22.12+ (or 20.19+) is required. Playwright supplies browser tests (`npx playwright install chromium` before the first run).

Firmware dependencies are supplied by ESP-IDF through PlatformIO's `espressif32` platform. The component declares `esp_driver_touch_sens` explicitly.

MuJoCo, Menagerie and pyserial are no longer needed. Desktop Chrome or Edge with Web Serial is needed only for ESP32 USB input; on-screen play does not require Web Serial.
