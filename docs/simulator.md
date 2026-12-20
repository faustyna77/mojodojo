# MuJoCo simulator dependency

`TouchBot/main.py` loads `mujoco_menagerie/franka_emika_panda/scene.xml` from the repository root. The model assets are deliberately not vendored in this repository because the local `mujoco_menagerie` checkout is an independent 2.6 GB Git repository.

Clone the MuJoCo Menagerie repository next to this project as `mujoco_menagerie/` before running the controller. Install `mujoco` and `pyserial` in a local virtual environment; do not commit that environment.
