# Troubleshooting

- No serial frames: confirm the ESP32 is connected at 115200 baud and the selected `PORT` is correct.
- Touch input is unstable: inspect `RAW:` values and adjust `TOUCH_THRESHOLD` in `src/main.c`.
- MuJoCo model cannot be loaded: clone MuJoCo Menagerie next to this repository under the exact `mujoco_menagerie/` directory name.
- Actuator lookup fails: verify the chosen Menagerie model exposes `actuator1`, `actuator2`, and `actuator8`.
