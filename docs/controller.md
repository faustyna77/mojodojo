# Host controller

The Python controller maps electrode state to three actuator directions:

- left/right control `actuator1`;
- up/down control `actuator2`;
- open/close control `actuator8`.

Opposing electrodes cancel each other. Targets are clamped to each actuator's control range before the simulation is stepped.
