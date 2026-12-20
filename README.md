# TouchBot

TouchBot uses six ESP32 capacitive-touch electrodes to control a two-joint MuJoCo robot simulation over USB serial.

## Quick start

1. Read [setup](docs/setup.md).
2. Build and flash the ESP32 firmware as described in [build and flash](docs/build-and-flash.md).
3. Install the host dependencies and clone MuJoCo Menagerie beside this repository.
4. Set the serial device path in `TouchBot/main.py` and run the controller.

## Documentation

- [Overview](docs/overview.md) and [architecture](docs/architecture.md)
- [Hardware](docs/hardware.md) and [electrode mapping](docs/pinout.md)
- [Firmware behavior](docs/firmware.md) and [serial protocol](docs/serial-protocol.md)
- [Simulator dependency](docs/simulator.md) and [host controller](docs/controller.md)
- [Runtime and diagnostics](docs/runtime.md), [diagnostics](docs/diagnostics.md), and [troubleshooting](docs/troubleshooting.md)
- [Safety notes](docs/safety.md) and [repository layout](docs/repository-layout.md)

The large `mujoco_menagerie/` checkout and local Python virtual environments are intentionally excluded from Git.
