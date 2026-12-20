# Touch-electrode mapping

| GPIO | ESP32 touch channel | Action |
| --- | --- | --- |
| 4 | T0 | left |
| 13 | T4 | right |
| 14 | T6 | up |
| 27 | T7 | down |
| 32 | T9 | close gripper |
| 33 | T8 | open gripper |

The firmware uses ESP32 touch-channel identifiers, not GPIO numbers, when creating sensor channels.
