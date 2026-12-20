# Dependencies

Firmware dependencies are supplied by ESP-IDF through the `espressif32` PlatformIO platform. The component declares `esp_driver_touch_sens` explicitly.

The host controller requires Python packages `mujoco` and `pyserial`. Install them in a local virtual environment. The controller also requires a separate MuJoCo Menagerie checkout, described in [simulator.md](simulator.md).
