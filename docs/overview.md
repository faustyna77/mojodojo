# Overview

Touch Piano connects six ESP32 capacitive electrodes to a playable Three.js piano. A browser renders the keys and synthesizes polyphonic sound through Web Audio. Screen touch, mouse and keyboard work without an ESP32.

The ESP32 streams raw readings and binary states over USB; Web Serial reads them directly without a Python bridge. Raw signal level controls note volume. Capacitive signal is not a calibrated measure of physical pressure.
