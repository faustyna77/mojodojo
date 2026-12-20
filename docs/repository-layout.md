# Repository layout

- `index.html`, `web/` — Three.js piano, Web Audio synthesis, Web Serial and styles.
- `package.json`, `package-lock.json` — web dependencies and development/build/test commands.
- `tests/`, `playwright.config.js` — browser integration tests.
- `src/main.c` — ESP32 touch firmware.
- `src/CMakeLists.txt`, `CMakeLists.txt`, `platformio.ini` — ESP-IDF / PlatformIO configuration.
- `TouchBot/main.py` — optional compatibility launcher for the web application.
- `docs/` — setup, firmware, protocol and application documentation.

Generated builds, node_modules, test reports and local environments are excluded from Git.
