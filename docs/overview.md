# Overview

TouchBot connects six capacitive electrodes on an ESP32 to a two-joint MuJoCo robot simulation. The firmware emits a compact serial frame; the Python controller translates each frame into motion commands.

The project has two runtime parts:

- ESP32 firmware samples the touch channels and publishes their states over USB serial.
- `TouchBot/main.py` reads the serial stream and controls the MuJoCo model.
