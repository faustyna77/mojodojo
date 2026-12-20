# Architecture

The ESP32 is the input device. It continuously scans six capacitive-touch channels and emits frames in the form `T,left,right,up,down,close,open`.

The host Python process consumes those frames, keeps target actuator values, clamps them to the MuJoCo actuator limits, and advances the simulation. Missing frames are treated as neutral input after the configured timeout.
