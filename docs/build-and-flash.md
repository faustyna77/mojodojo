# Build and flash

From the repository root, use PlatformIO with the configured environment:

`platformio run`

Upload to the connected ESP32 with:

`platformio run --target upload`

Open the serial monitor at 115200 baud with:

`platformio device monitor --baud 115200`

PlatformIO was not installed in the delivery environment, so hardware compilation and flashing must be performed on a machine with the ESP-IDF toolchain and an attached ESP32.
